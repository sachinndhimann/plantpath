"""Affiliate links for product buy buttons.

Configured only through environment variables, so no tracking IDs live in the
repo. Every rewritten link is flagged ``affiliate`` and the UI labels it.
Ranking and filtering never look at affiliate status.

* ``AMAZON_ASSOCIATE_TAG``: Amazon.in Associates tracking ID (e.g. ``plantpath-21``),
  added as ``?tag=`` to amazon.in links.
* ``CUELINKS_CID``: Cuelinks publisher ID. Non-Amazon links are sent through
  Cuelinks, which pays only for merchants in its network (e.g. BigBasket).
* ``AFFILIATE_LINKS``: JSON object of ``{"product-id": "https://..."}`` for direct
  brand deals (referral links or codes). It wins over the two above.
"""
from __future__ import annotations

import json
import os
from urllib.parse import parse_qsl, quote, urlencode, urlparse, urlunparse


def _overrides() -> dict[str, str]:
    raw = os.getenv("AFFILIATE_LINKS", "").strip()
    if not raw:
        return {}
    try:
        data = json.loads(raw)
    except ValueError:
        return {}
    return {k: v for k, v in data.items() if isinstance(v, str) and v.startswith("https://")} if isinstance(data, dict) else {}


def affiliate_url(url: str, product_id: str | None = None) -> tuple[str, bool]:
    """Return (link to show, whether it is an affiliate link)."""
    if product_id:
        direct = _overrides().get(product_id)
        if direct:
            return direct, True
    parts = urlparse(url)
    host = parts.netloc.lower()
    tag = os.getenv("AMAZON_ASSOCIATE_TAG", "").strip()
    if host.endswith("amazon.in"):
        if not tag:
            return url, False
        query = dict(parse_qsl(parts.query))
        query["tag"] = tag
        return urlunparse(parts._replace(query=urlencode(query))), True
    cid = os.getenv("CUELINKS_CID", "").strip()
    if cid and parts.scheme == "https":
        return f"https://linksredirect.com/?cid={quote(cid)}&source=linkkit&url={quote(url, safe='')}", True
    return url, False
