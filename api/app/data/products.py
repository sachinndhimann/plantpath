"""Vegan product catalogue: real products sold in India.

Every entry was read from the seller's own listing on CHECKED_AT. Rules:

* ``per100`` holds ONLY numbers the seller states (per 100 g/ml, or a
  per-serving figure scaled to 100). Anything not stated stays out, and the app
  shows "not on the listing" instead of an estimate.
* ``claims`` are the seller's own words, shown as the seller's claims.
* ``veganLabelChecked`` means the listing itself says vegan / plant-based /
  dairy-free for this SKU. It is not a lab check; users are told to read the pack.
* Prices are what the linked listing showed on CHECKED_AT (``mrp`` when the
  listing showed a higher list price). They change often.
* Images are the seller's own product photos, hotlinked from the listing.
  Replace with licensed copies before any marketing use.
* ``where`` lists only channels where we saw the product listed.
* ``delivery`` describes the primary listing only. ``pan-india`` and ``cities`` are set
  only where the seller's own page says so (``source``); the default is ``check``
  (delivery depends on your pincode). See app/availability.py.
* Nothing here is sponsored. Affiliate tracking is added at runtime only when
  configured (see app/affiliate.py), and every such link is labelled.
"""

CHECKED_AT = "2026-12-07"

AMAZON = "Amazon.in"


def _amz(asin: str) -> str:
    return f"https://www.amazon.in/dp/{asin}"


def _img(code: str) -> str:
    return f"https://m.media-amazon.com/images/I/{code}._AC_UL320_.jpg"


CATEGORIES = ["Plant milk", "Curd", "Kits & cultures", "Cheese", "Tofu", "Tempeh", "Seitan", "Mock meat", "Protein foods", "Supplements"]

PRODUCTS = [
    # ---------------------------------------------------------------- plant milk
    {
        "id": "so-good-soy-unsweetened-1l", "brand": "So Good", "name": "Soy beverage, unsweetened",
        "category": "Plant milk", "packSize": 1000, "packUnit": "ml", "price": 138, "mrp": 145, "servingSize": None,
        "per100": {}, "claims": ["Made from non-GMO whole soybeans", "No added sugar, no preservatives, no added colours",
                                 "Lactose-free and gluten-free", "Stores at room temperature for 9 months (unopened)"],
        "ingredients": "Not listed on the seller page. Check the pack.", "allergens": "Soy (soy-based drink).",
        "veganLabelChecked": True, "storage": "Shelf-stable", "usedIn": "soy-milk",
        "retailer": AMAZON, "url": _amz("B07587WH2Z"), "imageUrl": _img("61kRTIuwBtL"),
        "where": [{"name": AMAZON, "url": _amz("B07587WH2Z")}, {"name": "Blinkit"}, {"name": "Zepto"}],
        "hue": "#EEF1F6",
    },
    {
        "id": "so-good-almond-unsweetened-1l", "brand": "So Good", "name": "Almond beverage, unsweetened",
        "category": "Plant milk", "packSize": 1000, "packUnit": "ml", "price": 248, "mrp": 275, "servingSize": None,
        "per100": {}, "claims": ["No added sugar", "Lactose-free and gluten-free", "No preservatives"],
        "ingredients": "Not listed on the seller page. Check the pack.", "allergens": "Tree nuts (almond).",
        "veganLabelChecked": True, "storage": "Shelf-stable",
        "retailer": AMAZON, "url": _amz("B01CSLM7MC"), "imageUrl": _img("61WiT++oBTL"),
        "where": [{"name": AMAZON, "url": _amz("B01CSLM7MC")}, {"name": "Blinkit"}, {"name": "Zepto"}],
        "hue": "#F3ECE2",
    },
    {
        "id": "alt-co-oat-milk-2x1l", "brand": "Alt Co", "name": "Oat milk (pack of 2 × 1 L)",
        "category": "Plant milk", "packSize": 2000, "packUnit": "ml", "price": 449, "mrp": 598, "servingSize": None,
        "per100": {}, "claims": ["Per 100 ml, the seller lists 25% of the daily B12 and 20% of the daily calcium requirement",
                                 "Also fortified with vitamin D, B1 and B2 (seller)", "Soya-free, lactose-free, no added sugar"],
        "ingredients": "Oats (full list on the pack).", "allergens": "Oats (may contain gluten unless stated). Soya-free per seller.",
        "veganLabelChecked": True, "storage": "Shelf-stable", "usedIn": "oat-drink",
        "retailer": AMAZON, "url": _amz("B0BNHKF9P7"), "imageUrl": _img("51cI8xO4itL"),
        "where": [{"name": AMAZON, "url": _amz("B0BNHKF9P7")}, {"name": "Alt Co website", "url": "https://alt.company"}],
        "hue": "#F1EAD7",
    },
    {
        "id": "urban-platter-soy-milk-powder-500g", "brand": "Urban Platter", "name": "Soya milk powder, unsweetened",
        "category": "Plant milk", "packSize": 500, "packUnit": "g", "price": 400, "mrp": 450, "servingSize": None,
        "per100": {"protein": 49}, "claims": ["49% protein (seller)", "Unsweetened soy-based dairy alternative"],
        "ingredients": "Soya (full list on the pack).", "allergens": "Soy.",
        "veganLabelChecked": True, "storage": "Shelf-stable",
        "retailer": AMAZON, "url": _amz("B06VSSX5P6"), "imageUrl": _img("71kIePs+zfL"),
        "where": [{"name": AMAZON, "url": _amz("B06VSSX5P6")}, {"name": "Urban Platter website", "url": "https://urbanplatter.com"}],
        "hue": "#EFE6CF",
    },
    # ---------------------------------------------------------------- curd
    {
        "id": "one-good-peanut-curd-450g", "brand": "One Good (formerly Goodmylk)", "name": "Peanut curd",
        "category": "Curd", "packSize": 450, "packUnit": "g", "price": 135, "mrp": None, "servingSize": None,
        "per100": {}, "claims": ["Lactose-free, no added preservatives", "Keep refrigerated; eat within 7 days of opening"],
        "ingredients": "Peanuts, water, live and active cultures.", "allergens": "Peanuts.",
        "veganLabelChecked": True, "storage": "Chilled",
        "retailer": "Nature's Soul Shop", "url": "https://naturessoulshop.com/products/curd-peanut-curd-plant-based-vegan-no-added-preservatives-lactose-free-one-good-veganarke-500gm",
        "imageUrl": "https://cdn.shopify.com/s/files/1/0661/3830/8774/files/Peanut_Curd_Listing_Images_Peanut_Curd_-_450g_-_FOP_1400x1400_d244c03e-5848-4bbe-899e-7df77b6c6334.jpg?v=1771823881",
        "where": [{"name": "Nature's Soul Shop", "url": "https://naturessoulshop.com/products/curd-peanut-curd-plant-based-vegan-no-added-preservatives-lactose-free-one-good-veganarke-500gm"},
                  {"name": "BigBasket", "url": "https://www.bigbasket.com/pd/40173122/goodmylk-peanut-curd-1-kg-tub/"}, {"name": "Blinkit"}],
        "hue": "#F5EEDF",
    },
    {
        "id": "white-cub-soy-coconut-curd-2x450g", "brand": "White Cub", "name": "Soy-coconut curd (pack of 2 × 450 g)",
        "category": "Curd", "packSize": 900, "packUnit": "g", "price": 240, "mrp": None, "servingSize": None,
        "per100": {}, "claims": ["Seller says it has all nine essential amino acids (\"complete protein\") and probiotics, with no cholesterol",
                                 "Preservative-free, lactose-free, gluten-free (seller)",
                                 "Same-day delivery for orders placed before 4 PM, in the cities the seller lists"],
        "ingredients": "Soybeans, coconut, water, live culture.", "allergens": "Soy; coconut.",
        "veganLabelChecked": True, "storage": "Chilled",
        "retailer": "White Cub website", "url": "https://whitecub.in/products/soy-coconut-curd",
        "imageUrl": "https://whitecub.in/cdn/shop/files/SoyCoconutCurd_Front.png?v=1782302259&width=900",
        "where": [{"name": "White Cub website", "url": "https://whitecub.in/products/soy-coconut-curd"}],
        "delivery": {"scope": "cities", "cities": ["Delhi NCR", "Mumbai", "Bengaluru"], "source": "https://whitecub.in/collections/vegan-curd-1-old",
                     "note": "White Cub lists curds for Delhi NCR, Mumbai, Bangalore and Pune, and none for Hyderabad. On 7 Dec the Pune listing was marked out of stock."},
        "hue": "#F2ECDD",
    },
    {
        "id": "white-cub-peanut-curd-2x450g", "brand": "White Cub", "name": "Peanut curd (pack of 2 × 450 g)",
        "category": "Curd", "packSize": 900, "packUnit": "g", "price": 270, "mrp": None, "servingSize": None,
        "per100": {}, "claims": ["Seller says it is protein-rich with probiotics, and has more protein than usual dairy curd",
                                 "Preservative-free, lactose-free, gluten-free (seller)",
                                 "Same-day delivery for orders placed before 4 PM, in the cities the seller lists"],
        "ingredients": "Peanut, brown rice, water, live culture.", "allergens": "Peanuts.",
        "veganLabelChecked": True, "storage": "Chilled",
        "retailer": "White Cub website", "url": "https://whitecub.in/products/peanut-curd",
        "imageUrl": "https://whitecub.in/cdn/shop/files/PeanutCurd_Front.png?v=1782302394&width=900",
        "where": [{"name": "White Cub website", "url": "https://whitecub.in/products/peanut-curd"}],
        "delivery": {"scope": "cities", "cities": ["Delhi NCR", "Mumbai", "Bengaluru"], "source": "https://whitecub.in/collections/vegan-curd-1-old",
                     "note": "White Cub lists curds for Delhi NCR, Mumbai, Bangalore and Pune, and none for Hyderabad. On 7 Dec the Pune listing was marked out of stock."},
        "hue": "#F3EBD9",
    },
    # ---------------------------------------------------------------- kits & cultures (make curd at home)
    {
        "id": "ultx-soya-curd-kit-2l", "brand": "Ultx", "name": "Plant-based soya curd kit (makes 2 L)",
        "category": "Kits & cultures", "packSize": None, "packUnit": "g", "price": 325, "mrp": 375, "servingSize": None,
        "per100": {}, "claims": ["Curd premix and curd culture in one box; you add only water (seller)",
                                 "Seller says the premix is calcium-rich and protein-dense",
                                 "6 months shelf life from the manufacturing date (seller)", "A 4 L size is also listed at ₹620"],
        "ingredients": "Soya milk powder, sugar, curd culture (in a separate pack).", "allergens": "Soy.",
        "veganLabelChecked": True, "storage": "Shelf-stable",
        "retailer": "Vegan Dukan", "url": "https://vegandukan.com/products/ultx-vegan-curd-kit",
        "imageUrl": "https://vegandukan.com/cdn/shop/files/soyacurdkitfrontimage.jpg?v=1767012064&width=533",
        "where": [{"name": "Vegan Dukan", "url": "https://vegandukan.com/products/ultx-vegan-curd-kit"}],
        "delivery": {"scope": "pan-india", "source": "https://vegandukan.com/collections/vegan-curd-online",
                     "note": "Vegan Dukan marks this \"Pan India\" and says delivery takes 2 to 5 days."},
        "hue": "#F3EDE0",
    },
    {
        "id": "ultx-soya-curd-culture-10", "brand": "Ultx", "name": "Soya curd culture, 10 sachets",
        "category": "Kits & cultures", "packSize": None, "packUnit": "g", "price": 299, "mrp": 349, "servingSize": None,
        "per100": {}, "claims": ["Seller's method: warm a 1 L pack of soya milk to 40 to 42 °C (do not boil), stir in one sachet, keep it warm for 6 to 8 hours, then chill and finish within 2 to 3 days",
                                 "Storage per seller: deep freezer for 18 months, or 1 month at 20 to 25 °C (the seller advises against leaving it out in hot weather)"],
        "ingredients": "Lactic acid bacteria (LAB).", "allergens": "None listed for the culture. The soya milk you add contains soy.",
        "veganLabelChecked": True, "storage": "Frozen",
        "retailer": "Vegan Dukan", "url": "https://vegandukan.com/products/ultx-vegan-curd-culture-10-sachets-online",
        "imageUrl": "https://vegandukan.com/cdn/shop/files/curdculturefrontimage.jpg?v=1767012013&width=533",
        "where": [{"name": "Vegan Dukan", "url": "https://vegandukan.com/products/ultx-vegan-curd-culture-10-sachets-online"}],
        "delivery": {"scope": "pan-india", "source": "https://vegandukan.com/collections/vegan-curd-online",
                     "note": "Vegan Dukan marks this \"Pan India\" and says delivery takes 2 to 5 days. Keep the sachets in the freezer once they arrive."},
        "hue": "#EFEFE4",
    },
    # ---------------------------------------------------------------- cheese
    {
        "id": "plan-b-mozzarella-250g", "brand": "Plan B", "name": "Plant-based mozzarella block",
        "category": "Cheese", "packSize": 250, "packUnit": "g", "price": 359, "mrp": 449, "servingSize": None,
        "per100": {}, "claims": ["Made from cashews; dairy-free and egg-free", "Lactose-free, soy-free", "Melts for pizza and sandwiches", "No preservatives"],
        "ingredients": "Cashews and other ingredients (full list on the pack).", "allergens": "Tree nuts (cashew).",
        "veganLabelChecked": True, "storage": "Chilled",
        "retailer": AMAZON, "url": _amz("B0FJFXSJJC"), "imageUrl": _img("71HirdE7kEL"),
        "where": [{"name": AMAZON, "url": _amz("B0FJFXSJJC")}],
        "hue": "#F6F0E0",
    },
    {
        "id": "plan-b-cheddar-250g", "brand": "Plan B", "name": "Plant-based cheddar block",
        "category": "Cheese", "packSize": 250, "packUnit": "g", "price": 359, "mrp": 449, "servingSize": None,
        "per100": {}, "claims": ["Plant-based cheddar-style block"],
        "ingredients": "Not listed on the seller page. Check the pack.", "allergens": "Not stated on the listing. The brand's blocks are cashew-based; check for tree nuts.",
        "veganLabelChecked": True, "storage": "Chilled",
        "retailer": AMAZON, "url": _amz("B0FJ74YZQ2"), "imageUrl": _img("71F4W3oWG7L"),
        "where": [{"name": AMAZON, "url": _amz("B0FJ74YZQ2")}],
        "hue": "#F4E3B8",
    },
    # ---------------------------------------------------------------- tofu
    {
        "id": "urban-platter-firm-tofu-200g", "brand": "Urban Platter", "name": "Firm tofu",
        "category": "Tofu", "packSize": 200, "packUnit": "g", "price": 190, "mrp": 200, "servingSize": None,
        "per100": {}, "claims": ["Shelf-stable, no refrigeration needed before opening", "Made with non-GMO soybeans", "Preservative-free paneer alternative"],
        "ingredients": "Soybeans (full list on the pack).", "allergens": "Soy.",
        "veganLabelChecked": True, "storage": "Shelf-stable", "usedIn": "tofu",
        "retailer": AMAZON, "url": _amz("B0BV6MDG1Z"), "imageUrl": _img("71PPAiiOuEL"),
        "where": [{"name": AMAZON, "url": _amz("B0BV6MDG1Z")}, {"name": "Urban Platter website", "url": "https://urbanplatter.com"}],
        "hue": "#EFE6CF",
    },
    {
        "id": "voila-silken-tofu-300g", "brand": "Voila", "name": "Silken tofu, Japanese style",
        "category": "Tofu", "packSize": 300, "packUnit": "g", "price": 270, "mrp": 299, "servingSize": None,
        "per100": {}, "claims": ["Shelf-stable, ready to eat", "Soft, smooth texture for desserts, dips and soups"],
        "ingredients": "Soybeans (full list on the pack).", "allergens": "Soy.",
        "veganLabelChecked": True, "storage": "Shelf-stable", "usedIn": "tofu",
        "retailer": AMAZON, "url": _amz("B0BP27KP3R"), "imageUrl": _img("71mUaBzkSML"),
        "where": [{"name": AMAZON, "url": _amz("B0BP27KP3R")}],
        "hue": "#F4F1E8",
    },
    # ---------------------------------------------------------------- tempeh
    {
        "id": "hello-tempayy-natural-cubes", "brand": "Hello Tempayy", "name": "Natural tempeh cubes",
        "category": "Tempeh", "packSize": None, "packUnit": "g", "price": 145, "mrp": None, "servingSize": None,
        "per100": {}, "claims": ["Made in India from fermented soybeans", "Packed with protein and fibre, low in carbs, rich in iron (seller)",
                                 "Takes on any marinade; pan-fry, grill or add to curries"],
        "ingredients": "Soybeans, culture (full list on the pack).", "allergens": "Soy.",
        "veganLabelChecked": True, "storage": "Frozen or chilled; see pack", "usedIn": "tempeh",
        "retailer": "Hello Tempayy", "url": "https://hellotempayy.com/products/natural-tempeh-cubes",
        "imageUrl": "https://cdn.shopify.com/s/files/1/0516/4941/3313/files/Copy_of_Artboard_1_7e646cb2-9be1-4c93-87a6-bcd92fd8e6d8.png?v=1756102846",
        "where": [{"name": "Hello Tempayy website", "url": "https://hellotempayy.com/products/natural-tempeh-cubes"}],
        "hue": "#D9C59A",
    },
    {
        "id": "hello-tempayy-tawa-masala-crumbles", "brand": "Hello Tempayy", "name": "Tawa masala tempeh crumbles",
        "category": "Tempeh", "packSize": None, "packUnit": "g", "price": 160, "mrp": None, "servingSize": None,
        "per100": {}, "claims": ["40 g protein per pack (seller)", "Low fat and carbs, high fibre", "Just heat and add to rice, chaat or wraps"],
        "ingredients": "Tempeh (soybeans) with tawa masala (full list on the pack).", "allergens": "Soy.",
        "veganLabelChecked": True, "storage": "See pack", "usedIn": "tempeh",
        "retailer": "Hello Tempayy", "url": "https://hellotempayy.com/products/tawa-masala-crumbles",
        "imageUrl": "https://cdn.shopify.com/s/files/1/0516/4941/3313/files/tawafront.png?v=1768993737",
        "where": [{"name": "Hello Tempayy website", "url": "https://hellotempayy.com/products/tawa-masala-crumbles"}],
        "hue": "#C9A061",
    },
    # ---------------------------------------------------------------- seitan
    {
        "id": "bundelihub-seitan-500g", "brand": "BundeliHub", "name": "Ready-to-eat seitan (wheat protein)",
        "category": "Seitan", "packSize": 500, "packUnit": "g", "price": 499, "mrp": 529, "servingSize": None,
        "per100": {}, "claims": ["Fully cooked, ready to eat from the pack", "Made from wheat gluten; soy-free (seller tags)"],
        "ingredients": "Wheat gluten (full list on the pack).", "allergens": "Wheat (gluten).",
        "veganLabelChecked": True, "storage": "See pack",
        "retailer": "BundeliHub", "url": "https://www.bundelihub.in/products/seitan-protein-wheat-gluten",
        "imageUrl": "https://cdn.shopify.com/s/files/1/0752/9637/5009/files/bundelihub-seitan-wheat-protein-high-protein-plant-based-meat-alternative-vegan-7695858.png?v=1784967489",
        "where": [{"name": "BundeliHub website", "url": "https://www.bundelihub.in/products/seitan-protein-wheat-gluten"}],
        "hue": "#B8865A",
    },
    {
        "id": "urban-platter-vital-wheat-gluten-500g", "brand": "Urban Platter", "name": "Vital wheat gluten (to make seitan)",
        "category": "Seitan", "packSize": 500, "packUnit": "g", "price": 360, "mrp": 400, "servingSize": None,
        "per100": {"protein": 75}, "claims": ["75% to 80% protein (seller); the lower figure is used here", "Key ingredient for homemade seitan"],
        "ingredients": "Wheat gluten.", "allergens": "Wheat (gluten).",
        "veganLabelChecked": True, "storage": "Shelf-stable",
        "retailer": AMAZON, "url": _amz("B0722XPDSK"), "imageUrl": _img("81Kyill1p3L"),
        "where": [{"name": AMAZON, "url": _amz("B0722XPDSK")}, {"name": "Urban Platter website", "url": "https://urbanplatter.com"}],
        "hue": "#E9D9B0",
    },
    # ---------------------------------------------------------------- mock meat
    {
        "id": "blue-tribe-tandoori-chaap-250g", "brand": "Blue Tribe", "name": "Ready-to-eat tandoori soya chaap",
        "category": "Mock meat", "packSize": 250, "packUnit": "g", "price": 150, "mrp": None, "servingSize": 125,
        "per100": {"energy": 182, "protein": 12, "carbs": 9.1, "fat": 10.8, "fibre": 4.5},
        "claims": ["No maida, no palm oil, no preservatives (seller)", "Seller's panel says values are approximate"],
        "ingredients": "Soya-based chaap with tandoori marinade (full list on the pack).", "allergens": "Soy. Check the pack for wheat.",
        "veganLabelChecked": True, "storage": "Frozen; see pack",
        "retailer": "Blue Tribe", "url": "https://bluetribefoods.com/products/ready-to-eat-tandoori-soya-chaap-250g",
        "imageUrl": "https://cdn.shopify.com/s/files/1/0462/3974/4160/files/1200x1200_SOYA_CHAAP_TANDOORI_F_RVSD.jpg?v=1740205617",
        "where": [{"name": "Blue Tribe website", "url": "https://bluetribefoods.com/products/ready-to-eat-tandoori-soya-chaap-250g"}],
        "hue": "#B8794D",
    },
    {
        "id": "blue-tribe-kebab-250g", "brand": "Blue Tribe", "name": "Plant-based kebab",
        "category": "Mock meat", "packSize": 250, "packUnit": "g", "price": 215, "mrp": None, "servingSize": 50,
        "per100": {"energy": 161, "protein": 15},
        "claims": ["Seller's panel says values are approximate", "Pan-sear, bake or air-fry"],
        "ingredients": "Plant protein with spices (full list on the pack).", "allergens": "Not stated on the listing. Check the pack.",
        "veganLabelChecked": True, "storage": "Frozen; see pack",
        "retailer": "Blue Tribe", "url": "https://bluetribefoods.com/products/plant-based-chicken-seekh-kebab",
        "imageUrl": "https://cdn.shopify.com/s/files/1/0462/3974/4160/files/1200x1200_KEBAB_F_RVSD.jpg?v=1740205678",
        "where": [{"name": "Blue Tribe website", "url": "https://bluetribefoods.com/products/plant-based-chicken-seekh-kebab"}],
        "hue": "#A86A3D",
    },
    {
        "id": "gooddot-unmutton-keema-kit", "brand": "GoodDot", "name": "UnMutton keema kit",
        "category": "Mock meat", "packSize": None, "packUnit": "g", "price": 293, "mrp": None, "servingSize": None,
        "per100": {}, "claims": ["22 g protein per 100 g (seller)", "Comes with a masala sachet; cooks in about 25 minutes", "Shelf-stable for 12 months"],
        "ingredients": "Plant-based mince with masala sachet (full list on the pack).", "allergens": "Not stated on the listing. GoodDot products are soy-based; check the pack.",
        "veganLabelChecked": True, "storage": "Shelf-stable",
        "retailer": "GoodDot", "url": "https://gooddot.in/products/unmutton-keema",
        "imageUrl": "https://cdn.shopify.com/s/files/1/0614/3282/4035/files/Untitled_design_5.png?v=1776509517",
        "where": [{"name": "GoodDot website", "url": "https://gooddot.in/products/unmutton-keema"}],
        "hue": "#9C6B48",
    },
    {
        "id": "gooddot-proteiz-175g", "brand": "GoodDot", "name": "Proteiz protein chunks",
        "category": "Mock meat", "packSize": 175, "packUnit": "g", "price": 89, "mrp": None, "servingSize": None,
        "per100": {}, "claims": ["20 g+ protein per 100 g serving (seller)", "Chicken-like texture; soak 5 to 7 minutes", "Shelf-stable for 12 months"],
        "ingredients": "Plant protein chunks (full list on the pack).", "allergens": "Not stated on the listing. Check the pack for soy and wheat.",
        "veganLabelChecked": True, "storage": "Shelf-stable",
        "retailer": "GoodDot", "url": "https://gooddot.in/products/proteiz",
        "imageUrl": "https://cdn.shopify.com/s/files/1/0614/3282/4035/files/Untitled_design_7.png?v=1776509915",
        "where": [{"name": "GoodDot website", "url": "https://gooddot.in/products/proteiz"}, {"name": AMAZON, "url": _amz("B07GGL9DTB")}],
        "hue": "#C79A62",
    },
    # ---------------------------------------------------------------- protein foods
    {
        "id": "chanza-protein-chunks-200g", "brand": "Chanza (The Clean Source)", "name": "Plant protein chunks",
        "category": "Protein foods", "packSize": 200, "packUnit": "g", "price": 449, "mrp": None, "servingSize": 50,
        "per100": {"protein": 66}, "claims": ["33 g protein per 50 g serving (seller)", "No added sugar, preservatives, maida, onion or garlic",
                                              "Boil 5 to 10 minutes, then cook like paneer or tofu", "Showed as sold out on the brand site on 7 Dec 2026"],
        "ingredients": "Pea, chickpea, mung, soya, quinoa, coconut oil, whole wheat flour.", "allergens": "Contains soy and wheat (gluten).",
        "veganLabelChecked": True, "storage": "Shelf-stable",
        "retailer": "The Clean Source", "url": "https://thecleansource.in/products/chanza-plant-protein-chunks-1kg-32g-protein-serving-vegan-clean-label",
        "imageUrl": "https://cdn.shopify.com/s/files/1/0776/7012/1707/files/Rectangle145.png?v=1793182503",
        "where": [{"name": "The Clean Source", "url": "https://thecleansource.in/products/chanza-plant-protein-chunks-1kg-32g-protein-serving-vegan-clean-label"},
                  {"name": AMAZON, "url": _amz("B0HKD31FHW")}],
        "hue": "#D6B27A",
    },
    {
        "id": "proskii-double-chocolate", "brand": "Proskii", "name": "Double Chocolate high-protein cereal (2 × 200 g)",
        "category": "Protein foods", "packSize": 400, "packUnit": "g", "price": 899, "mrp": None, "servingSize": 40,
        "per100": {"energy": 400, "protein": 38},
        "claims": ["38 g protein per 100 g; about 160 kcal per 40 g serving (seller)", "Zero added sugar, gluten-free",
                   "Not every flavour is vegan: Honey Crunch contains honey"],
        "ingredients": "Plant protein isolates and grains (full list on the pack).", "allergens": "Not stated on the listing. Check the pack.",
        "veganLabelChecked": True, "storage": "Shelf-stable",
        "retailer": "Proskii", "url": "https://proskii.in/products/double-chocolate",
        "imageUrl": "https://cdn.shopify.com/s/files/1/0639/3017/1479/files/Double_Chocolate_Cereal_Studio_Showcase.png?v=1793022760",
        "where": [{"name": "Proskii website", "url": "https://proskii.in/products/double-chocolate"}, {"name": AMAZON, "url": _amz("B0H15T5CRP")}],
        "hue": "#6B4A3A",
    },
    {
        "id": "gooddot-jhatpat-spicy-5", "brand": "GoodDot", "name": "Jhatpat Protein crunchy spicy toppers (5 × 35 g)",
        "category": "Protein foods", "packSize": 175, "packUnit": "g", "price": 150, "mrp": None, "servingSize": 35,
        # Seller lists per 35 g: protein 10.1 g, fibre 5.6 g, energy 156.4 kcal, fat 8.7 g. Scaled to 100 g.
        "per100": {"energy": 447, "protein": 28.9, "fat": 24.9, "fibre": 16},
        "claims": ["10 g protein and 5 g fibre per 35 g sachet (seller)", "Snack, sprinkle on poha or salad, or cook with it"],
        "ingredients": "Soya flour, pea protein, rice bran oil, gram flour, flaxseed powder, sugar, maize starch, spices and condiments, salt, maltodextrin, tomato powder, onion (as listed).",
        "allergens": "Soy (from the ingredient list).",
        "veganLabelChecked": True, "storage": "Shelf-stable",
        "retailer": "GoodDot", "url": "https://gooddot.in/products/jhatpat-protein-crunchy-spicy-protein-toppers-pack-of-5",
        "imageUrl": "https://cdn.shopify.com/s/files/1/0614/3282/4035/files/mockup-Pacdora.png?v=1789126224",
        "where": [{"name": "GoodDot website", "url": "https://gooddot.in/products/jhatpat-protein-crunchy-spicy-protein-toppers-pack-of-5"}],
        "hue": "#3A3A3A",
    },
    # ---------------------------------------------------------------- supplements
    {
        "id": "tata-1mg-veg-omega-3", "brand": "Tata 1mg", "name": "Vegetarian omega-3 (algal oil) softgels",
        "category": "Supplements", "packSize": 60, "packUnit": "capsules", "price": 622, "mrp": 929, "servingSize": None,
        "per100": {}, "claims": ["Algal oil; the seller lists 400 mg DHA per serving", "Shell made with starch, glycerin and carrageenan instead of gelatin (seller)"],
        "ingredients": "Algal oil; softgel shell of starch, glycerin and carrageenan (as listed).", "allergens": "Not stated on the listing.",
        "veganLabelChecked": True, "storage": "Shelf-stable",
        "retailer": AMAZON, "url": _amz("B0FBMCT17J"), "imageUrl": _img("514Ltxt6dgL"),
        "where": [{"name": AMAZON, "url": _amz("B0FBMCT17J")}],
        "hue": "#D6C28C",
        "supplementNote": "Shown for comparison only. PlantPath does not suggest doses; discuss supplements with a clinician.",
    },
    {
        "id": "vezlay-soya-chikka-100g", "brand": "Vezlay (Catchycourt)", "name": "Soya Chikka",
        "category": "Mock meat", "packSize": 100, "packUnit": "g", "price": 130, "mrp": None, "servingSize": None,
        "per100": {}, "claims": ["Listing shows no nutrition table; read the pack for protein, fat and ingredients"],
        "ingredients": None, "allergens": "Soy. Check the pack for others.",
        "veganLabelChecked": False, "storage": "Shelf-stable",
        "retailer": "Catchycourt website", "url": "https://catchycourt.com/product/vezlay-soya-chikka/",
        "imageUrl": "https://catchycourt.com/wp-content/uploads/2021/09/Vezlay-Soya-Chikka-100g-595x595.jpg",
        "where": [{"name": "Catchycourt website", "url": "https://catchycourt.com/product/vezlay-soya-chikka/"}],
        "delivery": {"scope": "pan-india", "source": "https://catchycourt.com/", "note": "Non-frozen Catchycourt products are available across India (as told to us by the team)."},
        "hue": "#F2ECDD",
    },
    {
        "id": "vezlay-soya-chaap-200g", "brand": "Vezlay (Catchycourt)", "name": "Soya Chaap",
        "category": "Mock meat", "packSize": 200, "packUnit": "g", "price": 140, "mrp": None, "servingSize": None,
        "per100": {}, "claims": ["Listing shows no nutrition table; read the pack for protein, fat and ingredients"],
        "ingredients": None, "allergens": "Soy. Check the pack for others.",
        "veganLabelChecked": False, "storage": "Frozen",
        "retailer": "Catchycourt website", "url": "https://catchycourt.com/product/vezlay-soya-chaap/",
        "imageUrl": "https://catchycourt.com/wp-content/uploads/2021/09/Vezlay-Soya-Chaap-2-595x595.jpg",
        "where": [{"name": "Catchycourt website", "url": "https://catchycourt.com/product/vezlay-soya-chaap/"}],
        "delivery": {"scope": "cities", "cities": ["Delhi NCR"], "source": "https://catchycourt.com/", "note": "Frozen products are delivered in Delhi NCR only (as told to us by the team; the listing says they ship packed in dry ice)."},
        "hue": "#F2ECDD",
    },
    {
        "id": "vezlay-soya-chikka-rogan-josh-300g", "brand": "Vezlay (Catchycourt)", "name": "Soya Chikka Rogan Josh (ready to eat)",
        "category": "Mock meat", "packSize": 300, "packUnit": "g", "price": 220, "mrp": None, "servingSize": None,
        "per100": {}, "claims": ["Listing shows no nutrition table; read the pack for protein, fat and ingredients"],
        "ingredients": None, "allergens": "Soy. Check the pack for others.",
        "veganLabelChecked": False, "storage": "Frozen",
        "retailer": "Catchycourt website", "url": "https://catchycourt.com/product/vezlay-soya-chikka-rogan-josh/",
        "imageUrl": "https://catchycourt.com/wp-content/uploads/2021/09/Vezlay-Soya-Chikka-Rogan-Josh-595x595.jpg",
        "where": [{"name": "Catchycourt website", "url": "https://catchycourt.com/product/vezlay-soya-chikka-rogan-josh/"}],
        "delivery": {"scope": "cities", "cities": ["Delhi NCR"], "source": "https://catchycourt.com/", "note": "Frozen products are delivered in Delhi NCR only (as told to us by the team; the listing says they ship packed in dry ice)."},
        "hue": "#F2ECDD",
    },
    {
        "id": "vezlay-soya-indi-chop-200g", "brand": "Vezlay (Catchycourt)", "name": "Soya Indi Chop",
        "category": "Mock meat", "packSize": 200, "packUnit": "g", "price": 160, "mrp": None, "servingSize": None,
        "per100": {}, "claims": ["Listing shows no nutrition table; read the pack for protein, fat and ingredients"],
        "ingredients": None, "allergens": "Soy. Check the pack for others.",
        "veganLabelChecked": False, "storage": "Shelf-stable",
        "retailer": "Catchycourt website", "url": "https://catchycourt.com/product/soya-indi-chop/",
        "imageUrl": "https://catchycourt.com/wp-content/uploads/2021/09/Vezlay-Soya-Indi-Chop-595x595.jpg",
        "where": [{"name": "Catchycourt website", "url": "https://catchycourt.com/product/soya-indi-chop/"}],
        "delivery": {"scope": "pan-india", "source": "https://catchycourt.com/", "note": "Non-frozen Catchycourt products are available across India (as told to us by the team)."},
        "hue": "#F2ECDD",
    },
    {
        "id": "vezlay-soya-noodle-200g", "brand": "Vezlay (Catchycourt)", "name": "Soya Noodle",
        "category": "Protein foods", "packSize": 200, "packUnit": "g", "price": 210, "mrp": None, "servingSize": None,
        "per100": {}, "claims": ["Listing shows no nutrition table; read the pack for protein, fat and ingredients"],
        "ingredients": None, "allergens": "Soy. Check the pack for others.",
        "veganLabelChecked": False, "storage": "Shelf-stable",
        "retailer": "Catchycourt website", "url": "https://catchycourt.com/product/soya-noodle/",
        "imageUrl": "https://catchycourt.com/wp-content/uploads/2021/09/Vezlay-Soya-Noodle-595x595.jpg",
        "where": [{"name": "Catchycourt website", "url": "https://catchycourt.com/product/soya-noodle/"}],
        "delivery": {"scope": "pan-india", "source": "https://catchycourt.com/", "note": "Non-frozen Catchycourt products are available across India (as told to us by the team)."},
        "hue": "#F2ECDD",
    },
]

for _p in PRODUCTS:
    _p.setdefault("checkedAt", CHECKED_AT)
    _p.setdefault("delivery", {"scope": "check"})
    _p.setdefault("notes", [])

PRODUCTS_BY_ID = {p["id"]: p for p in PRODUCTS}
