import os
import uuid
from datetime import date, timedelta

os.environ["DATABASE_URL"] = "sqlite:///./test_plantpath.db"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app import db  # noqa: E402
from app.data.recipes import RECIPES, RECIPES_BY_ID  # noqa: E402
from app.grocery import build_grocery  # noqa: E402
from app.main import app  # noqa: E402
from app.nutrition import compute_recipe  # noqa: E402
from app.planner import generate_plan, plant_slots_for_day, swap_options  # noqa: E402
from app.targets import compute_targets  # noqa: E402

PROFILE = {
    "name": "Asha", "diet": "vegetarian", "pace": "full", "goals": ["muscle"], "ageRange": "30-44",
    "refGroup": "woman", "activity": "moderate", "mealsPerDay": 3, "cookTime": "normal",
    "weeklyBudget": 1500, "household": 2, "cuisines": ["Punjabi"], "dislikes": [], "allergies": [],
    "iodizedSalt": "yes", "consent": True, "adult": True,
}


class ApiClient(TestClient):
    """Prefixes every path with /api, matching the public route on Vercel."""

    def request(self, method, url, *a, **kw):
        if isinstance(url, str) and url.startswith("/"):
            url = "/api" + url
        return super().request(method, url, *a, **kw)


@pytest.fixture(scope="module")
def client():
    if os.path.exists("test_plantpath.db"):
        os.remove("test_plantpath.db")
    db.SQLModel.metadata.drop_all(db.engine)
    with ApiClient(app) as c:
        yield c
    os.remove("test_plantpath.db")


def hdr():
    return {"X-User-Id": str(uuid.uuid4())}


# ------------------------------------------------------------ pure logic

def test_serving_scaling_is_linear_in_quantity_and_cost_but_not_per_serving():
    r = RECIPES_BY_ID["dal-tadka-rice"]
    base = compute_recipe(r)
    double = compute_recipe(r, r["servings"] * 2)
    dal = lambda info: next(i for i in info["ingredients"] if i["id"] == "toor-dal")["amount"]  # noqa: E731
    assert dal(double) == pytest.approx(dal(base) * 2)
    assert double["cost"] == pytest.approx(base["cost"] * 2, abs=1)
    assert double["perServing"]["protein"] == pytest.approx(base["perServing"]["protein"], rel=0.01)


def test_every_seed_recipe_has_complete_nutrition_and_cost():
    for r in RECIPES:
        info = compute_recipe(r)
        assert info["incomplete"] == [], r["id"]
        assert info["perServing"]["energy"] > 50, r["id"]
        assert info["costPerServing"] > 0, r["id"]


def test_substitution_without_data_marks_estimate_incomplete():
    r = RECIPES_BY_ID["ragi-porridge"]
    info = compute_recipe(r, subs={"soy-milk": "oat-drink"})
    assert "calcium" in info["incomplete"] and "b12" in info["incomplete"]
    assert info["confidence"] == "low"


def test_substitution_with_data_updates_nutrition():
    r = RECIPES_BY_ID["palak-tofu"]
    a = compute_recipe(r)["perServing"]["protein"]
    b = compute_recipe(r, subs={"tofu": "tempeh"})["perServing"]["protein"]
    assert b > a


def test_allergy_conflict_detected():
    info = compute_recipe(RECIPES_BY_ID["veg-poha"], allergies=["peanut"])
    assert info["allergyConflicts"] == ["peanut"]


def test_targets_are_sourced_and_personal():
    t = compute_targets({"refGroup": "man", "weightKg": 70, "heightCm": 175, "ageRange": "30-44",
                         "activity": "moderate", "goals": ["muscle"]})
    assert t["protein"]["value"] == 84
    assert all(v["source"] for v in t.values())
    generic = compute_targets(None)
    assert "reference" in generic["energy"]["source"].lower()
    over = compute_targets(None, {"protein": 100})
    assert over["protein"] == {"value": 100, "unit": "g", "source": "Your own target"}


def test_plan_respects_allergies_and_is_deterministic():
    prof = {**PROFILE, "allergies": ["soy", "peanut"]}
    a = generate_plan(prof, RECIPES, date(2026, 12, 7), "seed")
    b = generate_plan(prof, RECIPES, date(2026, 12, 7), "seed")
    assert a == b
    assert len(a) == 21
    for m in a:
        info = compute_recipe(RECIPES_BY_ID[m["recipeId"]])
        assert not ({"soy", "peanut"} & set(info["allergens"]))


def test_gradual_pace_leaves_own_meals():
    prof = {**PROFILE, "diet": "omnivore", "pace": "gradual"}
    assert len(plant_slots_for_day(prof, 0)) == 1
    assert len(plant_slots_for_day(prof, 6)) == 3
    plan = generate_plan(prof, RECIPES, date(2026, 12, 7), "x")
    assert any(m["recipeId"] is None for m in plan)


def test_swap_options_keep_protein_close():
    opts = swap_options(RECIPES, PROFILE, "dinner", "rajma-chawal")
    assert opts and all(o["recipeId"] != "rajma-chawal" for o in opts)
    assert abs(opts[0]["delta"]["protein"]) <= abs(opts[-1]["delta"]["protein"]) + 5


def test_grocery_dedupes_and_respects_pantry():
    meals = [{"recipeId": "dal-tadka-rice", "status": "planned", "servings": 4},
             {"recipeId": "rajma-chawal", "status": "planned", "servings": 4},
             {"recipeId": "chana-masala-roti", "status": "skipped", "servings": 4}]
    g = build_grocery(meals, RECIPES_BY_ID, {}, {"onion": "have"})
    items = {i["ingredientId"]: i for grp in g["groups"] for i in grp["items"]}
    assert items["rice"]["amount"] == 480
    assert items["onion"]["state"] == "have"
    assert "kabuli-chana" not in items


# ------------------------------------------------------------ API flow

def test_full_daily_flow(client):
    h = hdr()
    assert client.get("/me", headers=h).json()["profile"] is None
    assert client.put("/me/profile", json={**PROFILE, "consent": False}, headers=h).status_code == 400
    assert client.put("/me/profile", json=PROFILE, headers=h).status_code == 200

    today = date.today().isoformat()
    plan = client.post("/plan/generate", json={"start": today}, headers=h).json()
    assert len(plan["meals"]) == 21 and plan["weekCost"] > 0
    client.post("/plan/accept", headers=h)

    t = client.get("/today", params={"date": today}, headers=h).json()
    assert t["consumed"] == {}
    assert t["suggestion"]["nutrient"] == "b12"
    meals = t["meals"]

    # eaten -> consumed equals one serving; partial -> half
    client.post(f"/plan/meals/{meals[0]['id']}/log", json={"status": "eaten"}, headers=h)
    client.post(f"/plan/meals/{meals[1]['id']}/log", json={"status": "partial", "portion": 0.5}, headers=h)
    client.post(f"/plan/meals/{meals[2]['id']}/log", json={"status": "skipped"}, headers=h)
    t2 = client.get("/today", params={"date": today}, headers=h).json()
    exp = meals[0]["recipe"]["perServing"]["protein"] + 0.5 * meals[1]["recipe"]["perServing"]["protein"]
    assert t2["consumed"]["protein"] == pytest.approx(exp, rel=0.02)
    assert t2["recap"]["text"] == "You logged 3 of 3 planned meals."

    # undo
    client.post(f"/plan/meals/{meals[0]['id']}/log", json={"status": "planned"}, headers=h)
    t3 = client.get("/today", params={"date": today}, headers=h).json()
    assert t3["consumed"]["protein"] < t2["consumed"]["protein"]

    # supplement log satisfies B12 set-up (no dosing advice involved)
    client.post("/supplements", json={"product": "My B12", "nutrient": "b12", "amount": 1, "unit": "tablet",
                                      "schedule": "As advised", "startDate": today}, headers=h)
    assert client.get("/today", params={"date": today}, headers=h).json()["b12SourceSet"] is True


def test_swap_skip_updates_grocery(client):
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    today = date.today().isoformat()
    plan = client.post("/plan/generate", json={"start": today}, headers=h).json()
    m = next(x for x in plan["meals"] if x["date"] == (date.today() + timedelta(days=1)).isoformat())
    opts = client.get(f"/plan/meals/{m['id']}/swaps", headers=h).json()
    assert client.post(f"/plan/meals/{m['id']}/swap", json={"recipeId": opts[0]["recipeId"], "reason": "Taste"},
                       headers=h).status_code == 200
    p2 = client.get("/plan", headers=h).json()
    assert next(x for x in p2["meals"] if x["id"] == m["id"])["recipeId"] == opts[0]["recipeId"]

    g1 = client.get("/grocery", headers=h).json()
    client.post(f"/plan/meals/{m['id']}/log", json={"status": "skipped"}, headers=h)
    g2 = client.get("/grocery", headers=h).json()
    tot = lambda g: sum(i["amount"] for grp in g["groups"] for i in grp["items"])  # noqa: E731
    assert tot(g2) < tot(g1)

    iid = g2["groups"][0]["items"][0]["ingredientId"]
    client.put(f"/pantry/{iid}", json={"state": "have"}, headers=h)
    g3 = client.get("/grocery", headers=h).json()
    assert next(i for grp in g3["groups"] for i in grp["items"] if i["ingredientId"] == iid)["state"] == "have"
    client.post("/grocery/custom", json={"name": "Banana leaves", "qty": "4"}, headers=h)
    assert "Banana leaves" in client.get("/grocery/text", headers=h).json()["text"]


def test_recipe_create_edit_and_ownership(client):
    h, other = hdr(), hdr()
    body = {"title": "My sprouts salad", "slots": ["snack"], "servings": 1,
            "ingredients": [{"id": "kabuli-chana", "amount": 50}], "steps": ["Mix."]}
    rid = client.post("/recipes", json=body, headers=h).json()["id"]
    d = client.get(f"/recipes/{rid}", headers=h).json()
    assert d["perServing"]["protein"] == pytest.approx(9.5, rel=0.01)
    assert client.get(f"/recipes/{rid}", headers=other).status_code == 404
    assert client.put("/recipes/dal-tadka-rice", json=body, headers=h).status_code == 403
    dup = client.post("/recipes/dal-tadka-rice/duplicate", headers=h).json()["id"]
    assert client.put(f"/recipes/{dup}", json=body, headers=h).status_code == 200


def test_products_and_value_sort(client):
    h = hdr()
    res = client.get("/products", params={"sort": "protein-value"}, headers=h).json()
    vals = [p["proteinPer100Rs"] for p in res["products"] if p["proteinPer100Rs"] is not None]
    assert vals == sorted(vals, reverse=True)
    assert any(p["brand"].startswith("Chanza") for p in res["products"])
    assert all(p["url"].startswith("https://") and (p["imageUrl"] is None or p["imageUrl"].startswith("https://")) for p in res["products"])
    d = client.get("/products/urban-platter-firm-tofu-200g", headers=h).json()
    assert any(r["id"] == "palak-tofu" for r in d["recipes"])
    # Unknown pack size or serving never produces invented numbers.
    t = client.get("/products/hello-tempayy-natural-cubes", headers=h).json()
    assert t["proteinPer100Rs"] is None and t["proteinPerServing"] is None


def test_export_and_delete(client):
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    client.post("/plan/generate", json={"start": date.today().isoformat()}, headers=h)
    ex = client.get("/me/export", headers=h).json()
    assert ex["user"]["profile"]["name"] == "Asha" and len(ex["meal"]) == 21
    client.delete("/me", headers=h)
    assert client.get("/me", headers=h).json()["profile"] is None
    assert client.get("/me/export", headers=h).json()["meal"] == []


def test_rejects_bad_user_id(client):
    assert client.get("/me", headers={"X-User-Id": "x"}).status_code == 400


def test_nutrient_status_waits_for_enough_logged_days(client):
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    start = date.today() - timedelta(days=3)
    client.post("/plan/generate", json={"start": start.isoformat()}, headers=h)
    meals = client.get("/plan", headers=h).json()["meals"]
    client.post(f"/plan/meals/{meals[0]['id']}/log", json={"status": "eaten"}, headers=h)
    cov = client.get("/progress", params={"end": date.today().isoformat()}, headers=h).json()["coverage"]
    assert {c["status"] for c in cov} == {"too early to tell"}
    for d in (1, 2):
        m = next(x for x in meals if x["date"] == (start + timedelta(days=d)).isoformat() and x["recipeId"])
        client.post(f"/plan/meals/{m['id']}/log", json={"status": "eaten"}, headers=h)
    cov = client.get("/progress", params={"end": date.today().isoformat()}, headers=h).json()["coverage"]
    assert "too early to tell" not in {c["status"] for c in cov}


# ------------------------------------------------------------ Google sign-in

def fake_claims(sub="google-sub-1", email="asha@example.com"):
    return {"sub": sub, "email": email, "email_verified": True, "name": "Asha", "picture": "https://x/p.png",
            "iss": "https://accounts.google.com"}


def test_google_signin_migrates_guest_and_uses_session(client, monkeypatch):
    from app import auth
    guest = hdr()
    client.put("/me/profile", json=PROFILE, headers=guest)
    client.post("/plan/generate", json={"start": date.today().isoformat()}, headers=guest)

    monkeypatch.setattr(auth, "verify_google_token", lambda cred: fake_claims())
    r = client.post("/auth/google", json={"credential": "x" * 30, "guestId": guest["X-User-Id"]})
    assert r.status_code == 200 and r.json()["migratedGuestData"] is True
    assert "pp_session" in r.cookies

    me = client.get("/me").json()  # cookie only, no guest header
    assert me["account"]["email"] == "asha@example.com"
    assert me["profile"]["name"] == "Asha"
    assert len(client.get("/plan").json()["meals"]) == 21

    # The old guest id can no longer be used to reach the data
    client.post("/auth/logout")
    client.cookies.clear()
    fresh = client.get("/me", headers=guest).json()
    assert fresh["profile"] is None

    # Signing in again returns the same account, without migrating anything
    r2 = client.post("/auth/google", json={"credential": "x" * 30, "guestId": hdr()["X-User-Id"]})
    assert r2.json()["migratedGuestData"] is False and r2.json()["hasProfile"] is True
    client.delete("/me")
    client.cookies.clear()


def test_requests_without_identity_are_rejected(client):
    client.cookies.clear()
    assert client.get("/me").status_code == 401
    assert client.get("/me", headers={"X-User-Id": "g-" + "a" * 32}).status_code == 400


def test_google_signin_rejects_bad_token(client, monkeypatch):
    from app import auth

    def boom(cred):
        raise auth.AuthError("Google sign-in could not be verified")
    monkeypatch.setattr(auth, "verify_google_token", boom)
    assert client.post("/auth/google", json={"credential": "x" * 30}).status_code == 401


def test_forged_session_cookie_is_ignored(client):
    client.cookies.clear()
    client.cookies.set("pp_session", "not-a-real-token")
    assert client.get("/me").status_code == 401
    client.cookies.clear()


def test_affiliate_links_are_flagged_and_do_not_change_order(client, monkeypatch):
    h = hdr()
    before = [p["id"] for p in client.get("/products", params={"sort": "protein-value"}, headers=h).json()["products"]]
    plain = client.get("/products/so-good-soy-unsweetened-1l", headers=h).json()
    assert plain["affiliate"] is False and "tag=" not in plain["url"]
    monkeypatch.setenv("AMAZON_ASSOCIATE_TAG", "plantpath-21")
    monkeypatch.setenv("AFFILIATE_LINKS", '{"proskii-double-chocolate": "https://proskii.in/?ref=plantpath", "chanza-protein-chunks-200g": "http://insecure"}')
    res = client.get("/products", params={"sort": "protein-value"}, headers=h).json()
    assert [p["id"] for p in res["products"]] == before and res["affiliateLinks"] is True
    by = {p["id"]: p for p in res["products"]}
    assert by["so-good-soy-unsweetened-1l"]["url"].endswith("tag=plantpath-21") and by["so-good-soy-unsweetened-1l"]["affiliate"]
    assert by["proskii-double-chocolate"]["url"] == "https://proskii.in/?ref=plantpath"
    assert by["chanza-protein-chunks-200g"]["affiliate"] is False  # non-https override ignored
    assert by["hello-tempayy-natural-cubes"]["affiliate"] is False  # no Cuelinks ID set


# ------------------------------------------------------------ Free / Pro

def _recipe_body(title):
    from app.data.ingredients import INGREDIENTS
    iid = next(iter(INGREDIENTS)) if isinstance(INGREDIENTS, dict) else INGREDIENTS[0]["id"]
    return {"title": title, "slots": ["lunch"], "ingredients": [{"id": iid, "amount": 100}], "steps": ["Cook"]}


def test_free_limits_and_safety_stays_free(client):
    from app import billing
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    b = client.get("/billing", headers=h).json()
    assert b["plan"] == "free" and b["checkoutEnabled"] is False and b["offers"] == []
    assert any(f["key"] == "safety" and f["free"] == "Always included" for f in b["features"])

    end = date.today().isoformat()
    assert client.get(f"/progress?end={end}&days=7", headers=h).status_code == 200
    r = client.get(f"/progress?end={end}&days=30", headers=h)
    assert r.status_code == 402 and r.json()["detail"]["code"] == "pro_required"
    # Nutrient coverage (incl. B12 status) is part of the free 7-day view
    assert any(c["code"] == "b12" for c in client.get(f"/progress?end={end}&days=7", headers=h).json()["coverage"])

    for i in range(billing.FREE_OWN_RECIPES):
        assert client.post("/recipes", json=_recipe_body(f"Mine {i}"), headers=h).status_code == 200
    r = client.post("/recipes", json=_recipe_body("One too many"), headers=h)
    assert r.status_code == 402 and r.json()["detail"]["feature"] == "recipes"
    assert client.post(f"/recipes/{RECIPES[0]['id']}/duplicate", headers=h).status_code == 402
    # Checkout needs an account
    assert client.post("/billing/subscribe", json={"interval": "monthly"}, headers=h).status_code == 401


def test_pro_checkout_verify_webhook_and_cancel(client, monkeypatch):
    import hashlib
    import hmac
    import json
    import time
    from app import auth, billing

    monkeypatch.setenv("RAZORPAY_KEY_ID", "rzp_test_abc")
    monkeypatch.setenv("RAZORPAY_KEY_SECRET", "keysecret")
    monkeypatch.setenv("RAZORPAY_WEBHOOK_SECRET", "hooksecret")
    monkeypatch.setenv("RAZORPAY_PLAN_MONTHLY", "plan_M")
    period_end = int(time.time()) + 30 * 86400
    calls = []

    def fake_rzp(method, path, json=None):
        calls.append((method, path, json))
        if path.startswith("/plans/"):
            return {"id": "plan_M", "item": {"amount": 9900, "currency": "INR"}}
        if path == "/subscriptions":
            return {"id": "sub_1", "status": "created"}
        if path.endswith("/cancel"):
            return {"id": "sub_1", "status": "active"}
        return {"id": "sub_1", "status": "active", "current_end": period_end}

    monkeypatch.setattr(billing, "_rzp", fake_rzp)
    billing._plan_cache.clear()
    monkeypatch.setattr(auth, "verify_google_token", lambda cred: fake_claims(sub="pro-sub", email="pro@example.com"))
    client.cookies.clear()
    client.post("/auth/google", json={"credential": "x" * 30})

    b = client.get("/billing").json()
    assert b["checkoutEnabled"] and b["offers"] == [{"interval": "monthly", "amount": 99.0, "currency": "INR"}]
    assert client.post("/billing/subscribe", json={"interval": "yearly"}).status_code == 503  # no yearly plan
    r = client.post("/billing/subscribe", json={"interval": "monthly"}).json()
    assert r["subscriptionId"] == "sub_1" and r["keyId"] == "rzp_test_abc"
    assert calls[-1][2]["plan_id"] == "plan_M"

    bad = {"razorpay_payment_id": "pay_1", "razorpay_subscription_id": "sub_1", "razorpay_signature": "0" * 64}
    assert client.post("/billing/verify", json=bad).status_code == 400
    sig = hmac.new(b"keysecret", b"pay_1|sub_1", hashlib.sha256).hexdigest()
    st = client.post("/billing/verify", json={**bad, "razorpay_signature": sig}).json()
    assert st["plan"] == "pro" and st["limits"]["ownRecipes"] is None
    assert client.get("/me").json()["plan"] == "pro"
    end = date.today().isoformat()
    assert client.get(f"/progress?end={end}&days=90").status_code == 200

    assert client.post("/billing/cancel").json()["cancelAtPeriodEnd"] is True

    # Webhook: unsigned is rejected; a signed "halted" event ends Pro
    body = json.dumps({"event": "subscription.halted",
                       "payload": {"subscription": {"entity": {"id": "sub_1", "status": "halted"}}}}).encode()
    assert client.post("/billing/webhook", content=body, headers={"X-Razorpay-Signature": "nope"}).status_code == 400
    good = hmac.new(b"hooksecret", body, hashlib.sha256).hexdigest()
    assert client.post("/billing/webhook", content=body, headers={"X-Razorpay-Signature": good}).json()["ok"]
    assert client.get("/billing").json()["plan"] == "free"
    assert client.get(f"/progress?end={end}&days=30").status_code == 402

    # Complimentary Pro by email
    monkeypatch.setenv("PRO_EMAILS", "someone@x.com, PRO@example.com")
    assert client.get("/billing").json()["complimentary"] is True
    client.delete("/me")
    client.cookies.clear()


# ------------------------------------------------------------ plan meets targets

def test_plan_portions_meet_protein_target(client):
    """A man with a high energy estimate: one serving of each meal falls short, so the
    planner sizes portions until each day's plan reaches the protein estimate."""
    h = hdr()
    prof = {**PROFILE, "refGroup": "man", "activity": "high", "household": 1, "goals": [], "weeklyBudget": 3000,
            "weightKg": 80, "heightCm": 178}
    assert client.put("/me/profile", json=prof, headers=h).status_code == 200
    targets = client.get("/me/targets", headers=h).json()
    # Different start dates pick different recipes; every one must reach the estimate.
    for offset in range(0, 90, 6):
        start = (date.today() + timedelta(days=offset)).isoformat()
        plan = client.post("/plan/generate", json={"start": start}, headers=h).json()
        for d in plan["days"]:
            assert d["planned"]["protein"] >= targets["protein"]["value"], d
            assert d["planned"]["energy"] <= targets["energy"]["value"] * 1.15, d
    plan = client.post("/plan/generate", json={"start": date.today().isoformat()}, headers=h).json()
    m = plan["meals"][0]
    assert 0.75 <= m["planPortion"] <= 2.5 and m["servings"] >= m["planPortion"]
    today = client.get(f"/today?date={date.today().isoformat()}", headers=h).json()
    assert today["planned"]["protein"] >= targets["protein"]["value"]
    # Quick-logging the planned portion counts the same amount as planned
    client.post(f"/plan/meals/{m['id']}/log", json={"status": "eaten", "portion": m["planPortion"]}, headers=h)
    log = client.get(f"/today?date={m['date']}", headers=h).json()["logs"][0]
    assert log["portion"] == m["planPortion"]


def test_health_reports_database(client):
    r = client.get("/health").json()
    assert r["ok"] and r["database"] == "sqlite" and "warning" not in r


# ------------------------------------------------------------ city availability and DIY staples

def test_city_availability_is_honest(client):
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    cities = client.get("/cities", headers=h).json()["cities"]
    assert any(c["name"].startswith("Mohali") and c["region"] == "Chandigarh tricity" for c in cities)
    assert client.put("/me/settings", json={"city": "Atlantis"}, headers=h).status_code == 400

    # No city: no fit claims
    base = client.get("/products?category=Curd", headers=h).json()
    assert base["city"] is None and all(p["delivery"]["fit"] is None for p in base["products"])

    r = client.put("/me/settings", json={"city": "Mohali (SAS Nagar)"}, headers=h)
    assert r.status_code == 200 and client.get("/me", headers=h).json()["settings"]["city"].startswith("Mohali")
    curd = {p["id"]: p for p in client.get("/products?category=Curd", headers=h).json()["products"]}
    # White Cub only lists Delhi NCR, Mumbai, Bangalore (Pune out of stock): not Mohali
    assert curd["white-cub-peanut-curd-2x450g"]["delivery"]["fit"] == "elsewhere"
    assert curd["white-cub-peanut-curd-2x450g"]["delivery"]["label"] == "Not delivered to Mohali"
    # Chilled marketplace listing: we don't claim, and say to check
    assert curd["one-good-peanut-curd-450g"]["delivery"]["fit"] == "check"
    assert "pincode" in curd["one-good-peanut-curd-450g"]["delivery"]["note"]
    # Not-delivered products sort last, and can be hidden
    ids = list(curd)
    assert ids[-1].startswith("white-cub") and ids[-2].startswith("white-cub")
    avail = client.get("/products?category=Curd&available=true", headers=h).json()["products"]
    avail_ids = [p["id"] for p in avail]
    assert "one-good-peanut-curd-450g" in avail_ids and not any(i.startswith("white-cub") for i in avail_ids)
    # Kits that ship pan-India are available everywhere, including Mohali
    kits = client.get("/products?category=Kits%20%26%20cultures", headers=h).json()["products"]
    assert {p["id"] for p in kits} == {"ultx-soya-curd-kit-2l", "ultx-soya-curd-culture-10"}
    assert all(p["delivery"]["fit"] == "ships" for p in kits)
    # Same product in a city the seller does serve (NCR): Noida is part of Delhi NCR
    noida = client.get("/products?category=Curd&city=Noida", headers=h).json()["products"]
    assert next(p for p in noida if p["id"].startswith("white-cub-peanut"))["delivery"]["fit"] == "local"
    assert client.get("/products?category=Curd", headers=h).json()["diy"]["Curd"][0]["id"] == "soya-curd"
    # Clearing the city
    client.put("/me/settings", json={"city": ""}, headers=h)
    assert "city" not in client.get("/me", headers=h).json()["settings"]


def test_staples_guides_link_to_real_products(client):
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    lst = client.get("/staples", headers=h).json()
    ids = {g["id"] for g in lst["staples"]}
    assert {"soy-milk", "soya-curd", "peanut-curd", "tofu", "seitan"} <= ids
    for gid in ids:
        g = client.get(f"/staples/{gid}", headers=h).json()
        assert g["steps"] and g["ingredients"] and g["storage"] and g["safety"]
        for b in g["buy"]:
            assert b["products"], gid
    soy = client.get("/staples/soy-milk", headers=h).json()
    assert any("boil" in x.lower() for x in soy["safety"])  # the one safety step that must not be skipped
    tofu = client.get("/staples/tofu", headers=h).json()
    assert any(r["id"] == "palak-tofu" for r in tofu["recipes"])
    assert client.get("/staples/nope", headers=h).status_code == 404
    # The product page points back to the guides that use it
    p = client.get("/products/ultx-soya-curd-culture-10", headers=h).json()
    assert any(g["id"] == "soya-curd" for g in p["guides"])


def test_billing_health_names_the_problem_without_leaking_values(client, monkeypatch):
    from app import billing
    for n in ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_PLAN_MONTHLY", "RAZORPAY_PLAN_YEARLY", "RAZORPAY_WEBHOOK_SECRET"]:
        monkeypatch.delenv(n, raising=False)
    # The mistake seen in the field: the secret has the wrong name
    monkeypatch.setenv("RAZORPAY_KEY_ID", "rzp_test_SECRETISH123")
    monkeypatch.setenv("RAZORPAY_SECRET", "sh-do-not-print")
    monkeypatch.setenv("RAZORPAY_PLAN_MONTHLY", "plan_abc")
    r = client.get("/health?billing=1").json()["billing"]
    assert r["checkoutEnabled"] is False and r["keyMode"] == "test"
    assert r["settings"]["RAZORPAY_KEY_SECRET"] is False and r["settings"]["RAZORPAY_PLAN_MONTHLY"] is True
    assert any("RAZORPAY_SECRET is set, but the app reads RAZORPAY_KEY_SECRET" in h for h in r["hints"])
    text = client.get("/health?billing=1").text
    assert "sh-do-not-print" not in text and "SECRETISH123" not in text and "plan_abc" not in text

    # Keys fine, but Razorpay can't find the plan (e.g. live plan with a test key)
    monkeypatch.setenv("RAZORPAY_KEY_SECRET", "ks")

    def fake_rzp(method, path, json=None):
        raise billing.BillingError("The id provided does not exist")

    monkeypatch.setattr(billing, "_rzp", fake_rzp)
    r = client.get("/health?billing=1").json()["billing"]
    assert r["checkoutEnabled"] is True and r["plans"]["monthly"] == {"ok": False, "error": "The id provided does not exist"}
    assert any("test mode" in h for h in r["hints"])
    assert "billing" not in client.get("/health").json()  # plain health stays cheap


# ------------------------------------------------------------ privacy and consent

def test_privacy_notice_and_consent_record(client):
    notice = client.get("/privacy").json()
    assert notice["minAge"] == 18 and notice["version"] and notice["rights"]
    h = hdr()
    assert client.put("/me/profile", json={**PROFILE, "adult": False}, headers=h).status_code == 400
    assert client.put("/me/profile", json={**PROFILE, "consent": False}, headers=h).status_code == 400
    saved = client.put("/me/profile", json=PROFILE, headers=h).json()["profile"]
    assert saved["consentVersion"] == notice["version"] and saved["consentAt"] and saved["adultConfirmed"] is True
    me = client.get("/me", headers=h).json()
    assert me["privacy"]["acceptedVersion"] == notice["version"]
    # Saving again keeps the original consent date.
    again = client.put("/me/profile", json={**PROFILE, "name": "Asha K"}, headers=h).json()["profile"]
    assert again["consentAt"] == saved["consentAt"]


def test_withdraw_consent_erases_data(client):
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    client.post("/weights", json={"date": date.today().isoformat(), "kg": 60}, headers=h)
    out = client.post("/me/consent/withdraw", headers=h).json()
    assert out == {"withdrawn": True, "deleted": True}
    me = client.get("/me", headers=h).json()
    assert me["profile"] is None
    assert client.get("/me/export", headers=h).json()["weight"] == []


# ------------------------------------------------------------ pack-label reader

from app import labels  # noqa: E402

TWO_COL = """Nutrition Information
Per 100 g | Per serving (30 g)
Energy | 447 kcal | 134 kcal
Protein | 28.9 g | 8.7 g
Carbohydrates | 18.2 g | 5.5 g
Total Fat | 24.9 g | 7.5 g
Dietary Fibre | 16 g | 4.8 g
Sodium | 540 mg | 162 mg
"""


def test_parse_two_column_panel_takes_per_100g():
    v, serving = labels.parse_text(TWO_COL)
    assert v == {"energy": 447, "protein": 28.9, "carbs": 18.2, "fat": 24.9, "fibre": 16}
    assert serving == 30


def test_parse_per_serving_only_scales_to_100g():
    v, _ = labels.parse_text("Nutritional values per serving (25 g)\nEnergy 100 kcal\nProtein 10 g\nTotal Fat 2 g\nCarbohydrate 5 g")
    assert v["protein"] == 40 and v["energy"] == 400


def test_parse_per_serving_without_size_is_ignored_and_kj_converted():
    assert labels.parse_text("Per serving\nProtein 10 g")[0] == {}
    v, _ = labels.parse_text("Typical values per 100 g\nEnergy 760 kJ\nProtein 12 g")
    assert v["energy"] == 182 and v["protein"] == 12


def test_parse_rejects_impossible_values():
    assert labels.parse_text("Per 100 g\nProtein 80 g\nCarbohydrate 60 g\nFat 30 g")[0] == {}
    assert labels.parse_text("Just a description with no numbers")[0] == {}


def test_vision_reply_scaling_and_sanity():
    ok = '{"found": true, "basis": "perServing", "servingSizeG": 50, "values": {"protein": 10, "energy": 200}}'
    assert labels.parse_vision_reply("Here: " + ok)[0] == {"protein": 20.0, "energy": 400.0}
    assert labels.parse_vision_reply('{"found": false}')[0] == {}
    assert labels.parse_vision_reply('{"found": true, "basis": "perServing", "values": {"protein": 10}}')[0] == {}
    assert labels.parse_vision_reply('{"found": true, "basis": "per100", "values": {"protein": 90, "fat": 40}}')[0] == {}
    assert labels.parse_vision_reply("not json")[0] == {}


def test_label_job_fills_gaps_only_and_is_protected(client, monkeypatch):
    pid = "hello-tempayy-tawa-masala-crumbles"
    # The job is off until a token is set, and rejects bad tokens.
    monkeypatch.delenv("LABELS_TOKEN", raising=False)
    monkeypatch.delenv("CRON_SECRET", raising=False)
    assert client.post("/admin/labels/refresh").status_code == 503
    monkeypatch.setenv("LABELS_TOKEN", "s3cret")
    assert client.post("/admin/labels/refresh").status_code == 401
    assert client.post("/admin/labels/refresh", headers={"Authorization": "Bearer nope"}).status_code == 401

    monkeypatch.setattr(labels, "fetch_page", lambda url: {"text": TWO_COL, "images": [], "blocked": False})
    monkeypatch.delenv("ANTHROPIC_API_KEY", raising=False)
    h = {"Authorization": "Bearer s3cret"}
    out = client.post(f"/admin/labels/refresh?id={pid}", headers=h).json()
    assert out["processed"] == 1 and out["results"][0]["status"] == "ok"
    p = client.get(f"/products/{pid}", headers=hdr()).json()
    assert p["per100"]["protein"] == 28.9 and p["per100Source"]["protein"] == "page-text"
    assert p["labelReadAt"] and p["proteinPer100Rs"] is None or p["proteinPer100Rs"] > 0
    # A seller-stated catalogue value is never overwritten.
    seeded = "blue-tribe-tandoori-chaap-250g"
    out = client.post(f"/admin/labels/refresh?id={seeded}", headers=h).json()
    q = client.get(f"/products/{seeded}", headers=hdr()).json()
    assert q["per100"]["protein"] == 12 and "protein" not in q.get("per100Source", {})
    # Health reports configuration as booleans only.
    hh = client.get("/health").json()["labels"]
    assert hh == {"jobConfigured": True, "visionEnabled": False}


# ------------------------------------------------------------ weekly recap

def test_weekly_recap_is_gentle_with_little_data_and_names_gaps_with_enough(client):
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    today_s = date.today().isoformat()
    empty = client.get(f"/recap/week?end={today_s}", headers=h).json()
    assert empty["headline"].startswith("Nothing logged") and not empty["enoughData"] and empty["watch"] == []
    assert empty["suggestion"]["nutrient"] == "b12"
    # Log a light day on four days: enough data to judge, and protein shows up as a gap.
    for i in range(4):
        d = (date.today() - timedelta(days=i)).isoformat()
        assert client.post("/logs", json={"date": d, "slot": "lunch", "label": "Toast", "portion": 1,
                                          "nutrients": {"energy": 300, "protein": 5, "fibre": 90, "iron": 90, "calcium": 3000,
                                                        "zinc": 90, "b12": 90, "vitd": 90, "ala": 90}}, headers=h).status_code in (200, 201)
    r = client.get(f"/recap/week?end={today_s}", headers=h).json()
    assert r["enoughData"] and r["loggedDays"] == 4
    assert any(w["code"] == "protein" for w in r["watch"])
    assert "may need attention" in r["headline"]
    assert all("deficien" not in x.lower() for x in [r["headline"], r["suggestion"]["text"], *r["wins"]])
    assert client.get(f"/recap/week?end={today_s}").status_code in (400, 401)

# ------------------------------------------------------------ what to cook now

def test_cook_now_ranks_by_what_you_have(client):
    h = hdr()
    client.put("/me/profile", json={**PROFILE, "allergies": ["peanut"]}, headers=h)
    base = client.get("/cook/now?hour=8", headers=h).json()
    assert base["slot"] == "breakfast" and base["suggestions"] and base["have"] == []
    assert all(not x["canCookNow"] for x in base["suggestions"])
    # Allergy-unsafe recipes never appear (veg poha has peanuts).
    assert all("veg-poha" != x["recipe"]["id"] for x in base["suggestions"])
    # Pick everything one safe recipe needs: it should rank first and be cookable now.
    from app.data.recipes import RECIPES
    from app.data.ingredients import INGREDIENTS
    from app.main import STAPLE_CATEGORIES
    pick = next(r for r in RECIPES if "peanut" not in " ".join(i["id"] for i in r["ingredients"]) and r["id"] != "veg-poha"
                and r["id"] in {x["recipe"]["id"] for x in base["suggestions"]})
    ids = [i["id"] for i in pick["ingredients"] if not i.get("optional") and INGREDIENTS[i["id"]]["category"] not in STAPLE_CATEGORIES]
    res = client.get(f"/cook/now?hour=8&have={','.join(ids)}", headers=h).json()
    top = res["suggestions"][0]
    assert top["coverage"] == 1.0 and top["canCookNow"] and top["missing"] == []
    assert {x["id"] for x in res["have"]} == set(ids)
    # Missing items are named for a partly covered recipe.
    part = client.get(f"/cook/now?hour=8&have={ids[0]}", headers=h).json()["suggestions"]
    assert any(x["missing"] and x["haveCount"] >= 1 for x in part)
    # Unknown ids are ignored; pantry "have" items count and can be switched off.
    client.put(f"/pantry/{ids[0]}", json={"state": "have"}, headers=h)
    assert [x["id"] for x in client.get("/cook/now?hour=8", headers=h).json()["have"]] == [ids[0]]
    assert client.get("/cook/now?hour=8&usePantry=false&have=nonsense", headers=h).json()["have"] == []


def test_cook_now_slot_follows_the_hour_and_offers_the_plan(client):
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    client.post("/plan/generate", json={"start": date.today().isoformat()}, headers=h)
    assert {client.get(f"/cook/now?hour={x}", headers=h).json()["slot"] for x in (8, 12, 16, 20)} == {"breakfast", "lunch", "snack", "dinner"}


# ------------------------------------------------------------ push reminders

from datetime import datetime, timezone  # noqa: E402
from app import push  # noqa: E402


def _utc(y, mo, d, h, mi):
    return datetime(y, mo, d, h, mi, tzinfo=timezone.utc)


def test_reminder_timing_follows_the_persons_clock_and_sends_once():
    base = {"notifications": True, "remindersTime": "20:00", "tz": "Asia/Kolkata"}
    # 20:10 IST is 14:40 UTC.
    assert push.due_kinds(_utc(2026, 12, 8, 14, 40), base) == ["daily"]
    assert push.due_kinds(_utc(2026, 12, 8, 14, 20), base) == []                      # 19:50 IST, too early
    assert push.due_kinds(_utc(2026, 12, 8, 15, 10), base) == []                      # 20:40 IST, window passed
    assert push.due_kinds(_utc(2026, 12, 8, 14, 40), {**base, "lastReminder": {"daily": "2026-12-08"}}) == []
    assert push.due_kinds(_utc(2026, 12, 8, 14, 40), {**base, "notifications": False}) == []
    assert push.due_kinds(_utc(2026, 12, 8, 14, 40), {**base, "tz": "Not/AZone"}) == ["daily"]  # falls back to India
    assert push.due_kinds(_utc(2026, 12, 8, 14, 40), {**base, "remindersTime": "bad"}) == ["daily"]  # a bad time falls back to 20:00
    # Sunday 7 pm local, only if the recap nudge is on.
    sun = _utc(2026, 12, 13, 13, 40)  # 19:10 IST on Sunday 13 Dec 2026
    assert push.due_kinds(sun, base) == []
    assert push.due_kinds(sun, {**base, "weeklyRecap": True}) == ["weekly"]


def test_push_subscribe_test_and_unsubscribe(client, monkeypatch):
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    monkeypatch.delenv("VAPID_PUBLIC_KEY", raising=False)
    monkeypatch.delenv("VAPID_PRIVATE_KEY", raising=False)
    assert client.get("/push/config", headers=h).json()["enabled"] is False
    sub = {"endpoint": "https://push.example.com/abcdefghijklmnop", "keys": {"p256dh": "k", "auth": "a"}, "tz": "Asia/Kolkata"}
    assert client.post("/push/subscribe", json=sub, headers=h).status_code == 503
    monkeypatch.setenv("VAPID_PUBLIC_KEY", "pub")
    monkeypatch.setenv("VAPID_PRIVATE_KEY", "priv")
    cfg = client.get("/push/config", headers=h).json()
    assert cfg["enabled"] and cfg["publicKey"] == "pub" and cfg["devices"] == 0
    assert client.post("/push/subscribe", json={**sub, "endpoint": "http://insecure.example.com/abcdefghijk"}, headers=h).status_code == 422
    assert client.post("/push/subscribe", json=sub, headers=h).json() == {"subscribed": True}
    me = client.get("/me", headers=h).json()
    assert me["settings"]["notifications"] is True and me["settings"]["tz"] == "Asia/Kolkata"
    monkeypatch.setattr(push, "send", lambda s, kind: "ok")
    assert client.post("/push/test", headers=h).json() == {"sent": 1}
    assert client.put("/me/settings", json={"remindersTime": "25:99"}, headers=h).status_code == 400
    assert client.put("/me/settings", json={"remindersTime": "07:30", "weeklyRecap": True}, headers=h).status_code == 200
    assert client.post("/push/unsubscribe", json={}, headers=h).json() == {"subscribed": False}
    assert client.get("/me", headers=h).json()["settings"]["notifications"] is False
    assert client.post("/push/test", headers=h).status_code == 400


def test_reminder_job_nudges_only_when_nothing_logged_and_only_once(client, monkeypatch):
    monkeypatch.setenv("LABELS_TOKEN", "s3cret")
    monkeypatch.setenv("VAPID_PUBLIC_KEY", "pub")
    monkeypatch.setenv("VAPID_PRIVATE_KEY", "priv")
    auth = {"Authorization": "Bearer s3cret"}
    assert client.post("/admin/reminders/send").status_code == 401
    quiet, busy = hdr(), hdr()
    sent = []
    monkeypatch.setattr(push, "send", lambda s, kind: sent.append((s.user_id, kind)) or "ok")
    for i, h in enumerate((quiet, busy)):
        client.put("/me/profile", json=PROFILE, headers=h)
        client.post("/push/subscribe", json={"endpoint": f"https://push.example.com/device-number-{i}-abcdef",
                                              "keys": {"p256dh": "k", "auth": "a"}, "tz": "UTC"}, headers=h)
        client.put("/me/settings", json={"remindersTime": "20:00"}, headers=h)
    # "Busy" already logged something today (UTC day, to match the person's UTC clock).
    today_utc = datetime.now(timezone.utc).date().isoformat()
    client.post("/logs", json={"date": today_utc, "slot": "lunch", "label": "Dal", "portion": 1,
                               "nutrients": {"energy": 300, "protein": 12}}, headers=busy)
    fixed = _utc(*datetime.now(timezone.utc).timetuple()[:3], 20, 5)
    monkeypatch.setattr(push, "utcnow", lambda: fixed)
    out = client.post("/admin/reminders/send", headers=auth).json()
    assert out["sent"] == 1 and out["skippedAlreadyLogged"] == 1
    assert [k for _, k in sent] == ["daily"]
    # A second run in the same window sends nothing more.
    assert client.post("/admin/reminders/send", headers=auth).json()["sent"] == 0


def test_expired_push_subscriptions_are_removed(client, monkeypatch):
    h = hdr()
    monkeypatch.setenv("VAPID_PUBLIC_KEY", "pub")
    monkeypatch.setenv("VAPID_PRIVATE_KEY", "priv")
    client.put("/me/profile", json=PROFILE, headers=h)
    client.post("/push/subscribe", json={"endpoint": "https://push.example.com/expired-device-abcdef",
                                          "keys": {"p256dh": "k", "auth": "a"}}, headers=h)
    monkeypatch.setattr(push, "send", lambda s, kind: "gone")
    assert client.post("/push/test", headers=h).json() == {"sent": 0}
    assert client.get("/push/config", headers=h).json()["devices"] == 0


def test_free_trial_once_per_signed_in_account(client, monkeypatch):
    from app import auth, billing

    monkeypatch.setenv("TRIAL_DAYS", "7")
    client.cookies.clear()
    assert client.post("/billing/trial").status_code == 401  # guests can't start one
    monkeypatch.setattr(auth, "verify_google_token", lambda cred: fake_claims(sub="trial-sub", email="trial@example.com"))
    client.post("/auth/google", json={"credential": "x" * 30})
    b = client.get("/billing").json()
    assert b["plan"] == "free" and b["trial"]["available"] and b["trial"]["days"] == 7
    r = client.post("/billing/trial")
    assert r.status_code == 200
    b = client.get("/billing").json()
    assert b["plan"] == "pro" and b["trial"]["active"] and b["trial"]["until"] and not b["trial"]["available"]
    assert b["limits"]["ownRecipes"] is None
    assert client.post("/billing/trial").status_code == 400  # already on Pro
    # Once it ends, it can't be started again.
    from sqlmodel import Session, select
    from app import db
    with Session(db.engine) as s:
        u = s.exec(select(db.User).where(db.User.google_sub == "trial-sub")).one()
        u.trial_until = 1
        s.add(u)
        s.commit()
    b = client.get("/billing").json()
    assert b["plan"] == "free" and not b["trial"]["available"]
    assert client.post("/billing/trial").status_code == 400
    monkeypatch.setenv("TRIAL_DAYS", "0")
    assert billing.trial_days() == 0


def test_plan_start_date_must_be_reasonable_and_products_with_photos_come_first(client):
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    assert client.post("/plan/generate", json={"start": "2020-01-01"}, headers=h).status_code == 400
    assert client.post("/plan/generate", json={"start": date.today().isoformat()}, headers=h).status_code == 200
    items = client.get("/products", headers=h).json()["products"]
    flags = [bool(p["imageUrl"]) for p in items]
    assert flags == sorted(flags, reverse=True)  # all with photos, then all without
def test_day_portion_keeps_protein_near_estimate():
    from app.planner import day_portion

    t = {"protein": {"value": 90}, "energy": {"value": 2900}}
    # Protein-dense meals (60 g, 800 kcal/day): energy wants 3.6 servings, but protein caps it near the estimate.
    dense = [{"perServing": {"protein": 20, "energy": 270}}] * 3
    f = day_portion(dense, t, 1.0)
    assert 90 <= f * 60 <= 90 * 1.15 + 15, f
    # Light meals: protein floor still wins.
    light = [{"perServing": {"protein": 16, "energy": 500}}] * 3
    assert day_portion(light, t, 1.0) * 48 >= 90
    # Very protein-rich meals shrink below one serving, but not below a real meal.
    rich = [{"perServing": {"protein": 45, "energy": 500}}] * 3
    assert 0.75 <= day_portion(rich, t, 1.0) < 1
def test_bananas_are_counted_not_weighed():
    from app.grocery import pieces_for

    assert pieces_for("banana", 640) == {"count": 6, "label": "bananas"}
    assert pieces_for("banana", 50) == {"count": 1, "label": "banana"}
    assert pieces_for("onion", 300) is None


def test_protein_powder_counts_and_resizes_plan(client):
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    today = date.today().isoformat()
    base = client.get(f"/today?date={today}", headers=h).json()
    assert base["powderProtein"] == 0
    bad = {"product": "Whey X", "nutrient": "protein", "amount": 400, "unit": "g", "scoops": 1, "schedule": "Daily", "startDate": today}
    assert client.post("/supplements", json=bad, headers=h).status_code == 400   # label value, not a scoop
    bad2 = {**bad, "amount": 24, "unit": "mg"}
    assert client.post("/supplements", json=bad2, headers=h).status_code == 400
    ok = {**bad, "amount": 24, "scoops": 2}
    r = client.post("/supplements", json=ok, headers=h)
    assert r.status_code == 200 and r.json()["scoops"] == 2
    t = client.get(f"/today?date={today}", headers=h).json()
    assert t["powderProtein"] == 48 and t["consumed"].get("protein", 0) >= 48
    plan = client.post("/plan/generate", json={"start": today}, headers=h).json()
    assert all(d["powderProtein"] == 48 for d in plan["days"])
    # Stopping it removes it
    sid = r.json()["id"]
    client.put(f"/supplements/{sid}", json={**ok, "stopDate": "2000-01-01", "startDate": "1999-01-01"}, headers=h)
    assert client.get(f"/today?date={today}", headers=h).json()["powderProtein"] == 0


def test_mens_health_checklist(client):
    h = hdr()
    client.put("/me/profile", json={**PROFILE, "refGroup": "man", "weightKg": 70, "heightCm": 175}, headers=h)
    today = date.today().isoformat()
    r = client.get("/mens-health", params={"end": today}, headers=h).json()
    assert r["isMan"] is True and r["loggedDays"] == 0
    codes = {i["code"]: i for i in r["checklist"]}
    assert set(codes) == {"energy", "fat", "protein", "zinc", "b12", "vitd"}
    assert codes["energy"]["status"] == "no data"
    assert codes["b12"]["status"] == "may need attention" and codes["b12"]["action"] == "b12"
    assert codes["vitd"]["status"] == "check with a test"  # never flagged from food logs alone
    assert any(t["name"] == "Total testosterone" for t in r["bloodTests"])
    assert {n["code"] for n in r["nutrients"]} >= {"zinc", "fat", "vitd", "b12", "magnesium", "protein", "energy"}
    client.post("/supplements", json={"product": "My B12", "nutrient": "b12", "amount": 1, "unit": "tablet",
                                      "schedule": "daily", "startDate": today}, headers=h)
    client.post("/supplements", json={"product": "My D3", "nutrient": "vitd", "amount": 1, "unit": "tablet",
                                      "schedule": "weekly", "startDate": today}, headers=h)
    r2 = {i["code"]: i for i in client.get("/mens-health", params={"end": today}, headers=h).json()["checklist"]}
    assert r2["b12"]["status"] == "on track" and r2["vitd"]["status"] == "on track"


def test_mens_health_reads_logged_days(client):
    h = hdr()
    client.put("/me/profile", json={**PROFILE, "refGroup": "man"}, headers=h)
    start = date.today() - timedelta(days=3)
    client.post("/plan/generate", json={"start": start.isoformat()}, headers=h)
    client.post("/plan/accept", headers=h)
    for i in range(3):
        d = (start + timedelta(days=i)).isoformat()
        for m in client.get("/today", params={"date": d}, headers=h).json()["meals"]:
            client.post(f"/plan/meals/{m['id']}/log", json={"status": "eaten"}, headers=h)
    r = client.get("/mens-health", params={"end": date.today().isoformat()}, headers=h).json()
    assert r["loggedDays"] == 3 and r["enoughData"] is True
    statuses = {i["code"]: i["status"] for i in r["checklist"]}
    assert statuses["energy"] in {"on track", "getting there", "may need attention"}
    assert statuses["fat"] in {"on track", "getting there", "may need attention"}


def test_widget_token_reads_today_and_can_be_replaced_or_turned_off(client):
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    assert client.get("/me/widget", headers=h).json()["enabled"] is False
    assert client.get("/widget/today").status_code == 401
    assert client.get("/widget/today", headers={"Authorization": "Bearer ppw_nope"}).status_code == 401

    tok = client.post("/me/widget/token", headers=h).json()["token"]
    assert tok.startswith("ppw_")
    assert client.get("/me/widget", headers=h).json()["enabled"] is True
    w = {"Authorization": f"Bearer {tok}"}
    tz = "Asia/Kolkata"
    d = client.get("/widget/today", params={"tz": tz}, headers=w)
    assert d.status_code == 200 and d.headers["cache-control"] == "no-store"
    body = d.json()
    assert body["name"] == "Asha" and body["nutrients"]["protein"]["target"] > 0
    assert body["nutrients"]["protein"]["eaten"] == 0 and body["meals"]["logged"] == 0

    # Logging shows up in the widget (widget uses the user's local date)
    if not body["meals"]["planned"]:
        client.post("/plan/generate", json={"start": body["date"]}, headers=h)
    meal = client.get("/today", params={"date": body["date"]}, headers=h).json()["meals"][0]
    client.post(f"/plan/meals/{meal['id']}/log", json={"status": "eaten"}, headers=h)
    body = client.get("/widget/today", params={"tz": tz}, headers=w).json()
    assert body["nutrients"]["protein"]["eaten"] == pytest.approx(meal["recipe"]["perServing"]["protein"], rel=0.02)
    assert body["meals"]["logged"] == 1 and body["nextMeal"]["title"]

    # The token is read-only: it can't be used as an app session
    jar = dict(client.cookies)
    client.cookies.clear()  # other tests may have left a signed-in session cookie
    assert client.get("/me", headers=w).status_code == 401
    client.cookies.update(jar)
    # Export never contains the token hash
    assert "widget_token_hash" not in client.get("/me/export", headers=h).json()["user"]

    tok2 = client.post("/me/widget/token", headers=h).json()["token"]
    assert client.get("/widget/today", headers=w).status_code == 401
    w2 = {"Authorization": f"Bearer {tok2}"}
    assert client.get("/widget/today", headers=w2).status_code == 200
    client.delete("/me/widget/token", headers=h)
    assert client.get("/widget/today", headers=w2).status_code == 401
