"""Community: people share photos or a short video of what they cooked.

Storage is a private S3 bucket. Files never pass through our API on the way in:

1. POST /community/uploads asks for a presigned S3 POST for one file. The
   policy pins the exact key, content type and a byte range, so S3 itself
   rejects anything bigger or of another type. Keys land under
   ``community/tmp/`` (a bucket lifecycle rule deletes leftovers after a day).
2. The browser uploads straight to S3.
3. POST /community/posts names the uploaded keys. The API then checks every
   file itself before anything is shown:
   - photos are downloaded (small: the phone resizes them first), opened with
     Pillow, rotated upright and re-encoded as JPEG **without EXIF** (so no
     GPS, camera serial or time leaks), plus a small card-sized copy;
   - videos are not downloaded whole. We read the MP4/MOV box headers with
     ranged GETs, take the duration from ``mvhd`` (must be 60 s or less) and
     neutralise ``udta``/``meta`` boxes (where phones keep GPS) by renaming
     them to ``free``, which keeps every byte offset valid.
4. Files are served with short-lived presigned GET URLs, or from a CDN
   (COMMUNITY_MEDIA_URL, e.g. CloudFront with origin access control) when set.

Without the COMMUNITY_S3_* settings the feature reports itself as off and the
app shows "Coming soon". Vercel reserves AWS_* variable names, hence our own.
"""
from __future__ import annotations

import io
import logging
import os
import re
import struct
import time
import uuid
from functools import lru_cache
from typing import Optional

log = logging.getLogger("plantpath.community")

TMP_PREFIX = "community/tmp/"
MEDIA_PREFIX = "community/media/"

IMAGE_TYPES = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}
VIDEO_TYPES = {"video/mp4": "mp4", "video/quicktime": "mov"}
KINDS = ("photo", "video", "thumb")

MEALS = ["breakfast", "lunch", "dinner", "snack", "dessert", "drink"]
CUISINES = ["Punjabi", "North Indian", "South Indian", "Gujarati", "Rajasthani", "Maharashtrian", "Bengali",
            "Odia", "Assamese & North East", "Kashmiri", "Goan", "Kerala", "Tamil", "Andhra & Telangana",
            "Karnataka", "Bihari", "Street food", "Indo-Chinese", "Continental", "Other"]
TAGS = ["protein-rich", "budget", "quick", "high-fibre", "jain", "no-onion-garlic", "gluten-free",
        "oil-free", "kid-friendly", "tiffin", "fasting", "festive", "meal-prep"]
LANGUAGES = {"en": "English", "hi": "हिन्दी", "pa": "ਪੰਜਾਬੀ", "other": "Other"}


class MediaError(Exception):
    """A file the user uploaded isn't acceptable. The message is shown to them."""


# ---------------------------------------------------------------- settings

def _env(name: str, default: str = "") -> str:
    return os.environ.get(name, default).strip()


def _int_env(name: str, default: int, lo: int, hi: int) -> int:
    try:
        return max(lo, min(hi, int(_env(name) or default)))
    except ValueError:
        return default


def bucket() -> str:
    return _env("COMMUNITY_S3_BUCKET")


def region() -> str:
    return _env("COMMUNITY_S3_REGION", "ap-south-1")


def enabled() -> bool:
    return bool(bucket() and _env("COMMUNITY_S3_KEY_ID") and _env("COMMUNITY_S3_SECRET"))


def missing_settings() -> list[str]:
    return [n for n in ("COMMUNITY_S3_BUCKET", "COMMUNITY_S3_KEY_ID", "COMMUNITY_S3_SECRET") if not _env(n)]


def limits() -> dict:
    return {
        "maxPhotos": _int_env("COMMUNITY_MAX_PHOTOS", 4, 1, 10),
        "photoMaxBytes": _int_env("COMMUNITY_PHOTO_MAX_MB", 6, 1, 20) * 1024 * 1024,
        "videoMaxBytes": _int_env("COMMUNITY_VIDEO_MAX_MB", 100, 5, 500) * 1024 * 1024,
        "thumbMaxBytes": 1024 * 1024,
        "videoMaxSeconds": 60,
        "postsPerDay": _int_env("COMMUNITY_POSTS_PER_DAY", 5, 1, 100),
        "commentsPerDay": _int_env("COMMUNITY_COMMENTS_PER_DAY", 50, 1, 1000),
        "userQuotaBytes": _int_env("COMMUNITY_USER_QUOTA_MB", 1000, 50, 100000) * 1024 * 1024,
        "hideAfterReports": _int_env("COMMUNITY_HIDE_AFTER_REPORTS", 3, 1, 50),
    }


def admin_emails() -> set[str]:
    return {e.strip().lower() for e in _env("ADMIN_EMAILS").split(",") if e.strip()}


def is_admin(email: Optional[str]) -> bool:
    return bool(email) and email.lower() in admin_emails()


# ---------------------------------------------------------------- S3

@lru_cache(maxsize=1)
def _client_for(key_id: str, secret: str, reg: str, endpoint: str):
    import boto3  # imported lazily: keeps cold starts fast for every other route
    from botocore.config import Config
    return boto3.client(
        "s3", region_name=reg, aws_access_key_id=key_id, aws_secret_access_key=secret,
        endpoint_url=endpoint or None,
        config=Config(signature_version="s3v4", s3={"addressing_style": "path" if endpoint else "virtual"},
                      retries={"max_attempts": 3, "mode": "standard"}),
    )


def s3():
    return _client_for(_env("COMMUNITY_S3_KEY_ID"), _env("COMMUNITY_S3_SECRET"), region(),
                       _env("COMMUNITY_S3_ENDPOINT"))


def new_tmp_key(content_type: str) -> str:
    ext = IMAGE_TYPES.get(content_type) or VIDEO_TYPES.get(content_type)
    return f"{TMP_PREFIX}{uuid.uuid4().hex}.{ext}"


def presign_upload(key: str, content_type: str, max_bytes: int) -> dict:
    """A presigned POST that only accepts this key, this type and at most max_bytes."""
    return s3().generate_presigned_post(
        Bucket=bucket(), Key=key,
        Fields={"Content-Type": content_type},
        Conditions=[{"Content-Type": content_type}, ["content-length-range", 1, max_bytes]],
        ExpiresIn=15 * 60,
    )


def media_url(key: str) -> str:
    cdn = _env("COMMUNITY_MEDIA_URL").rstrip("/")
    if cdn:
        return f"{cdn}/{key}"
    return s3().generate_presigned_url("get_object", Params={"Bucket": bucket(), "Key": key}, ExpiresIn=6 * 3600)


def delete_keys(keys: list[str]) -> None:
    keys = [k for k in keys if k]
    if not keys or not enabled():
        return
    try:
        for i in range(0, len(keys), 1000):
            s3().delete_objects(Bucket=bucket(), Delete={"Objects": [{"Key": k} for k in keys[i:i + 1000]],
                                                          "Quiet": True})
    except Exception:  # noqa: BLE001 - a failed delete must not block the user's action; lifecycle/admin can retry
        log.exception("Could not delete %d community objects", len(keys))


def _head(key: str) -> dict:
    try:
        return s3().head_object(Bucket=bucket(), Key=key)
    except Exception:  # noqa: BLE001
        raise MediaError("We couldn't find one of your uploads. Please try uploading it again.")


def _get(key: str, start: Optional[int] = None, end: Optional[int] = None) -> bytes:
    kw = {"Bucket": bucket(), "Key": key}
    if start is not None:
        kw["Range"] = f"bytes={start}-{end - 1}"
    return s3().get_object(**kw)["Body"].read()


# ---------------------------------------------------------------- photos

MAX_EDGE = 1600
CARD_EDGE = 640
MAX_PIXELS = 50_000_000  # refuse decompression bombs


def process_photo(src_key: str, dest_key: str, max_bytes: int) -> dict:
    """Re-encode an uploaded photo without metadata. Writes dest_key (full) and dest_key-card (small)."""
    from PIL import Image, ImageOps

    head = _head(src_key)
    if head["ContentLength"] > max_bytes:
        raise MediaError("That photo is too large.")
    raw = _get(src_key)
    Image.MAX_IMAGE_PIXELS = MAX_PIXELS
    try:
        im = Image.open(io.BytesIO(raw))
        if im.format not in ("JPEG", "PNG", "WEBP"):
            raise MediaError("Photos must be JPEG, PNG or WebP.")
        im.load()
    except MediaError:
        raise
    except Exception:  # noqa: BLE001 - Pillow raises many types for bad input
        raise MediaError("One of the photos couldn't be opened. Please try a different photo.")
    im = ImageOps.exif_transpose(im)  # rotate upright, then drop every tag
    if im.mode not in ("RGB", "L"):
        bg = Image.new("RGB", im.size, (255, 255, 255))
        bg.paste(im.convert("RGBA"), mask=im.convert("RGBA").getchannel("A"))
        im = bg
    im = im.convert("RGB")
    out = {}
    for suffix, edge in (("", MAX_EDGE), ("-card", CARD_EDGE)):
        copy = im.copy()
        copy.thumbnail((edge, edge), Image.LANCZOS)
        buf = io.BytesIO()
        copy.save(buf, "JPEG", quality=82, optimize=True, progressive=True)  # no exif= argument: nothing kept
        key = dest_key.replace(".jpg", f"{suffix}.jpg")
        s3().put_object(Bucket=bucket(), Key=key, Body=buf.getvalue(), ContentType="image/jpeg",
                        CacheControl="public, max-age=31536000, immutable")
        out["key" if not suffix else "cardKey"] = key
        if not suffix:
            out.update(width=copy.width, height=copy.height, bytes=buf.tell())
    return out


# ---------------------------------------------------------------- videos (MP4 / QuickTime)

CONTAINERS = {b"moov", b"trak", b"mdia", b"minf", b"stbl", b"edts", b"dinf"}
STRIP = {b"udta", b"meta"}  # user data / metadata: where phones store GPS (©xyz, ISO6709 keys)
MOOV_MAX = 16 * 1024 * 1024
FTYP_BRANDS = {b"isom", b"iso2", b"iso4", b"iso5", b"iso6", b"mp41", b"mp42", b"avc1", b"qt  ", b"M4V ",
               b"MSNV", b"3gp4", b"3gp5", b"3g2a", b"mmp4", b"dash", b"heic"}


def _box_header(data: bytes, pos: int, limit: int) -> tuple[int, bytes, int]:
    """(size, type, header length) of the box at pos. Size 0 = to the end."""
    if pos + 8 > limit:
        raise MediaError("That video file looks damaged.")
    size, typ = struct.unpack(">I4s", data[pos:pos + 8])
    hdr = 8
    if size == 1:
        if pos + 16 > limit:
            raise MediaError("That video file looks damaged.")
        size = struct.unpack(">Q", data[pos + 8:pos + 16])[0]
        hdr = 16
    elif size == 0:
        size = limit - pos
    if size < hdr:
        raise MediaError("That video file looks damaged.")
    return size, typ, hdr


def top_level_boxes(read, total: int) -> list[tuple[bytes, int, int]]:
    """Walk top-level boxes with tiny ranged reads. Returns (type, offset, size)."""
    boxes, pos = [], 0
    while pos < total and len(boxes) < 64:
        hdr = read(pos, min(total, pos + 16))
        if len(hdr) < 8:
            raise MediaError("That video file looks damaged or incomplete.")
        size, typ = struct.unpack(">I4s", hdr[:8])
        if size == 1:
            if len(hdr) < 16:
                raise MediaError("That video file looks damaged or incomplete.")
            size = struct.unpack(">Q", hdr[8:16])[0]
        elif size == 0:
            size = total - pos
        if size < 8:
            raise MediaError("That video file looks damaged or incomplete.")
        boxes.append((typ, pos, size))
        pos += size
    if pos != total:
        raise MediaError("That video file looks damaged or incomplete.")
    return boxes


def parse_moov(moov: bytes) -> tuple[float, bytes, int]:
    """Duration in seconds, moov with udta/meta renamed to free, and how many boxes were neutralised."""
    buf = bytearray(moov)
    duration: Optional[float] = None
    stripped = 0

    def walk(start: int, end: int) -> None:
        nonlocal duration, stripped
        pos = start
        while pos + 8 <= end:
            size, typ, hdr = _box_header(buf, pos, end)
            if pos + size > end:
                raise MediaError("That video file looks damaged.")
            body = pos + hdr
            if typ == b"mvhd":
                version = buf[body]
                if version == 1:
                    timescale, dur = struct.unpack(">IQ", buf[body + 20:body + 32])
                else:
                    timescale, dur = struct.unpack(">II", buf[body + 12:body + 20])
                if timescale:
                    duration = dur / timescale
            elif typ in STRIP:
                buf[pos + 4:pos + 8] = b"free"
                stripped += 1
            elif typ in CONTAINERS:
                walk(body, pos + size)
            pos += size

    _, typ, hdr = _box_header(buf, 0, len(buf))
    if typ != b"moov":
        raise MediaError("That video file looks damaged.")
    walk(hdr, len(buf))
    if duration is None:
        raise MediaError("We couldn't read how long that video is. Please try an MP4 or MOV from your phone camera.")
    return duration, bytes(buf), stripped


MIN_PART = 5 * 1024 * 1024


def process_video(src_key: str, dest_key: str, max_bytes: int, max_seconds: int) -> dict:
    head = _head(src_key)
    total = head["ContentLength"]
    if total > max_bytes:
        raise MediaError("That video is too large.")
    if head.get("ContentType") not in VIDEO_TYPES:
        raise MediaError("Videos must be MP4 or MOV.")

    def read(a: int, b: int) -> bytes:
        return _get(src_key, a, b)

    boxes = top_level_boxes(read, total)
    if not boxes or boxes[0][0] != b"ftyp":
        raise MediaError("Videos must be MP4 or MOV.")
    ftyp = read(0, min(boxes[0][2], 64))
    if ftyp[8:12] not in FTYP_BRANDS:
        raise MediaError("Videos must be MP4 or MOV.")
    moovs = [b for b in boxes if b[0] == b"moov"]
    if len(moovs) != 1 or moovs[0][2] > MOOV_MAX:
        raise MediaError("We couldn't read that video. Please try an MP4 or MOV from your phone camera.")
    _, ms, msize = moovs[0]
    me = ms + msize
    duration, patched, stripped = parse_moov(read(ms, me))
    if duration > max_seconds + 0.5:
        raise MediaError(f"Videos can be up to {max_seconds} seconds. This one is {round(duration)} seconds.")
    if duration <= 0:
        raise MediaError("That video seems to be empty.")

    c, b = s3(), bucket()
    extra = {"ContentType": "video/mp4", "CacheControl": "public, max-age=31536000, immutable"}
    if not stripped:
        c.copy_object(Bucket=b, Key=dest_key, CopySource={"Bucket": b, "Key": src_key},
                      MetadataDirective="REPLACE", **extra)
    elif total <= 2 * MIN_PART:
        data = bytearray(read(0, total))
        data[ms:me] = patched
        c.put_object(Bucket=b, Key=dest_key, Body=bytes(data), **extra)
    else:
        _write_patched(src_key, dest_key, total, ms, me, patched, read, extra)
    return {"key": dest_key, "bytes": total, "duration": round(duration, 1), "metadataRemoved": stripped}


def _write_patched(src_key: str, dest_key: str, total: int, ms: int, me: int, patched: bytes, read, extra: dict):
    """Rewrite only the moov box: copy untouched ranges server-side, upload the patched bytes.
    S3 parts must be at least 5 MB except the last, so the uploaded chunk is widened when needed."""
    c, b = s3(), bucket()
    start = ms if ms >= MIN_PART else 0
    end = me
    if end < total and end - start < MIN_PART:
        end = min(total, start + MIN_PART)
    chunk = bytearray(read(start, end))
    chunk[ms - start:me - start] = patched
    mp = c.create_multipart_upload(Bucket=b, Key=dest_key, **extra)
    parts, n = [], 1
    try:
        if start > 0:
            r = c.upload_part_copy(Bucket=b, Key=dest_key, UploadId=mp["UploadId"], PartNumber=n,
                                   CopySource={"Bucket": b, "Key": src_key}, CopySourceRange=f"bytes=0-{start - 1}")
            parts.append({"PartNumber": n, "ETag": r["CopyPartResult"]["ETag"]})
            n += 1
        r = c.upload_part(Bucket=b, Key=dest_key, UploadId=mp["UploadId"], PartNumber=n, Body=bytes(chunk))
        parts.append({"PartNumber": n, "ETag": r["ETag"]})
        n += 1
        if end < total:
            r = c.upload_part_copy(Bucket=b, Key=dest_key, UploadId=mp["UploadId"], PartNumber=n,
                                   CopySource={"Bucket": b, "Key": src_key},
                                   CopySourceRange=f"bytes={end}-{total - 1}")
            parts.append({"PartNumber": n, "ETag": r["CopyPartResult"]["ETag"]})
        c.complete_multipart_upload(Bucket=b, Key=dest_key, UploadId=mp["UploadId"],
                                    MultipartUpload={"Parts": parts})
    except Exception:
        c.abort_multipart_upload(Bucket=b, Key=dest_key, UploadId=mp["UploadId"])
        raise


# ---------------------------------------------------------------- text

_WS = re.compile(r"\s+")


def clean_text(s: str) -> str:
    return _WS.sub(" ", (s or "").replace("\x00", "")).strip()


def search_text(*parts) -> str:
    out = []
    for p in parts:
        if isinstance(p, (list, tuple)):
            out.extend(str(x) for x in p)
        elif p:
            out.append(str(p))
    return clean_text(" ".join(out)).lower()[:4000]


def public_name(display_name: Optional[str]) -> str:
    """First name and last initial only, e.g. "Sachin D."."""
    parts = clean_text(display_name or "").split(" ")
    if not parts or not parts[0]:
        return "PlantPath cook"
    first = parts[0][:24]
    return f"{first} {parts[-1][0].upper()}." if len(parts) > 1 and parts[-1] else first


def now() -> int:
    return int(time.time())
