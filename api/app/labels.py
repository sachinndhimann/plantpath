"""Read nutrition facts for catalogue products from the seller's own page and pack photos.

Why this exists: many sellers show the nutrition panel only as an image, so the compare
table was empty. A protected job (see /admin/labels/refresh) reads each product page,
then the pack photos, and stores what it finds in the ``ProductFacts`` table.

Rules, in line with the catalogue's own rules (app/data/products.py):

* Never estimate. A value is stored only if it is printed on the page or the label.
* Seller-stated values in the catalogue always win; this only fills gaps.
* Every stored value says where it came from ("page-text" or "pack-label-image") and
  when it was read. Image reads are done by an AI model and the app says "check the pack".
* A read that fails basic sanity checks (macros that add up to far over 100 g) is dropped.
* The job runs from a protected endpoint, never at user request or on cold start.

Needs no key for the page-text step. The image step needs ANTHROPIC_API_KEY.
"""
from __future__ import annotations

import hmac
import json
import logging
import os
import re
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timedelta, timezone
from html import unescape
from typing import Optional

import requests
from sqlmodel import Session, select

from . import db
from .data.products import PRODUCTS, PRODUCTS_BY_ID

log = logging.getLogger("plantpath.labels")

UA = "Mozilla/5.0 (compatible; PlantPathLabelReader/1.0; +https://plantpath.app)"
VISION_MODEL = os.environ.get("LABEL_VISION_MODEL", "claude-haiku-5-5")
KEYS = ("energy", "protein", "carbs", "fat", "fibre", "calcium", "iron", "b12")
CORE = ("energy", "protein", "carbs", "fat")  # a product with all of these needs no further read
RECHECK_OK = timedelta(days=30)
RECHECK_EMPTY = timedelta(days=7)
RECHECK_ERROR = timedelta(days=1)


# ---------------------------------------------------------------- auth for the job

def job_token() -> Optional[str]:
    return (os.environ.get("LABELS_TOKEN") or os.environ.get("CRON_SECRET") or "").strip() or None


def token_ok(header: Optional[str]) -> bool:
    want = job_token()
    if not want or not header:
        return False
    got = header.split(" ", 1)[1].strip() if header.lower().startswith("bearer ") else header.strip()
    return hmac.compare_digest(got.encode(), want.encode())


def vision_enabled() -> bool:
    return bool(os.environ.get("ANTHROPIC_API_KEY"))


# ---------------------------------------------------------------- text parsing

_NUM = r"(\d+(?:[.,]\d+)?)"
_ROWS = {
    "energy": r"(?:energy|calories?)",
    "protein": r"protein",
    "carbs": r"(?:total\s+)?carbohydrates?",
    "fat": r"(?:total\s+)?fat",
    "fibre": r"(?:dietary\s+)?fib(?:re|er)",
    "calcium": r"calcium",
    "iron": r"iron",
    "b12": r"(?:vitamin\s*)?b[\s-]?12|cobalamin",
}


def html_to_text(html: str) -> str:
    html = re.sub(r"(?is)<(script|style|noscript)\b.*?</\1>", " ", html)
    html = re.sub(r"(?i)</t[dh]\s*>", " | ", html)
    html = re.sub(r"(?i)<br\s*/?>|</(p|div|li|tr|h\d|table|ul|ol)\s*>", "\n", html)
    text = unescape(re.sub(r"<[^>]+>", " ", html))
    text = text.replace("\xa0", " ")
    return "\n".join(re.sub(r"[ \t]+", " ", ln).strip() for ln in text.splitlines() if ln.strip())


def _f(s: str) -> float:
    return float(s.replace(",", "."))


def _numbers(s: str) -> list[float]:
    return [_f(m) for m in re.findall(_NUM, s)]


def _serving_g(text: str) -> Optional[float]:
    m = re.search(r"serving\s*size[^0-9\n]{0,15}" + _NUM + r"\s*(?:g|gm|gms|grams?|ml)\b", text, re.I) \
        or re.search(r"per\s*serv(?:ing|e)[^0-9\n]{0,20}\(?\s*" + _NUM + r"\s*(?:g|gm|gms|grams?|ml)\b", text, re.I)
    return _f(m.group(1)) if m else None


def sane(v: dict) -> bool:
    """Per-100 g values must be physically possible."""
    for k in ("protein", "carbs", "fat", "fibre"):
        if k in v and not (0 <= v[k] <= 100):
            return False
    if "energy" in v and not (0 <= v["energy"] <= 900):
        return False
    if sum(v.get(k, 0) for k in ("protein", "carbs", "fat")) > 105:
        return False
    if "fibre" in v and "carbs" in v and v["fibre"] > v["carbs"] + 40:
        return False
    return True


def parse_text(text: str) -> tuple[dict, Optional[float]]:
    """Per-100 g values printed as text, plus the serving size in g if stated.

    Handles one- and two-column panels ("Per 100 g | Per serving (30 g)"). A per-serving-only
    panel is scaled to 100 g when the serving size is stated; otherwise it is ignored.
    """
    lines = text.splitlines()
    serving = _serving_g(text)
    header = ""
    for ln in lines:
        if re.search(r"per\s*100\s*(?:g|gm|ml)|100\s*(?:g|gm|ml)\b", ln, re.I) and re.search(r"serv", ln, re.I):
            header = ln
            break
    if not header:
        for ln in lines:
            if re.search(r"(?:per|/)\s*100\s*(?:g|gm|ml)|per\s*serv", ln, re.I) and re.search(r"nutri|per", ln, re.I):
                header = ln
                break
    h = header.lower()
    has100 = bool(re.search(r"100\s*(?:g|gm|ml)", h))
    hasserv = "serv" in h
    col100 = 0
    if has100 and hasserv:
        i100 = re.search(r"100\s*(?:g|gm|ml)", h).start()
        iserv = h.index("serv")
        col100 = 0 if i100 < iserv else 1
    per_serving_only = hasserv and not has100
    if per_serving_only and not serving:
        serving = _serving_g(header)
    out: dict[str, float] = {}
    for key, rx in _ROWS.items():
        for ln in lines:
            m = re.match(r"^\W*(?:" + rx + r")\b[^0-9\n]{0,24}(.*)$", ln, re.I)
            if not m:
                continue
            rest = m.group(1)
            if key == "energy":
                kc = re.findall(_NUM + r"\s*k\s?cal", ln, re.I)
                if kc:
                    vals = [_f(x) for x in kc]
                else:
                    kj = re.findall(_NUM + r"\s*kj", ln, re.I)
                    vals = [round(_f(x) / 4.184) for x in kj] if kj else _numbers(rest)
            else:
                vals = _numbers(rest)
                if key == "b12" or key in ("calcium", "iron"):
                    vals = [v for v in vals if v < 5000]
            if not vals:
                continue
            idx = col100 if len(vals) > col100 else 0
            v = vals[idx]
            if per_serving_only:
                if not serving:
                    continue
                v = v * 100 / serving
            out[key] = round(v, 1)
            break
    if not (("protein" in out) or ("energy" in out)) or not sane(out):
        return {}, serving
    return out, serving


# ---------------------------------------------------------------- fetching

def _get(url: str, timeout: float = 15) -> Optional[requests.Response]:
    try:
        r = requests.get(url, headers={"User-Agent": UA, "Accept-Language": "en-IN,en;q=0.9"}, timeout=timeout)
        return r if r.status_code == 200 else None
    except requests.RequestException as e:
        log.info("fetch failed %s: %s", url, e)
        return None


def fetch_page(url: str) -> dict:
    """{text, images, blocked}. Shopify listings expose /products/<handle>.json."""
    text, images = "", []
    base = url.split("?")[0]
    got = False
    if "/products/" in base and "amazon." not in base:
        r = _get(base + ".json")
        if r is not None:
            try:
                prod = r.json().get("product", {})
                text += html_to_text(prod.get("body_html") or "")
                images += [i.get("src") for i in prod.get("images", []) if i.get("src")]
                got = True
            except ValueError:
                pass
    r = _get(base)
    if r is not None:
        got = True
        text += "\n" + html_to_text(r.text)
        for m in re.finditer(r'property=["\']og:image["\'][^>]*content=["\']([^"\']+)', r.text):
            images.append(m.group(1))
    seen, uniq = set(), []
    for i in images:
        i = ("https:" + i) if i.startswith("//") else i
        if i not in seen:
            seen.add(i)
            uniq.append(i)
    # Photos whose name hints at a nutrition panel go first.
    uniq.sort(key=lambda u: 0 if re.search(r"nutri|label|fact|back|info", u.lower()) else 1)
    return {"text": text, "images": uniq[:6], "blocked": not got}


# ---------------------------------------------------------------- image reading (optional)

_PROMPT = (
    "These are product photos from an Indian food seller's listing. Find a printed nutrition "
    "information panel and copy ONLY numbers you can read on it. Do not estimate or infer anything. "
    "Reply with JSON only, no prose: {\"found\": bool, \"basis\": \"per100\" or \"perServing\", "
    "\"servingSizeG\": number or null, \"values\": {\"energy\": kcal, \"protein\": g, \"carbs\": g, "
    "\"fat\": g, \"fibre\": g, \"calcium\": mg, \"iron\": mg, \"b12\": ug}}. Leave out any value that is "
    "not printed or not legible. If there is no nutrition panel in any photo, reply {\"found\": false}."
)


def read_images(urls: list[str]) -> tuple[dict, Optional[float]]:
    key = os.environ.get("ANTHROPIC_API_KEY")
    if not key or not urls:
        return {}, None
    content = [{"type": "image", "source": {"type": "url", "url": u}} for u in urls[:4]]
    content.append({"type": "text", "text": _PROMPT})
    try:
        r = requests.post(
            "https://api.anthropic.com/v1/messages",
            headers={"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"},
            json={"model": VISION_MODEL, "max_tokens": 600, "messages": [{"role": "user", "content": content}]},
            timeout=60,
        )
        r.raise_for_status()
        raw = "".join(b.get("text", "") for b in r.json().get("content", []))
    except (requests.RequestException, ValueError) as e:
        log.warning("vision read failed: %s", e)
        return {}, None
    return parse_vision_reply(raw)


def parse_vision_reply(raw: str) -> tuple[dict, Optional[float]]:
    m = re.search(r"\{.*\}", raw, re.S)
    if not m:
        return {}, None
    try:
        d = json.loads(m.group(0))
    except ValueError:
        return {}, None
    if not d.get("found"):
        return {}, None
    vals = {k: float(v) for k, v in (d.get("values") or {}).items() if k in KEYS and isinstance(v, (int, float))}
    serving = d.get("servingSizeG") if isinstance(d.get("servingSizeG"), (int, float)) else None
    if d.get("basis") == "perServing":
        if not serving or serving <= 0:
            return {}, None
        vals = {k: v * 100 / serving for k, v in vals.items()}
    vals = {k: round(v, 1) for k, v in vals.items()}
    if not (("protein" in vals) or ("energy" in vals)) or not sane(vals):
        return {}, serving
    return vals, serving


# ---------------------------------------------------------------- the job

def _now() -> datetime:
    return datetime.now(timezone.utc)


def read_product(p: dict) -> dict:
    """Network work for one product (no DB). Returns the row fields."""
    page = fetch_page(p["url"])
    if page["blocked"]:
        return {"status": "blocked", "per100": {}, "sources": {}, "note": "Seller page could not be fetched"}
    vals, serving = parse_text(page["text"])
    sources = {k: "page-text" for k in vals}
    missing = [k for k in CORE if k not in {**p["per100"], **vals}]
    note = ""
    if missing and vision_enabled():
        ivals, iserving = read_images(page["images"])
        for k, v in ivals.items():
            if k not in vals and k not in p["per100"]:
                vals[k] = v
                sources[k] = "pack-label-image"
        serving = serving or iserving
    elif missing and not vision_enabled():
        note = "Photo reading is off (no ANTHROPIC_API_KEY)"
    return {"status": "ok" if vals else "none", "per100": vals, "sources": sources,
            "servingSizeG": serving, "note": note}


def _due(row: Optional[db.ProductFacts], now: datetime) -> bool:
    if row is None:
        return True
    try:
        at = datetime.fromisoformat(row.checked_at)
    except ValueError:
        return True
    gap = {"ok": RECHECK_OK, "none": RECHECK_EMPTY}.get(row.status, RECHECK_ERROR)
    return now - at >= gap


def refresh(s: Session, *, force: bool = False, only: Optional[str] = None,
            budget_s: float = 45, workers: int = 4) -> list[dict]:
    """Read products that are missing core nutrition and are due a (re)check, oldest first."""
    now = _now()
    rows = {r.product_id: r for r in s.exec(select(db.ProductFacts)).all()}
    todo = []
    for p in PRODUCTS:
        if only and p["id"] != only:
            continue
        have = {**p["per100"], **(rows[p["id"]].per100 if p["id"] in rows else {})}
        if not only and all(k in have for k in CORE):
            continue
        if force or only or _due(rows.get(p["id"]), now):
            todo.append(p)
    todo.sort(key=lambda p: rows[p["id"]].checked_at if p["id"] in rows else "")
    started, results = time.monotonic(), []
    with ThreadPoolExecutor(max_workers=workers) as ex:
        futs = {}
        for p in todo:
            futs[ex.submit(read_product, p)] = p
        for f in as_completed(futs, timeout=None):
            p = futs[f]
            try:
                r = f.result()
            except Exception as e:  # keep the job going; one bad page shouldn't stop the rest
                log.exception("label read failed for %s", p["id"])
                r = {"status": "error", "per100": {}, "sources": {}, "note": str(e)[:200]}
            row = rows.get(p["id"]) or db.ProductFacts(product_id=p["id"])
            row.per100, row.sources = r["per100"], r["sources"]
            row.serving_size_g = r.get("servingSizeG")
            row.status, row.note, row.checked_at = r["status"], r.get("note", ""), now.isoformat()
            s.add(row)
            s.commit()
            results.append({"id": p["id"], "status": r["status"], "keys": sorted(r["per100"]), "note": r.get("note", "")})
            if time.monotonic() - started > budget_s:
                for g in futs:
                    g.cancel()
                break
    return results


def facts_map(s: Session) -> dict[str, db.ProductFacts]:
    try:
        return {r.product_id: r for r in s.exec(select(db.ProductFacts)).all()}
    except Exception:  # table missing on a very old database: behave as if empty
        s.rollback()
        return {}


def merged(p: dict, facts: Optional[db.ProductFacts]) -> dict:
    """The product with label-read values filled in where the seller listing had none."""
    if not facts or not facts.per100:
        return p
    extra = {k: v for k, v in facts.per100.items() if k not in p["per100"]}
    if not extra:
        return p
    src = {k: facts.sources.get(k, "pack-label-image") for k in extra}
    return {**p, "per100": {**p["per100"], **extra},
            "per100Source": src, "labelReadAt": (facts.checked_at or "")[:10]}
