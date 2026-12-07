"""Web Push reminders (VAPID). Off until VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY are set.

Two gentle nudges, both opt-in:
* a daily "log your meals" note at the person's chosen time, sent only if nothing is logged yet;
* a Sunday evening "your week in words is ready" note, if they turned it on.

A protected job (POST /admin/reminders/send, run every 15 minutes by a GitHub Action) decides
who is due. Nothing here runs at user request except the "send me a test" button.
"""
from __future__ import annotations

import json
import logging
import os
import re
from datetime import datetime, timezone
from typing import Optional
from zoneinfo import ZoneInfo

log = logging.getLogger("plantpath.push")

DEFAULT_TIME = "20:00"
WEEKLY_TIME = "19:00"  # Sundays
WINDOW_MIN = 30  # GitHub schedules can run late; a window plus the once-a-day mark covers it
TIME_RX = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")
DEFAULT_TZ = "Asia/Kolkata"


def public_key() -> Optional[str]:
    return (os.environ.get("VAPID_PUBLIC_KEY") or "").strip() or None


def _private_key() -> Optional[str]:
    return (os.environ.get("VAPID_PRIVATE_KEY") or "").strip() or None


def enabled() -> bool:
    return bool(public_key() and _private_key())


def _subject() -> str:
    explicit = (os.environ.get("VAPID_SUBJECT") or "").strip()
    if explicit:
        return explicit
    contact = (os.environ.get("GRIEVANCE_EMAIL") or "").strip()
    return f"mailto:{contact}" if contact else "https://plantpath.app"


def valid_tz(name: Optional[str]) -> str:
    try:
        ZoneInfo(name or "")
        return name or DEFAULT_TZ
    except Exception:
        return DEFAULT_TZ


def local_now(now: datetime, tz: Optional[str]) -> datetime:
    return now.astimezone(ZoneInfo(valid_tz(tz)))


def _minutes(hhmm: str) -> int:
    h, m = hhmm.split(":")
    return int(h) * 60 + int(m)


def due_kinds(now: datetime, settings: dict) -> list[str]:
    """Which reminders are due for this person right now (not yet sent today)."""
    if not settings.get("notifications"):
        return []
    loc = local_now(now, settings.get("tz"))
    today = loc.date().isoformat()
    sent = settings.get("lastReminder") or {}
    at = loc.hour * 60 + loc.minute
    out = []
    t = settings.get("remindersTime")
    t = t if isinstance(t, str) and TIME_RX.match(t) else DEFAULT_TIME
    if 0 <= at - _minutes(t) < WINDOW_MIN and sent.get("daily") != today:
        out.append("daily")
    if settings.get("weeklyRecap") and loc.weekday() == 6 and 0 <= at - _minutes(WEEKLY_TIME) < WINDOW_MIN \
            and sent.get("weekly") != today:
        out.append("weekly")
    return out


MESSAGES = {
    "daily": {"title": "PlantPath", "body": "How was today's eating? Log your meals when you have a minute.", "url": "/"},
    "weekly": {"title": "Your week in words", "body": "Your weekly recap is ready.", "url": "/progress"},
    "test": {"title": "PlantPath", "body": "Reminders are on. You'll get a gentle nudge at the time you chose.", "url": "/profile"},
}


def send(sub, kind: str) -> str:
    """Send one push. Returns "ok", "gone" (subscription expired, delete it) or "error"."""
    from pywebpush import WebPushException, webpush
    try:
        webpush(subscription_info={"endpoint": sub.endpoint, "keys": {"p256dh": sub.p256dh, "auth": sub.auth}},
                data=json.dumps(MESSAGES[kind]), vapid_private_key=_private_key(),
                vapid_claims={"sub": _subject()}, ttl=3600)
        return "ok"
    except WebPushException as e:
        code = getattr(getattr(e, "response", None), "status_code", None)
        if code in (404, 410):
            return "gone"
        log.warning("push failed (%s): %s", code, str(e)[:200])
        return "error"
    except Exception as e:  # network or key problems must not stop the whole job
        log.warning("push error: %s", str(e)[:200])
        return "error"


def utcnow() -> datetime:
    return datetime.now(timezone.utc)
