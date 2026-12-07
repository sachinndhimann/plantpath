"""Daily product finder.

Reads seller catalogues (see data/finder_sources.py), keeps vegan food items we don't list yet,
and writes them to app/data/product_candidates.json as DRAFT catalogue entries for a person to
review. It never edits the live catalogue. Rules match data/products.py:

* Only what the seller's own page states: price, pack size, ingredients and nutrition (the
  nutrition parser is the same one the label reader uses). Nothing is estimated.
* Vegan status: ``veganLabelChecked`` is True only when the product text itself says vegan,
  plant-based or dairy-free.
* Delivery is left as "check your pincode": a catalogue feed does not say where it ships.

Run:  python -m app.finder            (from api/)
"""
from __future__ import annotations

import json
import logging
import re
import sys
from datetime import date
from pathlib import Path
from typing import Optional

import requests

from . import labels
from .data.finder_sources import SOURCES
from .data.products import PRODUCTS

log = logging.getLogger("plantpath.finder")
OUT = Path(__file__).parent / "data" / "product_candidates.json"
UA = "Mozilla/5.0 (compatible; PlantPathProductFinder/1.0)"
TOP_N = 20
REPORT = Path(__file__).resolve().parents[2] / "docs" / "PRODUCT_FINDER.md"
VEGAN_HINT = re.compile(r"\b(vegan|plant[- ]based|dairy[- ]free)\b", re.I)
NOT_VEGAN = re.compile(r"\b(contains milk|contains dairy|whey|casein|honey|egg(?:s)?\b|gelatin|paneer\b(?! alternative))", re.I)

# (category, pattern). First match wins; None means "not a food we list".
CATEGORY_RULES = [
    ("Kits & cultures", re.compile(r"\b(kit|culture|starter)\b", re.I)),
    ("Plant milk", re.compile(r"\b(milk|beverage|drink)\b", re.I)),
    ("Curd", re.compile(r"\b(curd|yogh?urt|dahi|vegurt)\b", re.I)),
    ("Cheese", re.compile(r"\b(cheese|mozzarella|cheddar|parmesan|cream cheese)\b", re.I)),
    ("Tofu", re.compile(r"\b(tofu|soya paneer|soy paneer)\b", re.I)),
    ("Tempeh", re.compile(r"\btempe+h\b", re.I)),
    ("Seitan", re.compile(r"\b(seitan|gluten)\b", re.I)),
    ("Mock meat", re.compile(r"\b(chaap|chunks?|keema|kebab|nuggets?|sausage|mock|chikka|chicken|mutton|meat|patty|burger|salami|tikka|soya)\b", re.I)),
    ("Protein foods", re.compile(r"\b(protein|muesli|granola|cereal|noodle|snack|toppers?)\b", re.I)),
]
# Categories the finder can propose that the app does not list yet. Add one to CATEGORIES in
# data/products.py when you publish its first product.
NEW_CATEGORY_RULES = [
    ("Nut & seed butters", re.compile(r"\b(peanut butter|almond butter|cashew butter|nut butter|seed butter|tahini|sunflower butter)\b", re.I)),
    ("Protein powder", re.compile(r"\b(protein powder|pea protein|soy protein|plant protein|whey alternative)\b", re.I)),
    ("Butter & ghee", re.compile(r"\b(plant[- ]based butter|plant butter|vegan butter|dairy[- ]free butter|vegan ghee|plant[- ]based ghee|plant ghee|ghee|butter|margarine|spreads?)\b", re.I)),
    ("Plant cream & desserts", re.compile(r"\b(cream|ice ?cream|dessert|whipping|coconut cream)\b", re.I)),
    ("Nutritional yeast", re.compile(r"\b(nutritional yeast)\b", re.I)),
]
# Vegan by nature: no vegan wording needed on the listing.
INHERENTLY_VEGAN = {"Tofu", "Tempeh", "Seitan"}
EXCLUDE = re.compile(r"\b(cocoa butter|shea|body butter|butter ?milk|buttermilk|butter chicken|gift|card|t-?shirt|bag|subscription|bundle|combo|sample|trial|shipping|cat|dog|pet|supplement|capsule|tablet|softgel)\b", re.I)
HUES = {"Nut & seed butters": "#F0E6D2", "Protein powder": "#EFEAE0", "Butter & ghee": "#F4EEDA",
        "Plant cream & desserts": "#F3EEE6", "Nutritional yeast": "#F3EBCB", "Plant milk": "#F2ECDF", "Curd": "#F2ECDD", "Cheese": "#F4ECD6", "Tofu": "#EEF0E6", "Tempeh": "#EFE8D8",
        "Seitan": "#EFE6D6", "Mock meat": "#EFE4D4", "Protein foods": "#F1ECDD", "Kits & cultures": "#EEF1F6"}


UNREACHABLE: set[str] = set()


def _get_json(url: str, params: Optional[dict] = None):
    try:
        r = requests.get(url, params=params, headers={"User-Agent": UA, "Accept": "application/json"}, timeout=25)
        if r.status_code != 200:
            log.info("%s -> HTTP %s", url, r.status_code)
            UNREACHABLE.add(url.split("/", 3)[2])
            return None
        return r.json()
    except (requests.RequestException, ValueError) as e:
        log.info("%s failed: %s", url, e)
        UNREACHABLE.add(url.split("/", 3)[2])
        return None


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def category_for(text: str) -> Optional[str]:
    if EXCLUDE.search(text):
        return None
    specific = [r for r in NEW_CATEGORY_RULES if r[0] in ("Nut & seed butters", "Protein powder", "Nutritional yeast")]
    generic = [r for r in NEW_CATEGORY_RULES if r not in specific]
    for cat, pat in specific + CATEGORY_RULES + generic:  # specific phrases first; "cream"/"spread" last
        if pat.search(text):
            return cat
    return None


def pack_from(title: str) -> tuple[Optional[float], Optional[str]]:
    """'Soy curd 450 g' -> (450, 'g'); 'Oat milk 1 L' -> (1000, 'ml'); 2 × 450 g -> 900 g."""
    t = title.lower().replace("×", "x")
    m = re.search(r"(\d+)\s*x\s*(\d+(?:\.\d+)?)\s*(kg|g|gm|ml|l|ltr)\b", t)
    mult, num, unit = (int(m.group(1)), float(m.group(2)), m.group(3)) if m else (1, None, None)
    if not m:
        m = re.search(r"(\d+(?:\.\d+)?)\s*(kg|g|gm|ml|l|ltr)\b", t)
        if not m:
            return None, None
        num, unit = float(m.group(1)), m.group(2)
    if unit in ("kg", "l", "ltr"):
        num *= 1000
    unit = "ml" if unit in ("ml", "l", "ltr") else "g"
    return num * mult, unit


def _text(html: str) -> str:
    return labels.html_to_text(html or "")


def _money(v) -> Optional[float]:
    try:
        f = float(str(v).replace(",", ""))
        return f if f > 0 else None
    except (TypeError, ValueError):
        return None


def known_keys() -> tuple[set[str], set[str]]:
    urls = set()
    for p in PRODUCTS:
        urls.add(p["url"].split("?")[0].rstrip("/"))
        urls.update(w["url"].split("?")[0].rstrip("/") for w in p.get("where", []) if w.get("url"))
    return urls, {p["id"] for p in PRODUCTS}


def make_candidate(src: dict, *, title: str, brand: str, url: str, body: str, image: Optional[str],
                   price, mrp, tags: str = "") -> Optional[dict]:
    text = f"{title}. {tags}. {body}"
    if NOT_VEGAN.search(body) and not src.get("vegan_only"):
        return None
    hinted = bool(VEGAN_HINT.search(text))
    cat = category_for(f"{title} {tags}")
    if not cat:
        return None
    if not (src.get("vegan_only") or hinted or cat in INHERENTLY_VEGAN):
        return None
    price = _money(price)
    if price is None:
        return None
    size, unit = pack_from(title)
    per100, serving = labels.parse_text(body) if body else ({}, None)
    if per100 and not labels.sane(per100):
        per100 = {}
    brand = (brand or src["name"]).strip()
    shown = title if title.lower().startswith(brand.lower()) else title
    cid = slug(f"{brand} {title}")[:80]
    claims = []
    if hinted:
        claims.append("The listing describes it as vegan / plant-based / dairy-free (seller's words; read the pack)")
    return {
        "id": cid, "brand": brand, "name": shown, "category": cat,
        "packSize": size, "packUnit": unit, "price": price, "mrp": _money(mrp) if _money(mrp) and _money(mrp) > price else None,
        "servingSize": serving, "per100": per100, "claims": claims,
        "ingredients": None, "allergens": "Check the pack for allergens.",
        "veganLabelChecked": hinted or bool(src.get("vegan_only")), "storage": None,
        "retailer": f"{src['name']} website", "url": url, "imageUrl": image,
        "where": [{"name": f"{src['name']} website", "url": url}],
        "delivery": {"scope": "check", "source": None, "note": "Availability depends on your pincode."},
        "hue": HUES.get(cat, "#F2ECDD"),
        "_found": {"source": src["name"], "date": date.today().isoformat()},
    }


def from_shopify(src: dict, limit_pages: int = 8) -> list[dict]:
    out = []
    for page in range(1, limit_pages + 1):
        data = _get_json(src["base"] + "/products.json", {"limit": 250, "page": page})
        items = (data or {}).get("products") or []
        if not items:
            break
        for p in items:
            variants = p.get("variants") or []
            avail = [v for v in variants if v.get("available", True)] or variants
            v = avail[0] if avail else {}
            imgs = p.get("images") or []
            c = make_candidate(
                src, title=p.get("title", ""), brand=p.get("vendor") or src["name"],
                url=f"{src['base']}/products/{p.get('handle')}", body=_text(p.get("body_html", "")),
                image=imgs[0].get("src") if imgs else None, price=v.get("price"), mrp=v.get("compare_at_price"),
                tags=" ".join(p.get("tags") or []) + " " + (p.get("product_type") or ""))
            if c and v.get("available") is False and not any(x.get("available") for x in variants):
                c["claims"].append("Listed as out of stock when found")
            if c:
                out.append(c)
        if len(items) < 250:
            break
    return out


def from_woo(src: dict, limit_pages: int = 6) -> list[dict]:
    out = []
    for page in range(1, limit_pages + 1):
        items = _get_json(src["base"] + "/wp-json/wc/store/v1/products", {"per_page": 100, "page": page})
        if not items or not isinstance(items, list):
            break
        for p in items:
            prices = p.get("prices") or {}
            minor = int(prices.get("currency_minor_unit", 2) or 0)
            div = 10 ** minor
            imgs = p.get("images") or []
            cats = " ".join(c.get("name", "") for c in p.get("categories") or [])
            c = make_candidate(
                src, title=_text(p.get("name", "")), brand=src["name"], url=p.get("permalink", ""),
                body=_text((p.get("description") or "") + " " + (p.get("short_description") or "")),
                image=imgs[0].get("src") if imgs else None,
                price=(float(prices["price"]) / div) if prices.get("price") else None,
                mrp=(float(prices["regular_price"]) / div) if prices.get("regular_price") else None, tags=cats)
            if c:
                out.append(c)
        if len(items) < 100:
            break
    return out


ADAPTERS = {"shopify": from_shopify, "woo": from_woo}


def find(sources=SOURCES) -> tuple[list[dict], dict]:
    """Returns (new candidates, per-source counts). Skips anything already in the catalogue,
    or already proposed (file), by URL or id."""
    urls, ids = known_keys()
    prior = load()
    for c in prior:
        urls.add(c["url"].split("?")[0].rstrip("/"))
        ids.add(c["id"])
    new, report = [], {}
    for src in sources:
        try:
            found = ADAPTERS[src["kind"]](src)
        except Exception as e:  # one bad store must not stop the rest
            log.warning("%s failed: %s", src["name"], e)
            report[src["name"]] = f"error: {e}"
            continue
        added = 0
        for c in found:
            key = c["url"].split("?")[0].rstrip("/")
            if key in urls or c["id"] in ids:
                continue
            urls.add(key)
            ids.add(c["id"])
            new.append(c)
            added += 1
        host = src["base"].split("/")[2]
        note = " (could not be reached or has no public product feed)" if host in UNREACHABLE and not found else ""
        report[src["name"]] = f"{len(found)} matched, {added} new{note}"
    return new, report


def unit_price(p: dict) -> Optional[float]:
    """Rupees per 100 g or per 100 ml. None when the pack size isn't known (never guessed)."""
    size = p.get("packSize")
    if not size or not p.get("price"):
        return None
    return round(p["price"] / size * 100, 2)


def rank(products: list[dict], top: int = TOP_N) -> dict[str, list[dict]]:
    """Cheapest first within each category, `top` per category."""
    by: dict[str, list[dict]] = {}
    for p in products:
        if unit_price(p) is not None:
            by.setdefault(p["category"], []).append(p)
    return {c: sorted(v, key=lambda p: (unit_price(p), p["name"]))[:top] for c, v in sorted(by.items())}


def report_md(top: dict[str, list[dict]], new: list[dict], report: dict, candidates: Optional[list[dict]] = None) -> str:
    new_ids = {c["id"] for c in new}
    lines = ["# Product finder: cheapest vegan products by category", "",
             f"Updated {date.today().isoformat()} by `python -m app.finder`. Ranked by price per 100 g (per litre for drinks), lowest first, top {TOP_N} per category.",
             "Prices come from the catalogue and the sellers' own listings; some catalogue prices are approximate (marked ~). Packs with no stated size are left out, not guessed.", "",
             "## Sources checked today", ""] + [f"- {k}: {v}" for k, v in report.items()] + [""]
    lines += ["## Coverage", "", "| Category | In catalogue | Proposed (not yet published) |", "|---|---|---|"]
    have = {}
    for p in PRODUCTS:
        have[p["category"]] = have.get(p["category"], 0) + 1
    prop = {}
    for p in (candidates or []):
        prop[p["category"]] = prop.get(p["category"], 0) + 1
    for cat in sorted(set(have) | set(prop) | {c for c, _ in CATEGORY_RULES} | {c for c, _ in NEW_CATEGORY_RULES}):
        flag = " (not in the app yet)" if cat not in have and cat in {c for c, _ in NEW_CATEGORY_RULES} else ""
        lines.append(f"| {cat}{flag} | {have.get(cat, 0)} | {prop.get(cat, 0)} |")
    lines.append("")
    for cat, items in top.items():
        drink = all(p.get("packUnit") == "ml" for p in items)
        lines += [f"## {cat}", "", f"| # | Product | Pack | Price | {'₹ per litre' if drink else '₹ per 100 g'} | |", "|---|---|---|---|---|---|"]
        for i, p in enumerate(items, 1):
            u = unit_price(p) * (10 if drink else 1)
            approx = "~" if any("approximate" in c for c in p.get("claims", [])) else ""
            size = f"{p['packSize']:g} {p['packUnit']}"
            tag = "new" if p["id"] in new_ids else ""
            lines.append(f"| {i} | [{p['brand']} {p['name']}]({p['url']}) | {size} | {approx}₹{p['price']:g} | {approx}₹{u:g} | {tag} |")
        lines.append("")
    return "\n".join(lines)


def load() -> list[dict]:
    try:
        return json.loads(OUT.read_text())
    except (OSError, ValueError):
        return []


def main() -> int:
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    new, report = find()
    for k, v in report.items():
        print(f"{k}: {v}")
    kept = load() + new
    if new:
        OUT.write_text(json.dumps(kept, indent=1, ensure_ascii=False) + "\n")
    new_ids = {c["id"] for c in new}
    pool = list(PRODUCTS) + [c for c in kept if c["id"] not in {p["id"] for p in PRODUCTS}]
    REPORT.parent.mkdir(exist_ok=True)
    REPORT.write_text(report_md(rank(pool), [c for c in kept if c["id"] in new_ids], report, kept) + "\n")
    print(f"{len(new)} new candidate(s)")
    for c in new:
        print(f"- {c['brand']} · {c['name']} · ₹{c['price']} · {c['category']} · {c['url']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
