"""Rule-based, deterministic 7-day meal planner and swap suggestions."""
from __future__ import annotations

import math
import random
from datetime import date, timedelta

from .nutrition import compute_recipe

SLOTS_3 = ["breakfast", "lunch", "dinner"]
SLOTS_4 = ["breakfast", "lunch", "snack", "dinner"]
PLANT_PRIORITY = ["dinner", "lunch", "breakfast", "snack"]
QUICK_MAX_MIN = 30
PORTION_STEP = 0.25
MAX_PORTION = 2.5
MIN_PORTION = 0.75   # smaller than this is not a meal
PROTEIN_CEILING = 1.15   # plan up to 15% over the protein estimate, no more


def day_portion(chosen: list[dict], targets: dict | None, share: float) -> float:
    """Servings per planned meal so the day's planned meals reach the protein estimate and
    come close to the energy estimate. `share` is the part of the day the plan covers
    (e.g. 2 of 3 meals at a gradual pace). One recipe serving is a standard portion, so
    someone with a 2,900 kcal estimate needs more than one serving of each meal."""
    if not targets or not chosen:
        return 1.0
    protein = sum(i["perServing"].get("protein", 0) for i in chosen)
    energy = sum(i["perServing"].get("energy", 0) for i in chosen)
    need_p = targets["protein"]["value"] * share
    need_e = targets["energy"]["value"] * share
    if not protein:
        return 1.0
    # Protein should land close to the estimate, not far above it: [floor, ceiling] in servings.
    lo = need_p / protein
    hi = PROTEIN_CEILING * need_p / protein
    want = need_e / energy if energy else 1.0   # energy decides where inside that band
    f = min(max(want, lo), hi)
    # Round to a practical step without leaving the band, unless the band is narrower than a step.
    down = math.floor(f / PORTION_STEP) * PORTION_STEP
    up = math.ceil(f / PORTION_STEP) * PORTION_STEP
    if up <= hi + 1e-9:
        f = up if (up - f) <= (f - down) or down < lo - 1e-9 else down
    elif down >= lo - 1e-9:
        f = down
    else:
        f = math.ceil(lo / PORTION_STEP) * PORTION_STEP  # protein floor wins
    return min(MAX_PORTION, max(MIN_PORTION, f))


def slots_for(profile: dict) -> list[str]:
    return SLOTS_4 if profile.get("mealsPerDay") == 4 else SLOTS_3


def plant_slots_for_day(profile: dict, day_index: int) -> list[str]:
    """Which slots get a planned plant-based recipe, honouring transition pace."""
    slots = slots_for(profile)
    pace = profile.get("pace", "full")
    if profile.get("diet") == "vegan" or pace == "full":
        n = len(slots)
    elif pace == "gradual":
        n = min(len(slots), 1 + day_index // 2)
    elif pace == "replace":
        n = min(len(slots), 2)
    else:  # explore / maintain
        n = 1
    chosen = [s for s in PLANT_PRIORITY if s in slots][:n]
    return [s for s in slots if s in chosen]


def _matches_dislike(recipe: dict, dislikes: list[str]) -> bool:
    words = [d.strip().lower() for d in dislikes if d.strip()]
    if not words:
        return False
    hay = (recipe["title"] + " " + " ".join(i["id"] for i in recipe["ingredients"])).lower()
    return any(w in hay for w in words)


def eligible(recipes: list[dict], profile: dict, slot: str) -> list[dict]:
    allergies = set(profile.get("allergies", []))
    out = []
    for r in recipes:
        if slot not in r["slots"]:
            continue
        info = compute_recipe(r)
        if set(info["allergens"]) & allergies:
            continue
        if _matches_dislike(r, profile.get("dislikes", [])):
            continue
        out.append((r, info))
    # soft filters: drop only if something remains
    if profile.get("cookTime") == "quick":
        quick = [x for x in out if x[0]["prepMin"] + x[0]["cookMin"] <= QUICK_MAX_MIN]
        out = quick or out
    budget = profile.get("weeklyBudget")
    if budget:
        cap = budget / (7 * len(slots_for(profile))) * 1.6
        cheap = [x for x in out if x[1]["costPerServing"] <= cap]
        out = cheap or out
    return out


def _score(r: dict, info: dict, profile: dict, rng: random.Random) -> float:
    s = rng.random()
    if r["cuisine"] in profile.get("cuisines", []):
        s += 0.6
    if "muscle" in profile.get("goals", []) and info["perServing"].get("protein", 0) >= 15:
        s += 0.8
    if "fatloss" in profile.get("goals", []) and info["perServing"].get("energy", 0) <= 450:
        s += 0.4
    return s


def generate_plan(profile: dict, recipes: list[dict], start: date, seed: str,
                  targets: dict | None = None) -> list[dict]:
    rng = random.Random(seed)
    meals = []
    use_count: dict[str, int] = {}
    prev_day: dict[str, str] = {}
    household = max(1, int(profile.get("household", 1)))
    cache = {s: eligible(recipes, profile, s) for s in SLOTS_4}
    for d in range(7):
        day = start + timedelta(days=d)
        today_ids: set[str] = set()
        plant = plant_slots_for_day(profile, d)
        day_meals: list[dict] = []
        chosen: list[dict] = []
        for slot in slots_for(profile):
            recipe_id = None
            if slot in plant and cache[slot]:
                best = max(
                    cache[slot],
                    key=lambda x: _score(x[0], x[1], profile, rng)
                    - 1.5 * use_count.get(x[0]["id"], 0)
                    - (5 if x[0]["id"] in today_ids or prev_day.get(slot) == x[0]["id"] else 0),
                )
                recipe_id = best[0]["id"]
                use_count[recipe_id] = use_count.get(recipe_id, 0) + 1
                today_ids.add(recipe_id)
                prev_day[slot] = recipe_id
                chosen.append(best[1])
            day_meals.append({"date": day.isoformat(), "slot": slot, "recipeId": recipe_id,
                              "servings": household if recipe_id else 0, "status": "planned", "portion": 1})
        f = day_portion(chosen, targets, len(chosen) / len(slots_for(profile)))
        for m in day_meals:
            if m["recipeId"]:
                m["planPortion"] = f
                # The user eats f servings; everyone else in the household one each.
                m["servings"] = max(1, math.ceil(household - 1 + f))
        meals.extend(day_meals)
    return meals


def swap_options(recipes: list[dict], profile: dict, slot: str, current_id: str | None, limit: int = 4) -> list[dict]:
    """Alternatives for a slot, closest in protein and energy first."""
    cur = next((r for r in recipes if r["id"] == current_id), None)
    cur_n = compute_recipe(cur)["perServing"] if cur else {}
    cur_cost = compute_recipe(cur)["costPerServing"] if cur else 0
    options = []
    for r, info in eligible(recipes, profile, slot):
        if r["id"] == current_id:
            continue
        n = info["perServing"]
        if cur:
            dp = abs(n.get("protein", 0) - cur_n.get("protein", 0)) / max(cur_n.get("protein", 1), 1)
            de = abs(n.get("energy", 0) - cur_n.get("energy", 0)) / max(cur_n.get("energy", 1), 1)
            dist = dp + 0.5 * de
        else:
            dist = -n.get("protein", 0) / 50
        options.append({
            "recipeId": r["id"], "title": r["title"], "art": r["art"], "hue": r["hue"],
            "perServing": n, "costPerServing": info["costPerServing"],
            "minutes": r["prepMin"] + r["cookMin"],
            "delta": {"protein": round(n.get("protein", 0) - cur_n.get("protein", 0), 1),
                      "energy": round(n.get("energy", 0) - cur_n.get("energy", 0)),
                      "cost": round(info["costPerServing"] - cur_cost, 1)},
            "similarProtein": bool(cur) and dp <= 0.25,
            "_dist": dist,
        })
    options.sort(key=lambda o: o["_dist"])
    for o in options:
        o.pop("_dist")
    return options[:limit]
