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
    "iodizedSalt": "yes", "consent": True,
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
    assert all(p["url"].startswith("https://") and p["imageUrl"].startswith("https://") for p in res["products"])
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
