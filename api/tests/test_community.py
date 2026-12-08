"""Community: Pro-only posting to S3 (mocked with moto), media checks, feed, comments, reports, moderation."""
import io
import os
import struct
import time
import uuid

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_plantpath.db")

import jwt  # noqa: E402
import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from moto import mock_aws  # noqa: E402
from PIL import Image  # noqa: E402
from sqlmodel import Session  # noqa: E402

from app import auth, community as C, db  # noqa: E402
from app.main import app  # noqa: E402

BUCKET = "pp-test-media"


class ApiClient(TestClient):
    def request(self, method, url, *a, **kw):
        if isinstance(url, str) and url.startswith("/"):
            url = "/api" + url
        return super().request(method, url, *a, **kw)


@pytest.fixture(scope="module")
def aws():
    env = {"COMMUNITY_S3_BUCKET": BUCKET, "COMMUNITY_S3_KEY_ID": "testing", "COMMUNITY_S3_SECRET": "testing",
           "COMMUNITY_S3_REGION": "ap-south-1", "ADMIN_EMAILS": "mod@example.com"}
    old = {k: os.environ.get(k) for k in env}
    os.environ.update(env)
    C._client_for.cache_clear()
    with mock_aws():
        C.s3().create_bucket(Bucket=BUCKET, CreateBucketConfiguration={"LocationConstraint": "ap-south-1"})
        yield C.s3()
    C._client_for.cache_clear()
    for k, v in old.items():
        if v is None:
            os.environ.pop(k, None)
        else:
            os.environ[k] = v


@pytest.fixture(scope="module")
def client(aws):
    db.engine.dispose()  # another test module may have deleted the SQLite file under the pool
    db.SQLModel.metadata.drop_all(db.engine)
    db.init_db()
    with ApiClient(app) as c:
        yield c
    db.engine.dispose()
    if os.path.exists("test_plantpath.db"):
        os.remove("test_plantpath.db")


def make_user(pro=False, email=None, name="Asha Kaur Gill") -> str:
    uid = "g-" + uuid.uuid4().hex
    with Session(db.engine) as s:
        s.add(db.User(id=uid, google_sub="sub-" + uid, email=email or f"{uid}@example.com", display_name=name,
                      pro_until=int(time.time()) + 86400 if pro else None))
        s.commit()
    return jwt.encode({"sub": uid, "iat": int(time.time()), "exp": int(time.time()) + 3600}, auth.SESSION_SECRET,
                      algorithm="HS256")


def as_user(client, token):
    client.cookies.clear()
    client.cookies.set("pp_session", token)


def jpeg_with_gps() -> bytes:
    im = Image.new("RGB", (2400, 1800), (200, 120, 40))
    exif = Image.Exif()
    exif[0x010F] = "PhoneMaker"  # Make
    exif[0x0112] = 6  # Orientation: rotate 90
    exif[0x8825] = {1: "N", 2: (30.0, 42.0, 0.0), 3: "E", 4: (76.0, 43.0, 0.0)}  # GPS IFD
    buf = io.BytesIO()
    im.save(buf, "JPEG", exif=exif)
    return buf.getvalue()


def box(typ: bytes, payload: bytes) -> bytes:
    return struct.pack(">I4s", 8 + len(payload), typ) + payload


def mp4(seconds: float, gps=True, moov_last=False, pad=1000) -> bytes:
    mvhd = box(b"mvhd", bytes(4) + struct.pack(">IIII", 0, 0, 1000, int(seconds * 1000)) + bytes(80))
    udta = box(b"udta", box(b"\xa9xyz", b"\x00\x12\x15\xc7+30.7046+076.7179/"))
    trak = box(b"trak", box(b"tkhd", bytes(84)) + (box(b"meta", bytes(20)) if gps else b""))
    moov = box(b"moov", mvhd + trak + (udta if gps else b""))
    ftyp = box(b"ftyp", b"isom" + bytes(4) + b"isomiso2avc1mp41")
    mdat = box(b"mdat", b"\x11" * pad)
    return ftyp + (mdat + moov if moov_last else moov + mdat)


def upload(client, kind, ctype, data: bytes, aws) -> str:
    r = client.post("/community/uploads", json={"kind": kind, "contentType": ctype, "size": len(data)})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["fields"]["key"] == body["key"] and body["key"].startswith(C.TMP_PREFIX)
    assert "policy" in {k.lower() for k in body["fields"]}
    aws.put_object(Bucket=BUCKET, Key=body["key"], Body=data, ContentType=ctype)  # what the browser does
    return body["key"]


POST = {"dish": "Tofu bhurji wrap", "body": "Crumbled tofu with onion, tomato and haldi, rolled in a roti.",
        "cuisine": "Punjabi", "meal": "breakfast", "tags": ["protein-rich", "quick", "not-a-tag"],
        "ingredients": ["Tofu", "Onion", "Whole wheat roti"], "minutes": 15, "recipeId": "tofu-bhurji-bajra",
        "language": "en", "plantBased": True, "consent": True}


# ------------------------------------------------------------ unit: media parsing

def test_parse_moov_reads_duration_and_neutralises_location():
    data = mp4(42.5)
    ms = data.index(b"moov") - 4
    size = struct.unpack(">I", data[ms:ms + 4])[0]
    duration, patched, stripped = C.parse_moov(data[ms:ms + size])
    assert duration == pytest.approx(42.5)
    assert stripped == 2 and b"udta" not in patched and b"meta" not in patched and len(patched) == size


def test_public_name_shows_first_name_and_initial_only():
    assert C.public_name("Asha Kaur Gill") == "Asha G."
    assert C.public_name("Sachin") == "Sachin"
    assert C.public_name(None) == "PlantPath cook"


def test_coming_soon_without_storage_settings(monkeypatch):
    monkeypatch.delenv("COMMUNITY_S3_BUCKET", raising=False)
    assert not C.enabled() and "COMMUNITY_S3_BUCKET" in C.missing_settings()


# ------------------------------------------------------------ API

def test_posting_is_pro_only_and_viewing_is_free(client):
    as_user(client, make_user(pro=False))
    cfg = client.get("/community/config").json()
    assert cfg["enabled"] and not cfg["canPost"] and cfg["reason"] == "pro"
    assert client.post("/community/uploads", json={"kind": "photo", "contentType": "image/jpeg", "size": 10}).status_code == 403
    assert client.get("/community/posts").status_code == 200
    client.cookies.clear()
    guest = {"X-User-Id": str(uuid.uuid4())}
    assert client.get("/community/posts", headers=guest).status_code == 200
    assert client.get("/community/config", headers=guest).json()["reason"] == "sign-in"


def test_upload_rejects_wrong_type_and_oversize(client):
    as_user(client, make_user(pro=True))
    assert client.post("/community/uploads", json={"kind": "photo", "contentType": "image/gif", "size": 10}).status_code == 400
    assert client.post("/community/uploads", json={"kind": "video", "contentType": "video/webm", "size": 10}).status_code == 400
    big = 101 * 1024 * 1024
    assert client.post("/community/uploads", json={"kind": "video", "contentType": "video/mp4", "size": big}).status_code == 400


def test_photo_post_strips_exif_and_appears_in_feed(client, aws):
    as_user(client, make_user(pro=True))
    k = upload(client, "photo", "image/jpeg", jpeg_with_gps(), aws)
    r = client.post("/community/posts", json={**POST, "photos": [k]})
    assert r.status_code == 200, r.text
    p = r.json()
    assert p["author"] == "Asha G." and p["tags"] == ["protein-rich", "quick"] and p["recipe"]["id"] == "tofu-bhurji-bajra"
    # Stored copy: upright (orientation applied), resized, and no EXIF at all.
    with Session(db.engine) as s:
        row = s.get(db.CommunityPost, p["id"])
        key = row.media[0]["key"]
    stored = Image.open(io.BytesIO(aws.get_object(Bucket=BUCKET, Key=key)["Body"].read()))
    assert stored.size == (1200, 1600)
    assert not stored.getexif() and "exif" not in stored.info
    # The original upload is gone and can't be reused.
    assert aws.list_objects_v2(Bucket=BUCKET, Prefix=k).get("KeyCount", 0) == 0
    assert client.post("/community/posts", json={**POST, "photos": [k]}).status_code == 400
    feed = client.get("/community/posts", params={"cuisine": "Punjabi", "tag": "quick"}).json()
    assert any(x["id"] == p["id"] for x in feed["items"])
    assert client.get("/community/posts", params={"q": "bhurji haldi"}).json()["items"][0]["id"] == p["id"]
    assert not any(x["id"] == p["id"] for x in client.get("/community/posts", params={"meal": "dinner"}).json()["items"])
    assert feed["items"][0]["media"][0]["url"].startswith("https://")


def test_post_requires_plant_based_and_consent_and_own_uploads(client, aws):
    owner = make_user(pro=True)
    as_user(client, owner)
    k = upload(client, "photo", "image/jpeg", jpeg_with_gps(), aws)
    assert client.post("/community/posts", json={**POST, "photos": [k], "plantBased": False}).status_code == 400
    assert client.post("/community/posts", json={**POST, "photos": [k], "consent": False}).status_code == 400
    as_user(client, make_user(pro=True))  # someone else can't use that key
    assert client.post("/community/posts", json={**POST, "photos": [k]}).status_code == 400


def test_fake_photo_is_rejected(client, aws):
    as_user(client, make_user(pro=True))
    k = upload(client, "photo", "image/jpeg", b"<html>not an image</html>", aws)
    r = client.post("/community/posts", json={**POST, "photos": [k]})
    assert r.status_code == 400 and "couldn't be opened" in r.json()["detail"]


def poster(aws, client):
    im = Image.new("RGB", (720, 1280), (30, 90, 60))
    buf = io.BytesIO()
    im.save(buf, "JPEG")
    return upload(client, "thumb", "image/jpeg", buf.getvalue(), aws)


def test_video_post_checks_duration_and_strips_location(client, aws):
    as_user(client, make_user(pro=True))
    v = upload(client, "video", "video/mp4", mp4(58), aws)
    r = client.post("/community/posts", json={**POST, "video": v, "thumb": poster(aws, client)})
    assert r.status_code == 200, r.text
    m = r.json()["media"][0]
    assert m["kind"] == "video" and m["duration"] == 58 and m["posterUrl"]
    with Session(db.engine) as s:
        key = s.get(db.CommunityPost, r.json()["id"]).media[0]["key"]
    stored = aws.get_object(Bucket=BUCKET, Key=key)["Body"].read()
    assert b"+30.7046" in stored and b"udta" not in stored  # payload kept in a 'free' box players skip
    assert len(stored) == len(mp4(58))

    long = upload(client, "video", "video/mp4", mp4(75), aws)
    r = client.post("/community/posts", json={**POST, "video": long, "thumb": poster(aws, client)})
    assert r.status_code == 400 and "60 seconds" in r.json()["detail"]
    junk = upload(client, "video", "video/mp4", b"\x00\x00\x00\x10notavideo-------", aws)
    assert client.post("/community/posts", json={**POST, "video": junk, "thumb": poster(aws, client)}).status_code == 400


def test_large_video_is_patched_without_full_download(client, aws):
    as_user(client, make_user(pro=True))
    data = mp4(30, moov_last=True, pad=12 * 1024 * 1024)
    v = upload(client, "video", "video/quicktime", data, aws)
    r = client.post("/community/posts", json={**POST, "video": v, "thumb": poster(aws, client)})
    assert r.status_code == 200, r.text
    with Session(db.engine) as s:
        key = s.get(db.CommunityPost, r.json()["id"]).media[0]["key"]
    stored = aws.get_object(Bucket=BUCKET, Key=key)["Body"].read()
    assert len(stored) == len(data) and stored[:1000] == data[:1000] and b"udta" not in stored


def test_comments_reports_autohide_and_moderation(client, aws):
    author = make_user(pro=True)
    as_user(client, author)
    k = upload(client, "photo", "image/jpeg", jpeg_with_gps(), aws)
    pid = client.post("/community/posts", json={**POST, "photos": [k]}).json()["id"]

    # Guests can't comment; signed-in free users can.
    client.cookies.clear()
    assert client.post(f"/community/posts/{pid}/comments", json={"text": "Yum"},
                       headers={"X-User-Id": str(uuid.uuid4())}).status_code == 401
    as_user(client, make_user())
    c = client.post(f"/community/posts/{pid}/comments", json={"text": "Making this tomorrow!"}).json()
    assert client.get(f"/community/posts/{pid}").json()["commentCount"] == 1

    # Three different people report it: hidden from the feed, still visible to its author.
    for _ in range(3):
        as_user(client, make_user())
        assert client.post(f"/community/posts/{pid}/report", json={"reason": "spam"}).status_code == 200
    as_user(client, make_user())
    assert client.get(f"/community/posts/{pid}").status_code == 404
    as_user(client, author)
    assert client.get(f"/community/posts/{pid}").json()["hiddenNote"]
    assert client.post(f"/community/posts/{pid}/report", json={"reason": "spam"}).status_code == 400  # own post

    # Moderator queue, restore, then remove (files deleted).
    assert client.get("/community/admin/queue").status_code == 403
    as_user(client, make_user(email="mod@example.com"))
    q = client.get("/community/admin/queue").json()
    item = next(x for x in q["posts"] if x["id"] == pid)
    assert item["reportCount"] == 3 and item["reports"][0].startswith("[spam]")
    assert client.post(f"/community/admin/posts/{pid}", json={"action": "restore"}).json()["status"] == "live"
    assert client.post(f"/community/admin/comments/{c['id']}", json={"action": "remove"}).json()["status"] == "removed"
    assert client.get(f"/community/posts/{pid}").json()["commentCount"] == 0
    assert client.post(f"/community/admin/posts/{pid}", json={"action": "remove"}).json()["status"] == "removed"
    assert aws.list_objects_v2(Bucket=BUCKET, Prefix=f"{C.MEDIA_PREFIX}{pid}/").get("KeyCount", 0) == 0
    assert client.get(f"/community/posts/{pid}").status_code == 404


def test_daily_limit_and_account_deletion_removes_files(client, aws, monkeypatch):
    monkeypatch.setenv("COMMUNITY_POSTS_PER_DAY", "1")
    as_user(client, make_user(pro=True))
    k = upload(client, "photo", "image/jpeg", jpeg_with_gps(), aws)
    pid = client.post("/community/posts", json={**POST, "photos": [k]}).json()["id"]
    k2 = upload(client, "photo", "image/jpeg", jpeg_with_gps(), aws)
    assert client.post("/community/posts", json={**POST, "photos": [k2]}).status_code == 429
    assert client.delete("/me").status_code == 200
    assert aws.list_objects_v2(Bucket=BUCKET, Prefix=f"{C.MEDIA_PREFIX}{pid}/").get("KeyCount", 0) == 0
    assert aws.list_objects_v2(Bucket=BUCKET, Prefix=k2).get("KeyCount", 0) == 0
    with Session(db.engine) as s:
        assert s.get(db.CommunityPost, pid) is None


def test_feed_pagination(client, aws):
    as_user(client, make_user())
    first = client.get("/community/posts", params={"limit": 2}).json()
    assert len(first["items"]) == 2 and first["nextCursor"]
    second = client.get("/community/posts", params={"limit": 2, "cursor": first["nextCursor"]}).json()
    assert not {x["id"] for x in first["items"]} & {x["id"] for x in second["items"]}
