"""Ingredient catalogue.

Values are per 100 g (or 100 ml) and are ILLUSTRATIVE estimates modelled on the
Indian Food Composition Tables (IFCT 2017, NIN) with USDA FoodData Central as a
fallback. They are pending review by the project nutritionist and must be
replaced with exact, cited table rows before launch.

Column order for NUTRIENT_KEYS:
energy kcal, protein g, carbs g, fat g, fibre g, iron mg, calcium mg, zinc mg,
b12 µg, vitamin D µg, omega-3 ALA g.  ``None`` = no data (shown as incomplete).
"""

NUTRIENT_KEYS = ["energy", "protein", "carbs", "fat", "fibre", "iron", "calcium", "zinc", "b12", "vitd", "ala"]

FOOD_TABLE = "Food table estimate"
LABEL = "Package label (sample)"
GENERIC = "Generic estimate"

# id, name, pantry category, allergens, ₹ per kg/L, unit, nutrients, source, confidence, substitutes
_RAW = [
    # Pulses & legumes
    ("toor-dal", "Toor dal (split pigeon pea)", "Pulses & legumes", [], 160, "g", [343, 22.0, 58, 1.5, 15, 3.9, 73, 2.8, 0, 0, 0.05], FOOD_TABLE, "medium", ["moong-dal", "masoor-dal"]),
    ("moong-dal", "Moong dal (split yellow)", "Pulses & legumes", [], 140, "g", [348, 24.0, 59, 1.2, 9, 3.9, 75, 2.7, 0, 0, 0.03], FOOD_TABLE, "medium", ["toor-dal", "masoor-dal"]),
    ("masoor-dal", "Masoor dal (red lentil)", "Pulses & legumes", [], 120, "g", [343, 25.0, 59, 1.1, 11, 7.5, 56, 3.6, 0, 0, 0.04], FOOD_TABLE, "medium", ["moong-dal", "toor-dal"]),
    ("kabuli-chana", "Kabuli chana (chickpeas, dry)", "Pulses & legumes", [], 130, "g", [364, 19.0, 61, 6.0, 17, 6.2, 105, 3.4, 0, 0, 0.10], FOOD_TABLE, "medium", ["rajma"]),
    ("rajma", "Rajma (kidney beans, dry)", "Pulses & legumes", [], 160, "g", [333, 23.0, 60, 0.8, 15, 8.2, 143, 2.8, 0, 0, 0.20], FOOD_TABLE, "medium", ["kabuli-chana"]),
    ("roasted-chana", "Roasted chana", "Pulses & legumes", [], 140, "g", [369, 22.5, 58, 5.2, 17, 5.0, 58, 3.0, 0, 0, 0.10], FOOD_TABLE, "medium", ["peanuts"]),
    # Plant protein
    ("soya-chunks", "Soya chunks", "Plant protein", ["soy"], 200, "g", [345, 52.0, 33, 0.5, 13, 10.0, 240, 2.5, 0, 0, 0.10], FOOD_TABLE, "medium", []),
    ("tofu", "Firm tofu (calcium-set)", "Plant protein", ["soy"], 400, "g", [144, 15.8, 3.5, 8.7, 2.3, 2.7, 350, 1.6, 0, 0, 0.60], LABEL, "medium", ["tempeh"]),
    ("tempeh", "Tempeh", "Plant protein", ["soy"], 600, "g", [192, 20.0, 7.6, 10.8, 4.0, 2.7, 111, 1.1, 0, 0, 0.20], LABEL, "medium", ["tofu"]),
    ("nutritional-yeast", "Nutritional yeast (B12-fortified)", "Plant protein", [], 2000, "g", [380, 50.0, 36, 4.0, 20, 5.0, 30, 17, 40, 0, 0], LABEL, "low", []),
    # Grains & flours
    ("rice", "Basmati rice (raw)", "Grains & flours", [], 110, "g", [360, 7.5, 79, 0.6, 1.0, 0.8, 10, 1.1, 0, 0, 0.01], FOOD_TABLE, "medium", []),
    ("atta", "Whole wheat atta", "Grains & flours", ["gluten"], 50, "g", [340, 12.0, 72, 1.7, 11, 4.0, 34, 2.6, 0, 0, 0.03], FOOD_TABLE, "medium", ["bajra-flour", "ragi-flour"]),
    ("bajra-flour", "Bajra (pearl millet) flour", "Grains & flours", [], 60, "g", [361, 11.6, 67, 5.0, 11, 6.4, 42, 2.8, 0, 0, 0.10], FOOD_TABLE, "medium", ["atta"]),
    ("ragi-flour", "Ragi (finger millet) flour", "Grains & flours", [], 80, "g", [328, 7.3, 72, 1.3, 11, 3.9, 344, 2.3, 0, 0, 0.02], FOOD_TABLE, "medium", ["atta"]),
    ("poha", "Poha (flattened rice)", "Grains & flours", [], 70, "g", [350, 6.6, 77, 1.2, 2.0, 4.5, 20, 1.0, 0, 0, 0.01], FOOD_TABLE, "low", []),
    ("oats", "Rolled oats", "Grains & flours", ["gluten"], 200, "g", [379, 13.0, 68, 6.5, 10, 4.3, 52, 3.6, 0, 0, 0.10], FOOD_TABLE, "medium", []),
    ("besan", "Besan (gram flour)", "Grains & flours", [], 110, "g", [387, 22.0, 58, 6.7, 11, 4.9, 45, 2.8, 0, 0, 0.10], FOOD_TABLE, "medium", []),
    # Vegetables & herbs
    ("spinach", "Spinach (palak)", "Vegetables & herbs", [], 60, "g", [23, 2.9, 3.6, 0.4, 2.2, 2.7, 99, 0.5, 0, 0, 0.14], FOOD_TABLE, "medium", []),
    ("onion", "Onion", "Vegetables & herbs", [], 40, "g", [40, 1.1, 9.3, 0.1, 1.7, 0.2, 23, 0.2, 0, 0, 0], FOOD_TABLE, "high", []),
    ("tomato", "Tomato", "Vegetables & herbs", [], 40, "g", [18, 0.9, 3.9, 0.2, 1.2, 0.3, 10, 0.2, 0, 0, 0], FOOD_TABLE, "high", []),
    ("potato", "Potato", "Vegetables & herbs", [], 35, "g", [77, 2.0, 17, 0.1, 2.2, 0.8, 12, 0.3, 0, 0, 0.01], FOOD_TABLE, "high", []),
    ("cauliflower", "Cauliflower", "Vegetables & herbs", [], 50, "g", [25, 1.9, 5.0, 0.3, 2.0, 0.4, 22, 0.3, 0, 0, 0.02], FOOD_TABLE, "high", []),
    ("peas", "Green peas (frozen)", "Vegetables & herbs", [], 120, "g", [81, 5.4, 14.5, 0.4, 5.7, 1.5, 25, 1.2, 0, 0, 0.02], FOOD_TABLE, "high", []),
    ("carrot", "Carrot", "Vegetables & herbs", [], 50, "g", [41, 0.9, 9.6, 0.2, 2.8, 0.3, 33, 0.2, 0, 0, 0], FOOD_TABLE, "high", []),
    ("capsicum", "Capsicum", "Vegetables & herbs", [], 80, "g", [20, 0.9, 4.6, 0.2, 1.7, 0.3, 10, 0.1, 0, 0, 0], FOOD_TABLE, "high", []),
    ("mushroom", "Button mushrooms", "Vegetables & herbs", [], 300, "g", [22, 3.1, 3.3, 0.3, 1.0, 0.5, 3, 0.5, 0, 0.2, 0], FOOD_TABLE, "medium", []),
    ("cucumber", "Cucumber", "Vegetables & herbs", [], 40, "g", [15, 0.7, 3.6, 0.1, 0.5, 0.3, 16, 0.2, 0, 0, 0], FOOD_TABLE, "high", []),
    ("ginger-garlic", "Ginger-garlic paste", "Vegetables & herbs", [], 200, "g", [80, 3.0, 15, 0.5, 2.0, 1.0, 50, 0.5, 0, 0, 0], GENERIC, "low", []),
    ("green-chilli", "Green chilli", "Vegetables & herbs", [], 80, "g", [40, 2.0, 9.0, 0.2, 1.5, 1.0, 18, 0.3, 0, 0, 0], FOOD_TABLE, "medium", []),
    ("coriander", "Coriander leaves", "Vegetables & herbs", [], 150, "g", [23, 2.1, 3.7, 0.5, 2.8, 1.8, 67, 0.5, 0, 0, 0], FOOD_TABLE, "medium", []),
    ("lemon", "Lemon juice", "Fruit", [], 100, "ml", [22, 0.4, 6.9, 0.2, 0.3, 0.1, 6, 0.1, 0, 0, 0], FOOD_TABLE, "high", []),
    ("banana", "Banana", "Fruit", [], 60, "g", [89, 1.1, 23, 0.3, 2.6, 0.3, 5, 0.2, 0, 0, 0.03], FOOD_TABLE, "high", []),
    # Dairy alternatives
    ("soy-milk", "Soy drink (fortified)", "Dairy alternatives", ["soy"], 180, "ml", [45, 3.3, 2.5, 2.0, 0.5, 0.5, 120, 0.3, 0.38, 1.1, 0.15], LABEL, "medium", ["oat-drink"]),
    ("oat-drink", "Oat drink (unlabelled)", "Dairy alternatives", ["gluten"], 220, "ml", [46, 1.0, 6.6, 1.5, 0.8, None, None, None, None, None, None], GENERIC, "low", ["soy-milk"]),
    ("soy-yogurt", "Soy curd (fortified)", "Dairy alternatives", ["soy"], 350, "g", [66, 3.5, 7.0, 2.5, 0.5, 0.6, 120, 0.3, 0.38, 0.75, 0.1], LABEL, "medium", ["cashew-curd"]),
    ("cashew-curd", "Homemade cashew curd", "Dairy alternatives", ["tree-nut"], 700, "g", [160, 5.0, 9.0, 12, None, None, None, None, None, None, None], GENERIC, "low", ["soy-yogurt"]),
    ("coconut-milk", "Coconut milk", "Dairy alternatives", [], 250, "ml", [197, 2.0, 2.8, 21, 0, 3.3, 18, 0.6, 0, 0, 0], FOOD_TABLE, "medium", []),
    # Nuts & seeds
    ("peanuts", "Peanuts", "Nuts & seeds", ["peanut"], 180, "g", [567, 25.8, 16, 49, 8.5, 4.6, 92, 3.3, 0, 0, 0], FOOD_TABLE, "high", ["roasted-chana"]),
    ("flaxseed", "Ground flaxseed", "Nuts & seeds", [], 300, "g", [534, 18.3, 29, 42, 27, 5.7, 255, 4.3, 0, 0, 22.8], FOOD_TABLE, "high", ["chia"]),
    ("chia", "Chia seeds", "Nuts & seeds", [], 800, "g", [486, 17.0, 42, 31, 34, 7.7, 631, 4.6, 0, 0, 17.8], FOOD_TABLE, "high", ["flaxseed"]),
    ("walnuts", "Walnuts", "Nuts & seeds", ["tree-nut"], 1200, "g", [654, 15.0, 14, 65, 6.7, 2.9, 98, 3.1, 0, 0, 9.1], FOOD_TABLE, "high", []),
    ("sesame", "Sesame seeds (til)", "Nuts & seeds", ["sesame"], 300, "g", [573, 17.7, 23, 50, 11.8, 14.6, 975, 7.8, 0, 0, 0.4], FOOD_TABLE, "medium", []),
    # Oils, spices & other
    ("mustard-oil", "Cold-pressed mustard oil", "Oils & spices", ["mustard"], 220, "ml", [884, 0, 0, 100, 0, 0, 0, 0, 0, 0, 5.9], FOOD_TABLE, "medium", ["groundnut-oil"]),
    ("groundnut-oil", "Groundnut oil", "Oils & spices", [], 200, "ml", [884, 0, 0, 100, 0, 0, 0, 0, 0, 0, 0], FOOD_TABLE, "high", ["mustard-oil"]),
    ("spices", "Whole & ground spices (mixed)", "Oils & spices", [], 600, "g", [330, 12.0, 50, 10, 30, 25, 300, 3.0, 0, 0, 0.1], GENERIC, "low", []),
    ("salt", "Iodised salt", "Oils & spices", [], 28, "g", [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], FOOD_TABLE, "high", []),
    ("jaggery", "Jaggery", "Other", [], 80, "g", [383, 0.4, 95, 0.1, 0, 2.6, 80, 0.2, 0, 0, 0], FOOD_TABLE, "medium", []),
]


def _build():
    out = {}
    for iid, name, cat, allergens, price, unit, values, source, conf, subs in _RAW:
        per100 = {k: v for k, v in zip(NUTRIENT_KEYS, values) if v is not None}
        missing = [k for k, v in zip(NUTRIENT_KEYS, values) if v is None]
        out[iid] = {
            "id": iid, "name": name, "category": cat, "allergens": allergens,
            "pricePerKg": price, "unit": unit, "per100": per100, "missing": missing,
            "source": source, "confidence": conf, "subs": subs,
        }
    return out


INGREDIENTS: dict[str, dict] = _build()
