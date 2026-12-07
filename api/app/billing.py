"""Free and Pro plans, paid through Razorpay Subscriptions.

What stays free, always: meal plans, logging, recipes, products, the grocery
list, every safety note (B12, allergens, "may need attention"), and data
export / account deletion. Pro adds convenience on top; it never hides
information someone needs to eat safely.

Flow (https://razorpay.com/docs/payments/subscriptions/integration-guide/):
1. POST /billing/subscribe creates a Razorpay subscription for a plan id from
   the environment and returns its id + the public key id.
2. The browser opens Razorpay Checkout with that subscription id.
3. Checkout returns payment_id, subscription_id and signature; POST
   /billing/verify checks HMAC-SHA256(payment_id|subscription_id, key_secret)
   and turns Pro on until the subscription's current period ends.
4. Razorpay webhooks (POST /billing/webhook, signed with the webhook secret)
   keep that date current on renewals, cancellations and failed payments.

Nothing is configured by default: without RAZORPAY_KEY_ID / _KEY_SECRET and at
least one plan id, the pricing page shows the plans but checkout is off.
Prices are read from the Razorpay plan itself, so the app never shows a price
that differs from what Razorpay charges.
"""
from __future__ import annotations

import hashlib
import hmac
import logging
import os
import time
from datetime import datetime, timezone
from typing import Optional

import requests

from . import db

RAZORPAY_API = "https://api.razorpay.com/v1"
log = logging.getLogger("plantpath.billing")

FREE_HISTORY_DAYS = 7
FREE_OWN_RECIPES = 3
PRO_HISTORY_DAYS = 90

INTERVALS = {"monthly": "RAZORPAY_PLAN_MONTHLY", "yearly": "RAZORPAY_PLAN_YEARLY"}
# Billing cycles to authorise up front (Razorpay needs a total_count): 10 years.
TOTAL_COUNT = {"monthly": 120, "yearly": 10}

FEATURES = [
    {"key": "history", "label": "Progress history", "free": f"Last {FREE_HISTORY_DAYS} days",
     "pro": f"30 and {PRO_HISTORY_DAYS} day trends"},
    {"key": "recipes", "label": "Your own recipes", "free": f"Up to {FREE_OWN_RECIPES}", "pro": "Unlimited"},
    {"key": "plan", "label": "7-day meal plan, swaps and logging", "free": "Included", "pro": "Included"},
    {"key": "safety", "label": "Nutrient and safety guidance (B12, allergens)", "free": "Always included",
     "pro": "Always included"},
    {"key": "grocery", "label": "Grocery list and pantry", "free": "Included", "pro": "Included"},
    {"key": "data", "label": "Export or delete your data", "free": "Always included", "pro": "Always included"},
]


class BillingError(Exception):
    pass


# ---------------------------------------------------------------- config

def _env(name: str) -> str:
    return os.environ.get(name, "").strip()


def key_id() -> str:
    return _env("RAZORPAY_KEY_ID")


def plan_ids() -> dict[str, str]:
    return {k: _env(v) for k, v in INTERVALS.items() if _env(v)}


def enabled() -> bool:
    return bool(key_id() and _env("RAZORPAY_KEY_SECRET") and plan_ids())


def _comp_emails() -> set[str]:
    """PRO_EMAILS: comma-separated accounts that get Pro without paying (team, testers)."""
    return {e.strip().lower() for e in _env("PRO_EMAILS").split(",") if e.strip()}


# ---------------------------------------------------------------- entitlement

def _now() -> int:
    return int(time.time())


def trial_days() -> int:
    """TRIAL_DAYS: length of the free Pro trial (default 7; 0 switches it off). No card, no auto-charge."""
    try:
        return max(0, min(60, int(_env("TRIAL_DAYS") or 7)))
    except ValueError:
        return 7


def trial_active(u: db.User) -> bool:
    return bool(u.trial_until and u.trial_until > _now())


def has_paid(u: db.User) -> bool:
    """Comped or paying (not just trialling)."""
    if u.email and u.email.lower() in _comp_emails():
        return True
    return bool(u.pro_until and u.pro_until > _now())


def is_pro(u: db.User) -> bool:
    return has_paid(u) or trial_active(u)


def start_trial(u: db.User) -> None:
    if trial_days() <= 0:
        raise BillingError("The free trial isn't available right now.")
    if has_paid(u) or trial_active(u):
        raise BillingError("You already have PlantPath Pro.")
    if u.trial_used_at:
        raise BillingError("Your free trial has already been used.")
    u.trial_until = _now() + trial_days() * 86400
    u.trial_used_at = datetime.now(timezone.utc).date().isoformat()


def history_limit(u: db.User) -> int:
    return PRO_HISTORY_DAYS if is_pro(u) else FREE_HISTORY_DAYS


def own_recipe_limit(u: db.User) -> Optional[int]:
    return None if is_pro(u) else FREE_OWN_RECIPES


def pro_required(feature: str, message: str) -> dict:
    """Body for a 402 so the app can show an upgrade prompt instead of an error."""
    return {"code": "pro_required", "feature": feature, "message": message}


def status(u: db.User) -> dict:
    pro = is_pro(u)
    comp = bool(u.email and u.email.lower() in _comp_emails())
    paid = has_paid(u)
    until = u.pro_until if paid and not comp else None
    trialling = trial_active(u) and not paid
    return {
        "plan": "pro" if pro else "free",
        "complimentary": comp,
        "proUntil": datetime.fromtimestamp(until, timezone.utc).date().isoformat() if until else None,
        "subscriptionStatus": u.rzp_status,
        "cancelAtPeriodEnd": bool(u.rzp_cancel_at_end),
        "trial": {"days": trial_days(), "available": trial_days() > 0 and not u.trial_used_at and not paid,
                  "active": trialling,
                  "until": datetime.fromtimestamp(u.trial_until, timezone.utc).date().isoformat() if trialling else None},
        "limits": {"historyDays": history_limit(u), "ownRecipes": own_recipe_limit(u)},
    }


# ---------------------------------------------------------------- Razorpay calls

def _rzp(method: str, path: str, json: Optional[dict] = None) -> dict:
    try:
        r = requests.request(method, RAZORPAY_API + path, json=json, timeout=15,
                             auth=(key_id(), _env("RAZORPAY_KEY_SECRET")))
    except requests.RequestException:
        raise BillingError("Couldn't reach Razorpay. Please try again.")
    if r.status_code >= 400:
        try:
            msg = r.json().get("error", {}).get("description") or ""
        except ValueError:
            msg = ""
        raise BillingError(msg or f"Razorpay error ({r.status_code}).")
    return r.json()


_plan_cache: dict[str, tuple[float, dict]] = {}


def offers() -> list[dict]:
    """Price options straight from the Razorpay plans (cached for an hour)."""
    if not enabled():
        return []
    out = []
    for interval, pid in plan_ids().items():
        hit = _plan_cache.get(pid)
        if not hit or hit[0] < time.time() - 3600:
            try:
                plan = _rzp("GET", f"/plans/{pid}")
            except BillingError as e:
                log.warning("Couldn't load Razorpay plan for %s: %s", interval, e)
                continue
            hit = (time.time(), plan)
            _plan_cache[pid] = hit
        item = hit[1].get("item", {})
        out.append({"interval": interval, "amount": (item.get("amount") or 0) / 100,
                    "currency": item.get("currency", "INR")})
    return out


def diagnostics(live: bool = False) -> dict:
    """Which Razorpay settings the server can see, for /api/health. Names and yes/no only: never values.
    With live=True it also asks Razorpay for each plan and reports Razorpay's own error message."""
    names = ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_PLAN_MONTHLY", "RAZORPAY_PLAN_YEARLY", "RAZORPAY_WEBHOOK_SECRET"]
    out: dict = {"checkoutEnabled": enabled(), "settings": {n: bool(_env(n)) for n in names}}
    kid = key_id()
    out["keyMode"] = "test" if kid.startswith("rzp_test_") else "live" if kid.startswith("rzp_live_") else ("unknown" if kid else None)
    hints = []
    if _env("RAZORPAY_SECRET") and not _env("RAZORPAY_KEY_SECRET"):
        hints.append("RAZORPAY_SECRET is set, but the app reads RAZORPAY_KEY_SECRET. Rename it.")
    if not plan_ids():
        hints.append("Set RAZORPAY_PLAN_MONTHLY and/or RAZORPAY_PLAN_YEARLY to a plan id (plan_...).")
    if not _env("RAZORPAY_WEBHOOK_SECRET"):
        hints.append("RAZORPAY_WEBHOOK_SECRET isn't set yet. Payments work without it, but renewals and cancellations won't sync.")
    if live and enabled():
        plans = {}
        for interval, pid in plan_ids().items():
            try:
                item = _rzp("GET", f"/plans/{pid}").get("item", {})
                plans[interval] = {"ok": True, "amount": (item.get("amount") or 0) / 100, "currency": item.get("currency", "INR")}
            except BillingError as e:
                plans[interval] = {"ok": False, "error": str(e)}
                hints.append(f"Razorpay couldn't load the {interval} plan: {e} "
                             f"Check that the plan id was created in {out['keyMode'] or 'the same'} mode, matching your key.")
        out["plans"] = plans
    out["hints"] = hints
    return out


def create_subscription(u: db.User, interval: str) -> dict:
    pid = plan_ids().get(interval)
    if not enabled() or not pid:
        raise BillingError("Pro checkout isn't set up yet.")
    sub = _rzp("POST", "/subscriptions", {
        "plan_id": pid, "total_count": TOTAL_COUNT[interval], "customer_notify": 1,
        "notes": {"user_id": u.id},
    })
    return sub


def fetch_subscription(sub_id: str) -> dict:
    return _rzp("GET", f"/subscriptions/{sub_id}")


def cancel_subscription(sub_id: str) -> dict:
    return _rzp("POST", f"/subscriptions/{sub_id}/cancel", {"cancel_at_cycle_end": 1})


# ---------------------------------------------------------------- signatures

def _hmac(secret: str, msg: bytes) -> str:
    return hmac.new(secret.encode(), msg, hashlib.sha256).hexdigest()


def checkout_signature_ok(payment_id: str, subscription_id: str, signature: str) -> bool:
    secret = _env("RAZORPAY_KEY_SECRET")
    if not secret:
        return False
    return hmac.compare_digest(_hmac(secret, f"{payment_id}|{subscription_id}".encode()), signature)


def webhook_signature_ok(raw_body: bytes, signature: Optional[str]) -> bool:
    secret = _env("RAZORPAY_WEBHOOK_SECRET")
    if not secret or not signature:
        return False
    return hmac.compare_digest(_hmac(secret, raw_body), signature)


# ---------------------------------------------------------------- state

ACTIVE = {"authenticated", "active"}
GRACE_SECONDS = 24 * 3600  # renewals can land a little after the period ends


def apply_subscription(u: db.User, sub: dict) -> None:
    """Copy a Razorpay subscription entity onto the user."""
    st = sub.get("status")
    u.rzp_subscription_id = sub.get("id") or u.rzp_subscription_id
    u.rzp_status = st
    end = sub.get("current_end") or sub.get("charge_at")
    if st in ACTIVE and end:
        u.pro_until = int(end) + GRACE_SECONDS
    elif st == "cancelled":
        # Cancelled at cycle end keeps Pro until the paid period runs out.
        u.pro_until = min(u.pro_until or 0, int(end) + GRACE_SECONDS) if end else None
    elif st in {"halted", "expired"}:
        u.pro_until = None
    elif st == "completed" and end:
        u.pro_until = int(end)
    if st not in ACTIVE:
        u.rzp_cancel_at_end = False
