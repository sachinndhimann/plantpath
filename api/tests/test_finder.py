from app import finder

SRC = {"name": "Test Store", "kind": "shopify", "base": "https://shop.example", "vegan_only": True}


def test_pack_sizes():
    assert finder.pack_from("Soy curd 450 g") == (450, "g")
    assert finder.pack_from("Oat milk 1 L") == (1000, "ml")
    assert finder.pack_from("Peanut curd (pack of 2 × 450 g)") == (900, "g")
    assert finder.pack_from("Mystery item") == (None, None)


def test_categories_and_exclusions():
    assert finder.category_for("Almond milk") == "Plant milk"
    assert finder.category_for("Soya chaap 200 g") == "Mock meat"
    assert finder.category_for("Gift card") is None
    assert finder.category_for("Notebook") is None


def test_candidate_only_states_what_the_page_says():
    c = finder.make_candidate(SRC, title="Firm tofu 200 g", brand="Acme", url="https://shop.example/products/tofu",
                              body="Vegan tofu.\nNutrition per 100 g\nEnergy 120 kcal\nProtein 13 g\nCarbohydrates 2 g\nTotal Fat 7 g",
                              image=None, price="99.00", mrp="120.00")
    assert c["category"] == "Tofu" and c["packSize"] == 200 and c["price"] == 99 and c["mrp"] == 120
    assert c["per100"].get("protein") == 13
    no = finder.make_candidate(SRC, title="Firm tofu 200 g", brand="Acme", url="https://shop.example/products/t2",
                               body="Fresh and soft.", image=None, price="99", mrp=None)
    assert no["per100"] == {}  # nothing invented


def test_non_vegan_store_needs_a_vegan_hint():
    src = {**SRC, "vegan_only": False}
    assert finder.make_candidate(src, title="Soy curd 450 g", brand="X", url="https://x/p", body="Creamy.", image=None, price="100", mrp=None) is None
    assert finder.make_candidate(src, title="Soy curd 450 g", brand="X", url="https://x/p", body="Vegan curd.", image=None, price="100", mrp=None)
    assert finder.make_candidate(src, title="Soy curd 450 g", brand="X", url="https://x/p", body="Vegan curd. Contains milk solids.", image=None, price="100", mrp=None) is None


def test_find_skips_known_products(monkeypatch):
    known = "https://whitecub.in/products/soy-coconut-curd"
    items = {"products": [
        {"title": "Soy-coconut curd 450 g", "handle": "soy-coconut-curd", "vendor": "White Cub", "body_html": "", "variants": [{"price": "120", "available": True}], "images": []},
        {"title": "Cashew cheese 150 g", "handle": "cashew-cheese-new", "vendor": "White Cub", "body_html": "", "variants": [{"price": "300", "available": True}], "images": [{"src": "https://i/x.jpg"}]},
    ]}
    monkeypatch.setattr(finder, "_get_json", lambda url, params=None: items if (params or {}).get("page") == 1 else None)
    monkeypatch.setattr(finder, "load", lambda: [])
    new, rep = finder.find([{"name": "White Cub", "kind": "shopify", "base": "https://whitecub.in", "vegan_only": True}])
    assert [c["url"] for c in new] == ["https://whitecub.in/products/cashew-cheese-new"]
    assert known not in [c["url"] for c in new]


def test_unit_price_and_top_20_ranking():
    mk = lambda i, cat, price, size, unit: {"id": i, "brand": "B", "name": i, "category": cat, "price": price, "packSize": size, "packUnit": unit, "url": f"https://x/{i}", "claims": []}
    items = [mk("a", "Plant milk", 100, 1000, "ml"), mk("b", "Plant milk", 60, 1000, "ml"), mk("c", "Plant milk", 50, None, None),
             mk("d", "Curd", 90, 450, "g")] + [mk(f"t{i}", "Tofu", 10 + i, 100, "g") for i in range(30)]
    assert finder.unit_price(items[0]) == 10.0 and finder.unit_price(items[2]) is None
    top = finder.rank(items, top=20)
    assert [p["id"] for p in top["Plant milk"]] == ["b", "a"]  # cheapest first; unknown pack size left out
    assert len(top["Tofu"]) == 20 and top["Tofu"][0]["id"] == "t0"
    md = finder.report_md(top, [], {"Test": "ok"})
    assert "per litre" in md and "per 100 g" in md


def test_tofu_and_tempeh_need_no_vegan_wording_but_cheese_does():
    src = {"name": "Mixed Store", "kind": "shopify", "base": "https://m.example", "vegan_only": False}
    mk = lambda t: finder.make_candidate(src, title=t, brand="B", url="https://m.example/p/" + t[:4], body="Fresh.", image=None, price="150", mrp=None)
    assert mk("Firm tofu 200 g")["category"] == "Tofu"
    assert mk("Tempeh 250 g")["category"] == "Tempeh"
    assert mk("Cheddar cheese 200 g") is None  # dairy cheese exists, so wording is required
    vegan = finder.make_candidate(src, title="Cheddar cheese 200 g", brand="B", url="https://m.example/p/c", body="Vegan, dairy-free.", image=None, price="300", mrp=None)
    assert vegan["category"] == "Cheese"


def test_new_categories_and_coverage_table():
    assert finder.category_for("Peanut butter 340 g") == "Nut & seed butters"
    assert finder.category_for("Plant protein powder 1 kg") == "Protein powder"
    md = finder.report_md({}, [], {"S": "ok"}, [{"category": "Nutritional yeast"}])
    assert "## Coverage" in md and "Tofu" in md and "not in the app yet" in md


def test_butter_and_ghee_need_vegan_wording():
    src = {"name": "Mixed Store", "kind": "shopify", "base": "https://m.example", "vegan_only": False}
    mk = lambda title, body: finder.make_candidate(src, title=title, brand="B", url="https://m.example/p/" + title[:6], body=body, image=None, price="400", mrp=None)
    assert mk("Cow ghee 500 ml", "Pure desi ghee.") is None
    assert mk("Salted butter 100 g", "Creamy butter.") is None
    assert mk("Vegan butter 200 g", "Plant-based and dairy-free.")["category"] == "Butter & ghee"
    assert mk("Vegan ghee 250 ml", "Plant-based ghee alternative.")["category"] == "Butter & ghee"
    assert finder.category_for("Peanut butter 340 g") == "Nut & seed butters"  # not butter & ghee
    assert finder.category_for("Cocoa butter 100 g") is None
