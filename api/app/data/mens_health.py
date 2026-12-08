"""Men's health on a plant-based diet: education content for the /mens-health screen.

Plain-language summary of the evidence, kept deliberately non-alarmist. A well-planned vegan
diet does not meaningfully lower testosterone; the real risks are eating too little overall,
very low fat, and gaps in zinc, vitamin D, B12 and protein. Educational only, pending
nutritionist review. Never a diagnosis, never a dose.
"""

SUMMARY = (
    "Studies comparing vegan and non-vegan men have found similar testosterone levels, and soy foods "
    "do not lower testosterone. What can matter is eating too little overall, very low fat, and gaps in "
    "a few nutrients. This page helps you check those, using what you log."
)

# Food sources are everyday Indian plant foods. "Not tracked" nutrients stay education only.
NUTRIENTS = [
    {"code": "energy", "label": "Enough calories", "tracked": True,
     "why": "Eating well below your needs for weeks, especially with heavy training, is one of the clearest "
            "ways to lower testosterone. Plant meals are filling and can be lower in calories than they look, "
            "so under-eating is common when people switch.",
     "foods": ["Peanuts, chana and makhana as snacks", "Banana or sattu shake after training",
               "An extra roti or a bigger bowl of rice with dal", "Nut butter on toast or in oats"],
     "tip": "If you're losing weight without trying, or always tired, add a snack before adding anything else."},
    {"code": "fat", "label": "Healthy fats", "tracked": True,
     "why": "Very low-fat eating has been linked to modestly lower testosterone in men. You don't need a "
            "high-fat diet: a normal amount, roughly a quarter to a third of your energy, is enough.",
     "foods": ["Mustard or groundnut oil in normal cooking", "Peanuts, almonds, walnuts (akhrot)",
               "Til (sesame), ground flax (alsi), pumpkin seeds", "Coconut in moderation"],
     "tip": "If most of your meals are boiled or oil-free, a spoon of seeds or nuts a day is an easy fix."},
    {"code": "zinc", "label": "Zinc", "tracked": True,
     "why": "The body needs zinc to make testosterone, and real zinc deficiency lowers it. Phytates in dal and "
            "whole grains reduce how much you absorb, so plant eaters need a bit more. Extra zinc does not "
            "raise testosterone if you already get enough.",
     "foods": ["Pumpkin seeds (kaddu ke beej), til, cashews", "Chana, rajma, tofu, tempeh",
               "Whole wheat atta, oats, bajra", "Soaked, sprouted or fermented foods: sprouts, idli, dosa, dhokla"],
     "tip": "Soaking dal and chana overnight and eating sprouts helps you absorb more zinc."},
    {"code": "vitd", "label": "Vitamin D", "tracked": True,
     "why": "Low vitamin D is common in India whatever you eat, and it is linked with lower testosterone in "
            "observational studies. Trials have not shown that vitamin D raises testosterone in men who "
            "aren't low, so a test is more useful than guessing.",
     "foods": ["Sensible sun on arms and legs (amount varies with skin, season and city)",
               "Vitamin D-fortified plant milks and curds (check the label)", "Mushrooms left in the sun"],
     "tip": "Food rarely covers vitamin D. A blood test tells you whether you need more."},
    {"code": "b12", "label": "Vitamin B12", "tracked": True,
     "why": "B12 isn't directly linked to testosterone, but low B12 causes tiredness, low mood and tingling "
            "that can feel like 'low testosterone'. Plant foods don't provide it unless fortified, so every "
            "vegan needs a reliable source.",
     "foods": ["B12-fortified plant milks and curds", "Fortified nutritional yeast",
               "A B12 supplement, as agreed with your doctor"],
     "tip": "Setting up a B12 source in PlantPath ticks this off your checklist."},
    {"code": "magnesium", "label": "Magnesium", "tracked": False,
     "why": "Magnesium is involved in energy, muscle and sleep. Some studies link higher intake with higher "
            "testosterone, but the evidence is weak. Plant diets are usually rich in it, so food is enough.",
     "foods": ["Palak and other leafy greens", "Bajra, ragi, jowar, brown rice", "Pumpkin seeds, almonds, peanuts",
               "Rajma, chana, soya"],
     "tip": "PlantPath doesn't track magnesium yet. Whole grains and seeds most days cover it for most people."},
    {"code": "protein", "label": "Protein", "tracked": True,
     "why": "Protein doesn't raise testosterone by itself, but enough protein with strength training keeps "
            "muscle, which matters for men's health as you age. Very high protein isn't needed.",
     "foods": ["Soya chunks, tofu, tempeh", "Dal, rajma, chana, sattu", "Peanuts and seeds",
               "A protein powder if it suits you (log it in Profile)"],
     "tip": "Spread protein over the day: some at each meal works better than one big serving."},
]

LIFESTYLE = [
    "Sleep 7 to 9 hours. Short sleep lowers testosterone within a week.",
    "Strength training two or three times a week helps muscle and hormones.",
    "A healthy waist size matters more than any single food. Extra belly fat is strongly linked to lower testosterone.",
    "Keep alcohol low. Heavy drinking lowers testosterone.",
    "Soy is fine. Tofu, soya chunks and soy milk do not lower testosterone in men.",
]

SYMPTOMS = ("Low sex drive, erection problems, tiredness that doesn't lift, losing muscle or strength, "
            "or low mood for weeks")

BLOOD_TESTS = [
    {"name": "Total testosterone",
     "note": "Taken early in the morning (usually before 10 am), as levels fall through the day. One low result "
             "is not a diagnosis; doctors usually repeat it."},
    {"name": "Vitamin B12", "note": "Your doctor may add other markers if the result is borderline."},
    {"name": "Vitamin D (25-OH)", "note": "The standard vitamin D test."},
    {"name": "Zinc", "note": "Serum zinc is an imperfect marker, so it's read alongside your diet."},
]

BLOOD_TEST_NOTE = (
    "Your doctor may also check things like LH, SHBG, thyroid or blood count. Please don't start testosterone, "
    "'T-booster' products or high-dose zinc on your own: they can cause harm and hide the real cause."
)

REFERENCES = [
    {"title": "Allen et al. 2000: Normal bioavailable androgens in vegan men (EPIC-Oxford)",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2374537/"},
    {"title": "Reed et al. 2021: Neither soy nor isoflavone intake affects male reproductive hormones (meta-analysis)",
     "url": "https://pubmed.ncbi.nlm.nih.gov/33383165/"},
    {"title": "Whittaker & Wu 2021: Low-fat diets and testosterone in men (meta-analysis)",
     "url": "https://arxiv.org/abs/2204.00007"},
    {"title": "Vitamin D supplementation and testosterone in men: meta-analysis of trials (2019)",
     "url": "https://pubmed.ncbi.nlm.nih.gov/31332821/"},
    {"title": "Endocrine Society 2018: Testosterone therapy in men with hypogonadism (guideline)",
     "url": "https://academic.oup.com/jcem/article/103/5/1715/4939465"},
]

# Share of logged energy from fat. The planner's fat estimate is ~25%; very-low-fat diets in the
# research were roughly under 20%.
FAT_SHARE_OK = 0.20
FAT_SHARE_LOW = 0.15
