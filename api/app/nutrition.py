"""Deterministic nutrition and cost calculation.

All nutrient numbers in PlantPath come from here: ingredient amounts x
per-100 g values. AI is never used to produce a nutrient value.
"""
from __future__ import annotations

from .data.ingredients import INGREDIENTS, NUTRIENT_KEYS

CONF_RANK = {"high": 3, "medium": 2, "low": 1}


def round_n(v: float) -> float:
    if v >= 100:
        return round(v)
    if v >= 10:
        return round(v, 1)
    return round(v, 2)


def scale_nutrients(n: dict, factor: float) -> dict:
    return {k: v * factor for k, v in n.items()}


def add_nutrients(a: dict, b: dict) -> dict:
    out = dict(a)
    for k, v in b.items():
        out[k] = out.get(k, 0) + v
    return out


def rounded(n: dict) -> dict:
    return {k: round_n(v) for k, v in n.items()}


def compute_recipe(recipe: dict, servings: float | None = None, subs: dict | None = None,
                   allergies: list[str] | None = None) -> dict:
    """Return scaled ingredients, per-serving nutrition, cost and data quality."""
    subs = subs or {}
    base = recipe["servings"]
    servings = servings or base
    factor = servings / base
    total: dict = {}
    incomplete: set[str] = set()
    min_conf = 3
    sources: set[str] = set()
    cost = 0.0
    rows = []
    allergens: set[str] = set()

    total_mass = sum(i["amount"] for i in recipe["ingredients"] if not i.get("optional")) or 1
    for ri in recipe["ingredients"]:
        orig_id = ri["id"]
        ing_id = subs.get(orig_id, orig_id)
        ing = INGREDIENTS.get(ing_id)
        amount = ri["amount"] * factor
        if ing is None:  # unknown ingredient (e.g. user-typed): no data at all
            incomplete.update(NUTRIENT_KEYS)
            rows.append({"id": ing_id, "name": ing_id, "amount": amount, "unit": "g", "optional": ri.get("optional", False),
                         "substitutedFrom": orig_id if ing_id != orig_id else None, "allergens": [],
                         "category": "Other", "subs": [], "cost": None, "missing": NUTRIENT_KEYS})
            continue
        if not ri.get("optional"):
            total = add_nutrients(total, scale_nutrients(ing["per100"], amount / 100))
            incomplete.update(ing["missing"])
            # Small amounts (e.g. spices, salt) barely move the totals, so they don't lower confidence.
            if ri["amount"] / total_mass >= 0.03 or ing["missing"]:
                min_conf = min(min_conf, CONF_RANK[ing["confidence"]])
            sources.add(ing["source"])
            cost += ing["pricePerKg"] * amount / 1000
        allergens.update(ing["allergens"])
        rows.append({
            "id": ing_id, "name": ing["name"], "amount": amount, "unit": ing["unit"],
            "optional": ri.get("optional", False),
            "substitutedFrom": orig_id if ing_id != orig_id else None,
            "allergens": ing["allergens"], "category": ing["category"],
            "subs": ([orig_id] if ing_id != orig_id else []) + [s for s in INGREDIENTS[orig_id]["subs"] if s != ing_id] if orig_id in INGREDIENTS else [],
            "cost": round(ing["pricePerKg"] * amount / 1000, 1), "missing": ing["missing"],
        })

    per_serving = rounded(scale_nutrients(total, 1 / servings))
    conflict = sorted(allergens & set(allergies or []))
    return {
        "servings": servings,
        "ingredients": rows,
        "perServing": per_serving,
        "incomplete": sorted(incomplete),
        "confidence": {3: "high", 2: "medium", 1: "low"}[min_conf],
        "sources": sorted(sources),
        "cost": round(cost),
        "costPerServing": round(cost / servings, 1),
        "currency": "INR",
        "priceDate": "2026-11 (sample prices)",
        "allergens": sorted(allergens),
        "allergyConflicts": conflict,
    }


def per_serving(recipe: dict, subs: dict | None = None) -> dict:
    return compute_recipe(recipe, None, subs)["perServing"]
