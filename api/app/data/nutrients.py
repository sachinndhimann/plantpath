"""Nutrient metadata, reference values and education content.

Reference values: ICMR-NIN 2020 Nutrient Requirements for Indians (adult,
moderately active) where available; ALA uses the US NAM adequate intake
because ICMR-NIN gives no separate figure. Illustrative, configurable per user
and pending nutritionist review. Not a prescription.
"""

ICMR = "ICMR-NIN 2020 (adult reference, illustrative)"
NAM = "US NAM adequate intake (illustrative)"

NUTRIENTS = {
    "energy": {"label": "Energy", "unit": "kcal", "tracked": True},
    "protein": {"label": "Protein", "unit": "g", "tracked": True},
    "carbs": {"label": "Carbohydrate", "unit": "g", "tracked": True},
    "fat": {"label": "Fat", "unit": "g", "tracked": True},
    "fibre": {"label": "Fibre", "unit": "g", "tracked": True},
    "iron": {"label": "Iron", "unit": "mg", "tracked": True},
    "calcium": {"label": "Calcium", "unit": "mg", "tracked": True},
    "zinc": {"label": "Zinc", "unit": "mg", "tracked": True},
    "b12": {"label": "Vitamin B12", "unit": "µg", "tracked": True},
    "vitd": {"label": "Vitamin D", "unit": "µg", "tracked": True},
    "ala": {"label": "Omega-3 (ALA)", "unit": "g", "tracked": True},
}

# per reference group
REFERENCE = {
    "woman": {"iron": (29, ICMR), "calcium": (1000, ICMR), "zinc": (13.2, ICMR), "b12": (2.5, ICMR),
              "vitd": (15, ICMR), "ala": (1.1, NAM), "fibre": (30, ICMR)},
    "man": {"iron": (19, ICMR), "calcium": (1000, ICMR), "zinc": (17, ICMR), "b12": (2.5, ICMR),
            "vitd": (15, ICMR), "ala": (1.6, NAM), "fibre": (30, ICMR)},
}

REFERENCES = [
    {"title": "NHS: The vegan diet", "url": "https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegan-diet/"},
    {"title": "WHO Europe: Plant-based diets and their impact on health", "url": "https://iris.who.int/bitstream/handle/10665/349086/WHO-EURO-2021-4007-43766-61591-eng.pdf"},
    {"title": "Academy of Nutrition and Dietetics: Vegetarian dietary patterns for adults (2025)", "url": "https://www.andeal.org/files/files/Vegetarian/VegetarianPP_2025.pdf"},
    {"title": "Vegan nutrition: a preliminary guide for health professionals", "url": "https://pubmed.ncbi.nlm.nih.gov/35959711/"},
    {"title": "Nutrient intake and status in adults consuming plant-based diets", "url": "https://pubmed.ncbi.nlm.nih.gov/35010904/"},
    {"title": "Intake and adequacy of the vegan diet", "url": "https://pubmed.ncbi.nlm.nih.gov/33341313/"},
]

# Education cards for nutrients that may need attention in plant-based eating.
# "tracked" = estimated from logged food; otherwise education only for now.
EDUCATION = [
    {"code": "b12", "label": "Vitamin B12", "priority": True, "tracked": True,
     "why": "Plant foods are not a reliable source of B12 unless fortified. It is the highest-priority nutrient for anyone eating fully plant-based.",
     "foods": ["B12-fortified plant drinks and curds", "Fortified nutritional yeast", "Fortified cereals (check the label and serving)"],
     "app": "Set up a B12 source: log fortified foods or a supplement you already take (product, amount, schedule). Reminders are optional.",
     "caution": "Fortification or supplementation is generally needed on a vegan diet. PlantPath does not suggest doses; ask a clinician what suits you."},
    {"code": "vitd", "label": "Vitamin D", "tracked": True,
     "why": "Status depends on sunlight, season, skin and lifestyle, and few foods contain much of it.",
     "foods": ["Fortified plant drinks and curds", "UV-exposed mushrooms", "Sensible sun exposure (not a guaranteed dose)"],
     "app": "Shows fortified-food label values and an optional supplement log.",
     "caution": "This dashboard cannot tell whether you are deficient and never suggests a dose."},
    {"code": "iron", "label": "Iron", "tracked": True,
     "why": "Plant (non-haem) iron is absorbed less predictably. Needs differ by life stage and health.",
     "foods": ["Dal, rajma, chana, soya", "Tofu, sesame, greens", "Pair with lemon, amla or tomato", "Keep tea and coffee away from iron-rich meals"],
     "app": "Tracks estimated intake and shows pairing tips.",
     "caution": "Take iron supplements only with a clinician's guidance. PlantPath never recommends iron tablets."},
    {"code": "calcium", "label": "Calcium", "tracked": True,
     "why": "Intake can be low without dairy or fortified alternatives.",
     "foods": ["Calcium-set tofu", "Fortified soy drink and curd", "Ragi", "Sesame and til", "Some greens and pulses"],
     "app": "Tracks food and label-based calcium; check fortification on the label.",
     "caution": "A blood test does not show whether your dietary calcium is adequate."},
    {"code": "iodine", "label": "Iodine", "tracked": False,
     "why": "Iodine intake can be low without iodised salt; seaweed iodine varies hugely.",
     "foods": ["Iodised salt in moderation", "Avoid relying on kelp or seaweed as a dose"],
     "app": "Your profile records whether your household salt is iodised.",
     "caution": "Be careful with high-iodine seaweed, especially with thyroid conditions. Supplement decisions need a clinician or dietitian."},
    {"code": "ala", "label": "Omega-3 (ALA, EPA, DHA)", "tracked": True,
     "why": "Plant diets usually provide ALA but little ready-made EPA/DHA.",
     "foods": ["Ground flax and chia", "Walnuts", "Mustard oil", "Algae-based EPA/DHA products"],
     "app": "Tracks ALA foods with an optional algae supplement log.",
     "caution": "An algae supplement is an individual choice, not a universal prescription."},
    {"code": "zinc", "label": "Zinc", "tracked": True,
     "why": "Phytates in whole grains and pulses can reduce absorption.",
     "foods": ["Legumes, tofu, whole grains", "Nuts and seeds", "Soaking, sprouting and fermenting help"],
     "app": "Tracks estimated intake and food variety.",
     "caution": "No automatic high-dose zinc suggestions."},
    {"code": "protein", "label": "Protein", "tracked": True,
     "why": "Some people under-eat protein or calories, especially while transitioning.",
     "foods": ["Soya chunks, tofu, tempeh", "Dal, rajma, chana", "Peanuts, seeds", "Mix varied proteins across the day"],
     "app": "Goal-based estimates; meal swaps keep roughly similar protein.",
     "caution": "Low logged intake is an estimate, not a diagnosis."},
    {"code": "riboflavin", "label": "Riboflavin (B2)", "tracked": False,
     "why": "May be lower in some vegan patterns.",
     "foods": ["Fortified plant drinks", "Almonds, mushrooms", "Legumes, whole grains"],
     "app": "Education only in this version.", "caution": "Avoid alarmist claims; variety usually helps."},
    {"code": "selenium", "label": "Selenium", "tracked": False,
     "why": "Intake depends on soil and food variety.",
     "foods": ["Whole grains, legumes, nuts and seeds"],
     "app": "Education only in this version.",
     "caution": "Brazil-nut selenium varies widely and can be excessive. No dose advice."},
    {"code": "choline", "label": "Choline", "tracked": False,
     "why": "Intake can be lower in some vegetarian and vegan patterns.",
     "foods": ["Soy foods, beans, quinoa", "Cruciferous vegetables, wheat germ, nuts"],
     "app": "Education only in this version.", "caution": "Supplement only under qualified advice."},
    {"code": "vita", "label": "Vitamin A", "tracked": False,
     "why": "Plants provide carotenoids, and how much is converted to vitamin A varies.",
     "foods": ["Carrot, pumpkin, sweet potato", "Leafy greens, eaten with some fat"],
     "app": "Education only in this version.",
     "caution": "Carotenoid intake is not the same as a preformed retinol dose."},
]

SAFETY_NOTE = (
    "Pregnancy, breastfeeding, infancy and childhood, older age, eating disorders, malabsorption, "
    "chronic disease, medicines and known deficiencies need personalised professional advice. "
    "PlantPath does not provide vegan meal plans for infants or children."
)
