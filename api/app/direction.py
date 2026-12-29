"""Direction, not purity: how someone's recent choices compare with their own usual.

Every logged meal carries an honest plant level. We compare the last 7 days with the person's own
baseline (the 28 days before that, or the starting point they told us), never with "100%".
Deterministic, and the averages stay in here: the app shows words and an arrow, not a score.
"""
from __future__ import annotations

from datetime import date, timedelta
from typing import Literal, Optional

PlantLevel = Literal["all", "most", "some", "none"]
LEVELS: dict[str, int] = {"all": 3, "most": 2, "some": 1, "none": 0}

WEEK_DAYS = 7
BASELINE_DAYS = 28
MIN_WEEK_CHOICES = 3
MIN_BASELINE_CHOICES = 5
MIN_BASELINE_DAYS = 3
WEEK_STEP = 0.3  # smaller weekly shifts read as steady, so one compromised meal doesn't tip the arrow
ITEM_STEP = 0.25


def level_value(plant_level: Optional[str], plant: bool) -> int:
    """Older logs only have a yes/no. "No" could mean anything from ghee on dal to a meat dish, so it
    counts as the middle ("some") rather than the lowest."""
    if plant_level in LEVELS:
        return LEVELS[plant_level]
    return LEVELS["all"] if plant else LEVELS["some"]


def _compare(value: float, usual: Optional[float], step: float) -> Optional[str]:
    if usual is None:
        return None
    diff = round(value - usual, 6)
    return "forward" if diff > step else "back" if diff < -step else "steady"


def item_direction(value: int, usual: Optional[float]) -> Optional[str]:
    """forward | steady | back against the person's usual; None until there is something to compare with."""
    return _compare(value, usual, ITEM_STEP)


def window(end: date) -> tuple[date, date]:
    """(first day of the baseline, first day of the current week) for a week ending on `end`."""
    week_start = end - timedelta(days=WEEK_DAYS - 1)
    return week_start - timedelta(days=BASELINE_DAYS), week_start


def usual_level(before: list, start_level: Optional[str]) -> tuple[Optional[float], Optional[str]]:
    """The person's usual and where it came from: "recent" logs, their own "start" answer, or nothing yet."""
    if len(before) >= MIN_BASELINE_CHOICES and len({lg.date for lg in before}) >= MIN_BASELINE_DAYS:
        return sum(level_value(lg.plant_level, lg.plant) for lg in before) / len(before), "recent"
    if start_level in LEVELS:
        return float(LEVELS[start_level]), "start"
    return None, None


def summarise(logs: list, end: date, start_level: Optional[str]) -> dict:
    """`logs` need date (ISO), plant_level and plant, and may span the whole window."""
    first, week_start = window(end)
    before = [lg for lg in logs if first.isoformat() <= lg.date < week_start.isoformat()]
    week = [lg for lg in logs if week_start.isoformat() <= lg.date <= end.isoformat()]
    usual, basis = usual_level(before, start_level)
    values = [level_value(lg.plant_level, lg.plant) for lg in week]
    mix = {k: sum(1 for v in values if v == n) for k, n in LEVELS.items()}

    trend = since_start = None
    if usual is None:
        state = "no-baseline"
    elif len(week) < MIN_WEEK_CHOICES:
        state = "early"
    else:
        state = "ready"
        avg = sum(values) / len(values)
        trend = _compare(avg, usual, WEEK_STEP)
        if basis == "recent" and start_level in LEVELS:
            since_start = _compare(avg, LEVELS[start_level], WEEK_STEP)
    return {
        "state": state, "trend": trend, "basis": basis, "sinceStart": since_start, "startLevel": start_level,
        "choices": len(week), "needed": max(0, MIN_WEEK_CHOICES - len(week)), "mix": mix,
        # Choices at or above the person's usual: momentum, not a streak.
        "keeping": sum(1 for v in values if item_direction(v, usual) in ("forward", "steady")) if usual is not None else None,
        "ifPlant": item_direction(LEVELS["all"], usual),
        "recent": [{"id": lg.id, "date": lg.date, "slot": lg.slot, "label": lg.label, "plantLevel": lg.plant_level or ("all" if lg.plant else None),
                    "direction": item_direction(level_value(lg.plant_level, lg.plant), usual)}
                   for lg in sorted(week, key=lambda x: (x.date, x.id or 0), reverse=True)],
    }
