"""Make-it-yourself guides for vegan staples that can be hard to find in some cities.

Written by PlantPath from standard home methods, with the sources below checked
on CHECKED_AT. Quantities are typical starting points, not exact: beans, water
and climate vary, so each guide says what to look for. No nutrition numbers are
shown for homemade versions (they vary too much to estimate honestly).
Content is pending review by the project nutritionist.
"""

CHECKED_AT = "2026-12-07"

SRC_FOK = {"title": "Forks Over Knives: how to make tofu and soy milk from scratch",
           "url": "https://www.forksoverknives.com/how-tos/how-to-make-tofu-and-soy-milk-from-scratch/"}
SRC_MILLIE = {"title": "Mad Millie: soy milk from raw soybeans (heat above 90 °C for 15 minutes)",
              "url": "https://nz.madmillie.com/pages/recipes?recipe=soy-milk-from-raw-soybeans"}
SRC_CHOO = {"title": "Choo Choo Ca Chew: nigari tofu from scratch", "url": "https://www.choochoocachew.com/nigari-tofu/"}
SRC_SMITH = {"title": "Pickles and Tea (Smithsonian): homemade tofu with no fancy equipment",
             "url": "https://apa.si.edu/picklesandtea/how-to-make-tofu/"}
SRC_ULTX = {"title": "Ultx soya curd culture: the seller's method", "url": "https://vegandukan.com/products/ultx-vegan-curd-culture-10-sachets-online"}
SRC_VEGANOSAURUS = {"title": "Veganosaurus: peanut (groundnut) milk curd tutorial",
                    "url": "https://blog.veganosaurus.com/2013/04/peanutgroundnut-mylk-curdsyogurt-howdo.html"}
SRC_VANITA = {"title": "Vanita's Corner: peanut curd", "url": "https://vanitascorner.com/peanut-curd/"}

GROUPS = ["Milks", "Curd", "Tofu and wheat protein"]

STAPLES = [
    {
        "id": "soy-milk", "title": "Soy milk", "group": "Milks", "category": "Plant milk", "hue": "#EFE6CF",
        "tagline": "Fresh, unsweetened, and the base for homemade curd and tofu.",
        "yields": "About 1 litre", "activeMin": 30, "waitNote": "Soak 8 to 12 hours", "difficulty": "Easy",
        "allergens": ["soy"],
        "ingredients": [
            {"name": "Dry soybeans", "amount": "1 cup (about 180 g)", "note": "Whole yellow soybeans; look for non-GMO"},
            {"name": "Water for soaking", "amount": "3 cups, more as the beans swell"},
            {"name": "Fresh water for blending", "amount": "About 4 cups (1 litre)", "note": "Use 3½ cups for richer milk"},
            {"name": "Pinch of salt, and a date or 1 tsp sugar", "amount": "Optional", "note": "Cardamom also works well"},
        ],
        "equipment": ["Blender", "Muslin cloth or nut-milk bag", "Large heavy pot"],
        "steps": [
            "Rinse the soybeans well and soak them for 8 to 12 hours. In warm weather, soak them in the fridge so they don't start to ferment.",
            "Drain and rinse. Blend the beans with the fresh water, in two batches if your jar is small, until completely smooth (1 to 2 minutes).",
            "Pour through muslin set over a bowl and squeeze out all the liquid. Keep the pulp (okara) to cook into parathas or cutlets.",
            "Heat the milk in a large, deep pot over medium heat, stirring all the time. It foams up and can boil over fast, so stay with it.",
            "Once it comes to a boil, lower the heat and simmer for 15 to 20 minutes, stirring often. Do not skip this step.",
            "Add salt and a date or sugar if you like. Cool, pour into a clean bottle and chill.",
        ],
        "safety": ["Never drink soy milk that has not been properly boiled. Raw soybeans contain compounds that upset the stomach; "
                   "heating the milk well above 90 °C for about 15 minutes deals with them.",
                   "Soy is a common allergen. Cook leftover okara before eating it."],
        "storage": "Keep in the fridge in a clean, closed bottle and finish within 3 to 4 days. Shake before pouring.",
        "troubleshooting": [
            {"problem": "It tastes beany", "fix": "Use fresher beans, simmer a little longer with the lid off, and add a date or a pinch of cardamom."},
            {"problem": "It's thin", "fix": "Use less water next time (3½ cups for 1 cup of beans)."},
            {"problem": "It smells sour", "fix": "Discard it. Soak in the fridge and chill the milk quickly next time."},
        ],
        "buy": [{"label": "Prefer to buy it?", "productIds": ["so-good-soy-unsweetened-1l", "urban-platter-soy-milk-powder-500g"]}],
        "related": ["soya-curd", "tofu"], "ingredientId": "soy-milk",
        "sources": [SRC_MILLIE, SRC_FOK],
    },
    {
        "id": "peanut-milk", "title": "Peanut milk", "group": "Milks", "category": "Plant milk", "hue": "#F1E4CC",
        "tagline": "Cheap, creamy and easy to find ingredients, and the base for peanut curd.",
        "yields": "About 1 litre", "activeMin": 20, "waitNote": "Soak 6 to 8 hours", "difficulty": "Easy",
        "allergens": ["peanut"],
        "ingredients": [
            {"name": "Raw peanuts", "amount": "1 cup (about 150 g)", "note": "Skins on is fine"},
            {"name": "Water", "amount": "About 3½ cups", "note": "Use 3 cups for a thicker milk or curd"},
            {"name": "Pinch of salt, and a date or 1 tsp sugar", "amount": "Optional"},
        ],
        "equipment": ["Blender", "Muslin cloth or nut-milk bag"],
        "steps": [
            "Rinse the peanuts, picking out any that look shrivelled or dark. Soak them in water for 6 to 8 hours (4 hours is the minimum).",
            "Drain, rinse, and blend with the water for 1 to 2 minutes until very smooth.",
            "Strain through muslin and squeeze well. Keep the pulp for chutneys or to stir into dough.",
            "If you'll drink it, sweeten to taste and chill. If you'll set it into curd, bring it to a boil for a few minutes first, then cool it.",
        ],
        "safety": ["Peanuts are a major allergen. Keep the jar and cloth separate from other people's food if someone is allergic.",
                   "Throw away any peanuts that smell musty, taste bitter or show mould."],
        "storage": "Fridge, in a clean closed bottle, for up to 3 days. It separates, so shake it before use.",
        "troubleshooting": [
            {"problem": "It tastes raw or grassy", "fix": "Soak a little longer, or simmer it for 5 minutes."},
            {"problem": "It's gritty", "fix": "Blend longer and strain through a finer cloth."},
        ],
        "buy": [], "related": ["peanut-curd"], "ingredientId": None,
        "sources": [SRC_VEGANOSAURUS],
    },
    {
        "id": "soya-curd", "title": "Soya curd", "group": "Curd", "category": "Curd", "hue": "#F2ECDD",
        "tagline": "Set curd from soy milk, with a vegan culture or a spoonful of your last batch.",
        "yields": "1 litre", "activeMin": 15, "waitNote": "Sets in 6 to 12 hours", "difficulty": "Easy",
        "allergens": ["soy"],
        "ingredients": [
            {"name": "Unsweetened soy milk", "amount": "1 litre", "note": "Homemade (boiled, see Soy milk) or a plain pack made from soybeans and water"},
            {"name": "Vegan curd culture", "amount": "1 sachet per litre", "note": "Or 2 to 3 tablespoons of your last good batch of soya curd"},
        ],
        "equipment": ["Clean steel or glass jar with a lid", "Thermometer (helpful)", "A warm spot, such as an oven with only the light on, an insulated box or a thermos-style pot"],
        "steps": [
            "Rinse the jar and lid with boiling water and let them drain. Anything unclean can spoil the batch.",
            "Warm the soy milk to lukewarm, 40 to 42 °C. A drop on your wrist should feel barely warm. Do not boil it at this stage; heat kills the culture.",
            "Stir in the culture for 30 to 40 seconds until it's fully mixed in.",
            "Pour into the jar, cover, and keep it undisturbed somewhere warm. It is usually set in 6 to 8 hours. In cold weather, give it up to 12 hours or more.",
            "When it's set and doesn't move when you tilt the jar, move it to the fridge. It firms up as it chills.",
        ],
        "safety": ["Eat it only if it smells pleasantly sour. Throw it out if you see pink, orange, grey or black patches, fuzz, or it smells bad.",
                   "If it hasn't set after about 12 hours in a warm spot, don't eat it. Start again with a fresh culture and a warmer place."],
        "storage": "Fridge, finished within 2 to 3 days. Save 2 to 3 tablespoons as the starter for your next batch within a day or two.",
        "tips": ["Soya curd can have a slight beany aftertaste. A pinch of salt, or a mustard, jeera and chilli tadka, covers it well in raita and kadhi.",
                 "In North Indian winters, the oven-light trick or a preheated insulated box makes the biggest difference."],
        "troubleshooting": [
            {"problem": "It didn't set", "fix": "The milk was too hot or too cold when the culture went in, or the spot was too cool. Use a thermometer and a warmer place."},
            {"problem": "It's thin or watery", "fix": "Chill it fully, then strain through muslin for a thicker, hung-curd texture."},
            {"problem": "It's too sour", "fix": "It fermented too long. Check at 6 hours next time."},
        ],
        "buy": [
            {"label": "Culture and kits that ship across India", "productIds": ["ultx-soya-curd-culture-10", "ultx-soya-curd-kit-2l"]},
            {"label": "Ready-made curd", "productIds": ["white-cub-soy-coconut-curd-2x450g", "one-good-peanut-curd-450g"]},
        ],
        "related": ["soy-milk", "peanut-curd"], "ingredientId": None,
        "sources": [SRC_ULTX],
    },
    {
        "id": "peanut-curd", "title": "Peanut curd", "group": "Curd", "category": "Curd", "hue": "#F3EBD9",
        "tagline": "A thick, mild set curd from peanut milk. Great in raita and curd rice.",
        "yields": "About 1 litre", "activeMin": 25, "waitNote": "Sets in 8 to 12 hours", "difficulty": "Medium",
        "allergens": ["peanut"],
        "ingredients": [
            {"name": "Raw peanuts", "amount": "1 cup (about 150 g)", "note": "Soaked 6 to 8 hours"},
            {"name": "Water", "amount": "About 3 cups", "note": "Thicker milk gives firmer curd"},
            {"name": "Starter", "amount": "2 tablespoons per litre", "note": "Your last batch of peanut or soya curd, or 1 sachet of vegan culture"},
        ],
        "equipment": ["Blender", "Muslin cloth", "Clean jar with a lid", "Somewhere warm"],
        "steps": [
            "Make thick peanut milk (see Peanut milk) using about 3 cups of water.",
            "Bring it to a boil for a few minutes, stirring, then let it cool to lukewarm, about 40 °C.",
            "Whisk in the starter until smooth. Some home cooks use a few green chilli stalks as a traditional starter, but a culture or a spoon of your last batch is more reliable.",
            "Pour into a clean jar, cover, and keep it warm and undisturbed for 8 to 12 hours. In hot weather, it can set sooner.",
            "Once it's set, chill it. It sets firmer in the fridge, and will be softer than dairy curd.",
        ],
        "safety": ["Peanuts are a major allergen.",
                   "Discard it if it smells bad or has coloured patches or fuzz. If it hasn't set after about 24 hours, don't eat it."],
        "storage": "Fridge, finished within 3 days. Keep 2 tablespoons as the starter for the next batch.",
        "troubleshooting": [
            {"problem": "It stays liquid", "fix": "It needed more warmth, more time, or a livelier starter. Try a culture sachet."},
            {"problem": "It's too loose", "fix": "Use less water for the milk, or strain the finished curd through muslin."},
        ],
        "buy": [{"label": "Prefer to buy it?", "productIds": ["white-cub-peanut-curd-2x450g", "one-good-peanut-curd-450g"]},
                {"label": "Culture and kits that ship across India", "productIds": ["ultx-soya-curd-culture-10"]}],
        "related": ["peanut-milk", "soya-curd"], "ingredientId": None,
        "sources": [SRC_VEGANOSAURUS, SRC_VANITA],
    },
    {
        "id": "tofu", "title": "Tofu", "group": "Tofu and wheat protein", "category": "Tofu", "hue": "#F0E8D4",
        "tagline": "Fresh tofu from soy milk, set with nigari or lemon juice.",
        "yields": "About 400 to 600 g", "activeMin": 45, "waitNote": "Plus the time to make soy milk", "difficulty": "Medium",
        "allergens": ["soy"],
        "ingredients": [
            {"name": "Fresh soy milk", "amount": "6 cups (about 1.4 litres)", "note": "Homemade and boiled (see Soy milk); a plain pack of soybeans and water may work, but many cartons contain additives that stop it setting"},
            {"name": "Coagulant", "amount": "2 tsp powdered nigari (magnesium chloride) in ¼ cup water", "note": "Or 2 tablespoons lemon juice or white vinegar. Lemon or vinegar gives a softer, slightly tangy tofu"},
        ],
        "equipment": ["Large pot", "Muslin cloth", "Colander or a tofu press", "A weight, such as a couple of cans or a plate with a jar"],
        "steps": [
            "Heat the soy milk to just under a boil, about 80 to 85 °C, stirring so it doesn't catch. Turn off the heat.",
            "Stir in the coagulant in three additions, with a slow stir after each. Use as little as you can; too much makes the tofu bitter.",
            "Cover and leave for 10 to 15 minutes. The milk breaks into soft curds, and the liquid (whey) turns a clear pale yellow. If it's still cloudy, add a little more coagulant.",
            "Line a colander or mould with muslin and ladle in the curds. Fold the cloth over the top.",
            "Weigh it down. Press 10 minutes for soft tofu, or about 30 minutes for firm tofu.",
            "Unwrap, rinse gently, and keep it in a container of cold water in the fridge.",
        ],
        "safety": ["Use soy milk that has been properly boiled (see Soy milk).",
                   "Change the water daily and use the tofu quickly. Throw it out if it smells sour, or feels slimy."],
        "storage": "Submerged in cold water in the fridge, changing the water daily, for 3 to 4 days.",
        "troubleshooting": [
            {"problem": "It won't set", "fix": "The soy milk was too thin or too cool, or it was a carton with additives. Use thicker homemade milk and heat it hotter."},
            {"problem": "It's crumbly", "fix": "Too much coagulant, or too much pressing. Use a little less, or press for less time."},
            {"problem": "It tastes bitter", "fix": "Too much coagulant. Use less next time and rinse the tofu well."},
        ],
        "buy": [{"label": "Prefer to buy it?", "productIds": ["urban-platter-firm-tofu-200g", "voila-silken-tofu-300g"]}],
        "related": ["soy-milk"], "ingredientId": "tofu",
        "sources": [SRC_FOK, SRC_CHOO, SRC_SMITH],
    },
    {
        "id": "seitan", "title": "Seitan (wheat protein)", "group": "Tofu and wheat protein", "category": "Seitan", "hue": "#E9DFC9",
        "tagline": "A chewy, high-protein meat substitute from atta, or the quick way from gluten flour.",
        "yields": "About 1 cup from atta, more from gluten flour", "activeMin": 40, "waitNote": "Plus 30 minutes' rest", "difficulty": "Medium",
        "allergens": ["gluten"],
        "ingredients": [
            {"name": "Atta (whole wheat flour)", "amount": "2 cups (about 250 g)", "note": "Or the quick version: 1 cup (about 120 g) vital wheat gluten with ¾ cup cool water"},
            {"name": "Water", "amount": "About 1 cup for the dough, then more for rinsing"},
            {"name": "For simmering", "amount": "1.5 litres water or stock, soy sauce, ginger, garlic, a bay leaf"},
        ],
        "equipment": ["Large bowl", "Sieve", "Pot for simmering"],
        "steps": [
            "Knead the atta with the water into a stiff dough. Cover it with water and rest for 30 minutes.",
            "Knead the dough under water in the bowl. The water turns milky as the starch washes out. Pour it off and repeat, 5 or 6 times, until the water runs almost clear and what's left is a stretchy, sticky mass.",
            "Shape it into a log or chunks. Quick version: mix gluten flour with cool water, knead for 2 minutes, rest 10 minutes, and shape.",
            "Simmer in the seasoned water or stock for 30 to 40 minutes. Keep it at a gentle simmer; a hard boil makes it spongy.",
            "Cool it in the broth, then slice or tear. Use it in curries, tikka, or stir-fries, or marinate and pan-fry.",
        ],
        "safety": ["Seitan is pure wheat gluten. It is not for anyone with coeliac disease or a wheat allergy."],
        "storage": "In its broth in the fridge for up to 4 days, or slice and freeze for a few weeks.",
        "tips": ["Atta gives a small amount of gluten. Vital wheat gluten gives more, faster, and is easier for beginners.",
                 "Seitan absorbs flavour from the broth, so season the simmering liquid well."],
        "troubleshooting": [
            {"problem": "It's spongy", "fix": "The broth boiled too hard. Simmer gently next time."},
            {"problem": "It's bland", "fix": "Season the broth, then marinate the slices before cooking."},
            {"problem": "It falls apart while rinsing", "fix": "Rest the dough for longer, and rinse gently in water rather than under a strong stream."},
        ],
        "buy": [{"label": "Prefer to buy it?", "productIds": ["urban-platter-vital-wheat-gluten-500g", "bundelihub-seitan-500g"]}],
        "related": [], "ingredientId": None,
        "sources": [],
    },
    {
        "id": "oat-milk", "title": "Oat milk", "group": "Milks", "category": "Plant milk", "hue": "#F1EAD7",
        "tagline": "Quick, mild and cheap, as long as you don't over-blend it.",
        "yields": "About 1 litre", "activeMin": 10, "waitNote": "No soaking needed", "difficulty": "Easy",
        "allergens": ["gluten"],
        "ingredients": [
            {"name": "Rolled oats", "amount": "1 cup (about 90 g)"},
            {"name": "Cold water", "amount": "4 cups (1 litre)"},
            {"name": "Pinch of salt, and a date or 1 tsp sugar", "amount": "Optional"},
        ],
        "equipment": ["Blender", "Muslin cloth or nut-milk bag"],
        "steps": [
            "Blend the oats, cold water and salt for only 20 to 30 seconds.",
            "Strain once through muslin, gently. Don't squeeze hard, and don't strain twice, or it turns slimy.",
            "Sweeten if you like, and chill.",
        ],
        "safety": ["Oats are often processed alongside wheat. If you avoid gluten, use oats labelled gluten-free."],
        "storage": "Fridge for 3 to 4 days. It settles, so shake it before use.",
        "troubleshooting": [
            {"problem": "It's slimy", "fix": "Blend for a shorter time and use cold water."},
            {"problem": "It's thin", "fix": "Use less water, or add a spoon of soaked cashews."},
        ],
        "buy": [{"label": "Prefer to buy it?", "productIds": ["alt-co-oat-milk-2x1l"]}],
        "related": [], "ingredientId": None,
        "sources": [],
    },
]

STAPLES_BY_ID = {s["id"]: s for s in STAPLES}
