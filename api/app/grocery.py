"""Consolidate a meal plan into one de-duplicated grocery list."""
from __future__ import annotations

from .nutrition import compute_recipe

CATEGORY_ORDER = ["Vegetables & herbs", "Fruit", "Pulses & legumes", "Plant protein", "Grains & flours",
                  "Dairy alternatives", "Nuts & seeds", "Oils & spices", "Other"]

# Things people buy by the piece. grams per piece (edible part), singular, plural.
PIECES = {"banana": (120, "banana", "bananas")}


def pieces_for(ingredient_id: str, grams: float) -> dict | None:
    """Whole items to buy (rounded up) for a gram amount, or None if sold by weight."""
    spec = PIECES.get(ingredient_id)
    if not spec or grams <= 0:
        return None
    n = max(1, -(-round(grams) // spec[0]))
    return {"count": n, "label": spec[1] if n == 1 else spec[2]}


def build_grocery(meals: list[dict], recipes_by_id: dict, subs_by_recipe: dict, pantry: dict[str, str]) -> dict:
    items: dict[str, dict] = {}
    for m in meals:
        r = recipes_by_id.get(m.get("recipeId") or "")
        if not r or m["status"] == "skipped" or m["servings"] <= 0:
            continue
        info = compute_recipe(r, m["servings"], subs_by_recipe.get(r["id"]))
        for row in info["ingredients"]:
            it = items.setdefault(row["id"], {
                "ingredientId": row["id"], "name": row["name"], "unit": row["unit"], "amount": 0.0,
                "category": row["category"], "optionalOnly": True, "recipes": [], "cost": 0.0,
            })
            it["amount"] += row["amount"]  # all quantities are in base g / ml units
            it["optionalOnly"] = it["optionalOnly"] and row["optional"]
            it["cost"] += row["cost"] or 0
            if r["title"] not in it["recipes"]:
                it["recipes"].append(r["title"])
    groups: dict[str, list] = {}
    total_need = 0.0
    for it in items.values():
        default = "optional" if it["optionalOnly"] else "need"
        it["state"] = pantry.get(it["ingredientId"], default)
        it["amount"] = round(it["amount"])
        it["cost"] = round(it["cost"])
        it["pieces"] = pieces_for(it["ingredientId"], it["amount"]) if it["unit"] == "g" else None
        if it["state"] == "need":
            total_need += it["cost"]
        groups.setdefault(it["category"], []).append(it)
    ordered = [{"category": c, "items": sorted(groups[c], key=lambda x: x["name"])}
               for c in CATEGORY_ORDER if c in groups]
    return {"groups": ordered, "estimatedCostToBuy": round(total_need)}
