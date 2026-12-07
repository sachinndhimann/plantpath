"""Sample product catalogue.

EVERY ENTRY IS ILLUSTRATIVE SAMPLE DATA with fictional brand names. Do not
publish real brands (e.g. Chanza, ProSkii) until their current, SKU-specific
label, ingredients, allergen/cross-contact statement and price have been
verified and `verifiedAt` recorded. User notes are kept separate from label
data, and sponsored placements are flagged.
"""

# per100 keys match ingredients.NUTRIENT_KEYS
PRODUCTS = [
    {
        "id": "sample-tofu-firm", "brand": "Kheti Kitchen (sample)", "name": "Firm tofu, calcium-set",
        "category": "Plant proteins", "packSize": 200, "packUnit": "g", "price": 95, "servingSize": 100,
        "per100": {"energy": 144, "protein": 15.8, "carbs": 3.5, "fat": 8.7, "fibre": 2.3, "calcium": 350, "iron": 2.7},
        "ingredients": "Water, soybeans (48%), calcium sulphate (firming agent).",
        "allergens": "Contains soy. Made in a facility that does not process dairy.",
        "veganLabelChecked": True, "verifiedAt": "2026-11-20", "retailer": "Sample retailer",
        "priceHistory": [{"date": "2026-09-01", "price": 90}, {"date": "2026-11-20", "price": 95}],
        "usedIn": "tofu", "hue": "#EFE6CF",
        "notes": [{"author": "Sample user", "text": "Holds shape well in palak tofu."}],
    },
    {
        "id": "sample-tempeh", "brand": "Ferment Co. (sample)", "name": "Classic soy tempeh",
        "category": "Plant proteins", "packSize": 200, "packUnit": "g", "price": 140, "servingSize": 100,
        "per100": {"energy": 192, "protein": 20, "carbs": 7.6, "fat": 10.8, "calcium": 111, "iron": 2.7},
        "ingredients": "Soybeans, water, vinegar, Rhizopus culture.",
        "allergens": "Contains soy.", "veganLabelChecked": True, "verifiedAt": "2026-11-12",
        "retailer": "Sample retailer", "priceHistory": [{"date": "2026-11-12", "price": 140}],
        "usedIn": "tempeh", "hue": "#D9C59A", "notes": [],
    },
    {
        "id": "sample-soya-chunks", "brand": "Daily Dal (sample)", "name": "Soya chunks",
        "category": "Plant proteins", "packSize": 1000, "packUnit": "g", "price": 200, "servingSize": 30,
        "per100": {"energy": 345, "protein": 52, "carbs": 33, "fat": 0.5, "fibre": 13, "calcium": 240, "iron": 10},
        "ingredients": "Defatted soy flour.", "allergens": "Contains soy. May contain gluten.",
        "veganLabelChecked": True, "verifiedAt": "2026-10-30", "retailer": "Sample retailer",
        "priceHistory": [{"date": "2026-06-01", "price": 185}, {"date": "2026-10-30", "price": 200}],
        "usedIn": "soya-chunks", "hue": "#D6B27A", "notes": [{"author": "Sample user", "text": "Best protein per rupee in my basket."}],
    },
    {
        "id": "sample-soy-drink", "brand": "Morning Fields (sample)", "name": "Soy drink, fortified, unsweetened",
        "category": "Dairy alternatives", "packSize": 1000, "packUnit": "ml", "price": 180, "servingSize": 200,
        "per100": {"energy": 45, "protein": 3.3, "carbs": 2.5, "fat": 2.0, "calcium": 120, "b12": 0.38, "vitd": 1.1},
        "ingredients": "Water, hulled soybeans (8%), calcium carbonate, sea salt, vitamins (B2, B12, D2).",
        "allergens": "Contains soy.", "veganLabelChecked": True, "verifiedAt": "2026-11-25",
        "retailer": "Sample retailer", "priceHistory": [{"date": "2026-11-25", "price": 180}],
        "usedIn": "soy-milk", "hue": "#F1EAD7", "sponsored": True, "notes": [],
    },
    {
        "id": "sample-soy-curd", "brand": "Morning Fields (sample)", "name": "Soy curd, plain",
        "category": "Dairy alternatives", "packSize": 400, "packUnit": "g", "price": 140, "servingSize": 100,
        "per100": {"energy": 66, "protein": 3.5, "carbs": 7, "fat": 2.5, "calcium": 120, "b12": 0.38, "vitd": 0.75},
        "ingredients": "Water, soybeans, calcium phosphate, live cultures, vitamins (B12, D2).",
        "allergens": "Contains soy.", "veganLabelChecked": True, "verifiedAt": "2026-11-25",
        "retailer": "Sample retailer", "priceHistory": [{"date": "2026-11-25", "price": 140}],
        "usedIn": "soy-yogurt", "hue": "#F5EEDF", "notes": [],
    },
    {
        "id": "sample-cashew-cheese", "brand": "Nut Dairy (sample)", "name": "Cashew cheese spread",
        "category": "Dairy alternatives", "packSize": 150, "packUnit": "g", "price": 299, "servingSize": 30,
        "per100": {"energy": 260, "protein": 7, "carbs": 12, "fat": 20},
        "ingredients": "Cashews, water, coconut oil, salt, cultures.",
        "allergens": "Contains tree nuts (cashew).", "veganLabelChecked": False, "verifiedAt": "2026-08-10",
        "retailer": "Sample retailer", "priceHistory": [{"date": "2026-08-10", "price": 299}],
        "hue": "#EFE0C2", "notes": [{"author": "Sample user", "text": "Tasty but low protein for the price."}],
    },
    {
        "id": "sample-keema", "brand": "Green Butcher (sample)", "name": "Plant-based keema",
        "category": "Meat alternatives", "packSize": 250, "packUnit": "g", "price": 249, "servingSize": 100,
        "per100": {"energy": 210, "protein": 18, "carbs": 9, "fat": 11, "fibre": 5, "iron": 3},
        "ingredients": "Rehydrated soy and pea protein, sunflower oil, spices, methylcellulose, salt.",
        "allergens": "Contains soy. May contain gluten.", "veganLabelChecked": True, "verifiedAt": "2026-10-05",
        "retailer": "Sample retailer", "priceHistory": [{"date": "2026-07-01", "price": 279}, {"date": "2026-10-05", "price": 249}],
        "hue": "#B8794D", "notes": [],
    },
    {
        "id": "sample-roasted-chana", "brand": "Daily Dal (sample)", "name": "Roasted chana, salted",
        "category": "Snacks", "packSize": 500, "packUnit": "g", "price": 80, "servingSize": 30,
        "per100": {"energy": 369, "protein": 22.5, "carbs": 58, "fat": 5.2, "fibre": 17, "iron": 5},
        "ingredients": "Bengal gram, salt.", "allergens": "Packed where peanuts are processed.",
        "veganLabelChecked": True, "verifiedAt": "2026-11-02", "retailer": "Sample retailer",
        "priceHistory": [{"date": "2026-11-02", "price": 80}], "usedIn": "roasted-chana", "hue": "#C9A061", "notes": [],
    },
    {
        "id": "sample-protein-bar", "brand": "Trail Snacks (sample)", "name": "Peanut protein bar",
        "category": "Snacks", "packSize": 60, "packUnit": "g", "price": 120, "servingSize": 60,
        "per100": {"energy": 420, "protein": 25, "carbs": 40, "fat": 17, "fibre": 8},
        "ingredients": "Peanuts, dates, pea protein isolate, rice crisps, cocoa.",
        "allergens": "Contains peanuts. May contain tree nuts and soy.", "veganLabelChecked": True,
        "verifiedAt": "2026-09-18", "retailer": "Sample retailer",
        "priceHistory": [{"date": "2026-09-18", "price": 120}], "hue": "#8B5A3C", "notes": [],
    },
    {
        "id": "sample-b12", "brand": "Wellday (sample)", "name": "Vitamin B12 (cyanocobalamin) tablets",
        "category": "Supplements", "packSize": 60, "packUnit": "tablets", "price": 350, "servingSize": 1,
        "per100": {},
        "ingredients": "Microcrystalline cellulose, cyanocobalamin, magnesium stearate (plant source stated).",
        "allergens": "None declared.", "veganLabelChecked": True, "verifiedAt": "2026-11-01",
        "retailer": "Sample retailer", "priceHistory": [{"date": "2026-11-01", "price": 350}], "hue": "#E8D7B0",
        "notes": [], "supplementNote": "Strength per tablet is on the label. Discuss the right amount with a clinician; PlantPath does not suggest doses.",
    },
    {
        "id": "sample-algae-omega", "brand": "Wellday (sample)", "name": "Algae-based omega-3 (DHA/EPA) softgels",
        "category": "Supplements", "packSize": 30, "packUnit": "tablets", "price": 899, "servingSize": 1,
        "per100": {},
        "ingredients": "Schizochytrium algal oil, carrageenan-based softgel shell, tapioca starch.",
        "allergens": "None declared.", "veganLabelChecked": False, "verifiedAt": "2026-07-14",
        "retailer": "Sample retailer", "priceHistory": [{"date": "2026-07-14", "price": 899}], "hue": "#D6C28C",
        "notes": [], "supplementNote": "Check the capsule shell and excipients on the current label before relying on a vegan claim.",
    },
]

PRODUCTS_BY_ID = {p["id"]: p for p in PRODUCTS}

# Brands named in the handoff that still need product-level verification.
PENDING_VERIFICATION = ["Chanza", "ProSkii"]
