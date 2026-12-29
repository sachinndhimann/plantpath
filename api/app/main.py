"""PlantPath API.

Identity: until accounts are added, each device sends an anonymous
`X-User-Id` (random UUID kept on the device). Replace with real auth before
launch.
"""
from __future__ import annotations

import hashlib
import logging
import os
import re
import secrets
import uuid
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta, timezone
from typing import Literal, Optional

from fastapi import APIRouter, Cookie, Depends, FastAPI, Header, HTTPException, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlmodel import Session, delete, select

from . import auth, billing, community, community_api, db, direction, labels, privacy, push
from .affiliate import affiliate_url
from .availability import delivery_view
from .data.cities import CITIES, CITY_BY_NAME
from .data import mens_health as MH
from .data.ingredients import INGREDIENTS
from .data.nutrients import EDUCATION, NUTRIENTS, REFERENCES, SAFETY_NOTE
from .data.products import CATEGORIES as PRODUCT_CATEGORIES, CHECKED_AT as PRODUCTS_CHECKED_AT, PRODUCTS, PRODUCTS_BY_ID
from .data.recipes import RECIPES
from .data.staples import GROUPS as STAPLE_GROUPS, STAPLES, STAPLES_BY_ID, CHECKED_AT as STAPLES_CHECKED_AT
from .grocery import build_grocery
from .nutrition import add_nutrients, compute_recipe, rounded, scale_nutrients
from .planner import QUICK_MAX_MIN, _matches_dislike, generate_plan, slots_for, swap_options
from .targets import compute_targets


@asynccontextmanager
async def lifespan(_app: FastAPI):
    db.init_db()
    yield


app = FastAPI(title="PlantPath API", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "http://localhost:3000").split(","),
    allow_methods=["*"], allow_headers=["*"],
)

router = APIRouter()
log = logging.getLogger("plantpath")
API_PREFIX = "/api"  # Vercel routes /api/* to this service with the prefix kept

ID_RE = re.compile(r"^[A-Za-z0-9-]{8,64}$")
Slot = Literal["breakfast", "lunch", "snack", "dinner"]


# ---------------------------------------------------------------- helpers

def current_user(x_user_id: Optional[str] = Header(None), pp_session: Optional[str] = Cookie(None),
                 s: Session = Depends(db.get_session)) -> db.User:
    """Signed-in user from the session cookie, else a guest identified by X-User-Id."""
    uid = auth.session_user_id(pp_session)
    if uid:
        u = s.get(db.User, uid)
        if u:
            return u
        # A valid session for an account this server can't find. On Vercel this happens when
        # no DATABASE_URL is set and the request lands on an instance with its own empty /tmp DB.
        log.warning("Session for missing user %s (database: %s)", uid, db.DATABASE_KIND)
        raise HTTPException(401, "We couldn't load your account. Please sign in again.")
    if not x_user_id:
        raise HTTPException(401, "Please sign in")
    if not auth.ALLOW_GUEST:
        raise HTTPException(401, "Please sign in")
    if not ID_RE.match(x_user_id) or x_user_id.startswith("g-"):
        raise HTTPException(400, "Invalid X-User-Id")
    u = s.get(db.User, x_user_id)
    if u and u.google_sub:
        # A guest id that was linked to a Google account can only be used with a session.
        raise HTTPException(401, "Please sign in")
    if not u:
        u = db.User(id=x_user_id)
        s.add(u)
        s.commit()
        s.refresh(u)
    return u


def parse_date(d: str) -> date:
    try:
        return date.fromisoformat(d)
    except ValueError:
        raise HTTPException(400, "Dates must be YYYY-MM-DD")


def all_recipes(s: Session, user_id: str) -> list[dict]:
    own = s.exec(select(db.UserRecipe).where(db.UserRecipe.user_id == user_id)).all()
    return RECIPES + [r.data for r in own]


def recipe_or_404(s: Session, user_id: str, rid: str) -> dict:
    r = next((x for x in all_recipes(s, user_id) if x["id"] == rid), None)
    if not r:
        raise HTTPException(404, "Recipe not found")
    return r


def recipe_states(s: Session, user_id: str) -> dict[str, db.RecipeState]:
    return {x.recipe_id: x for x in s.exec(select(db.RecipeState).where(db.RecipeState.user_id == user_id)).all()}


def get_state(s: Session, user_id: str, rid: str) -> db.RecipeState:
    st = s.get(db.RecipeState, (user_id, rid))
    if not st:
        st = db.RecipeState(user_id=user_id, recipe_id=rid, subs={})
        s.add(st)
    return st


def recipe_card(r: dict, info: dict, st: Optional[db.RecipeState]) -> dict:
    return {
        "id": r["id"], "title": r["title"], "art": r["art"], "hue": r["hue"], "cuisine": r["cuisine"],
        "slots": r["slots"], "tags": r["tags"], "minutes": r["prepMin"] + r["cookMin"],
        "difficulty": r["difficulty"], "perServing": info["perServing"], "costPerServing": info["costPerServing"],
        "allergens": info["allergens"], "allergyConflicts": info["allergyConflicts"],
        "incomplete": info["incomplete"], "confidence": info["confidence"],
        "saved": bool(st and st.saved), "rating": st.rating if st else None,
        "userCreated": bool(r.get("userCreated")),
    }


def profile_of(u: db.User) -> dict:
    return u.profile or {}


def meal_out(m: db.Meal, recipes_by_id: dict, states: dict, allergies: list[str]) -> dict:
    r = recipes_by_id.get(m.recipe_id or "")
    out = {"id": m.id, "date": m.date, "slot": m.slot, "recipeId": m.recipe_id, "servings": m.servings,
           "status": m.status, "portion": m.portion, "planPortion": m.plan_portion or 1,
           "swapReason": m.swap_reason, "recipe": None}
    if r:
        st = states.get(r["id"])
        info = compute_recipe(r, None, st.subs if st else None, allergies)
        out["recipe"] = recipe_card(r, info, st)
    return out


# ---------------------------------------------------------------- catalogue

@router.get("/health")
def health(billing_check: bool = Query(False, alias="billing")):
    """Add ?billing=1 to see which Razorpay settings are missing or wrong (names only, never values)."""
    out = {"ok": True, "database": db.DATABASE_KIND}
    if billing_check:
        out["billing"] = billing.diagnostics(live=True)
    out["labels"] = {"jobConfigured": bool(labels.job_token()), "visionEnabled": labels.vision_enabled()}
    out["push"] = {"enabled": push.enabled()}
    out["community"] = {"enabled": community.enabled(), "missing": community.missing_settings(),
                        "cdn": bool(os.environ.get("COMMUNITY_MEDIA_URL")), "admins": len(community.admin_emails())}
    if db.EPHEMERAL:
        out["warning"] = ("No DATABASE_URL: data is kept in a temporary file per server instance, "
                          "so accounts and plans can disappear or not be found. Set DATABASE_URL to Postgres.")
    return out


@router.post("/admin/labels/refresh")
def refresh_labels(authorization: Optional[str] = Header(None), force: bool = False, id: Optional[str] = None,
                   s: Session = Depends(db.get_session)):
    """Read nutrition panels for products that lack them. Protected by LABELS_TOKEN (or CRON_SECRET).
    Runs from a scheduled job, not at user request. `id` re-reads one product; `force` ignores the recheck gap."""
    if not labels.job_token():
        raise HTTPException(503, "Set LABELS_TOKEN on the host to enable this job")
    if not labels.token_ok(authorization):
        raise HTTPException(401, "Bad token")
    if id and id not in PRODUCTS_BY_ID:
        raise HTTPException(404, "Product not found")
    done = labels.refresh(s, force=force, only=id)
    return {"visionEnabled": labels.vision_enabled(), "processed": len(done), "results": done}


@router.get("/catalog/ingredients")
def ingredients():
    return sorted(INGREDIENTS.values(), key=lambda i: i["name"])


@router.get("/nutrients")
def nutrients():
    return {"meta": NUTRIENTS, "education": EDUCATION, "references": REFERENCES, "safetyNote": SAFETY_NOTE}


# ---------------------------------------------------------------- profile

class ProfileIn(BaseModel):
    name: str = Field("", max_length=40)
    diet: Literal["omnivore", "vegetarian", "eggetarian", "vegan", "flexitarian", "custom"]
    pace: Literal["explore", "replace", "gradual", "full", "maintain"]
    goals: list[Literal["muscle", "fatloss", "maintain", "nutrition", "consistency"]] = []
    ageRange: Literal["18-29", "30-44", "45-59", "60+"] = "30-44"
    refGroup: Literal["woman", "man"] = "woman"
    heightCm: Optional[float] = Field(None, gt=90, lt=250)
    weightKg: Optional[float] = Field(None, gt=25, lt=300)
    activity: Literal["low", "moderate", "high"] = "moderate"
    mealsPerDay: Literal[3, 4] = 3
    cookTime: Literal["quick", "normal", "relaxed"] = "normal"
    weeklyBudget: int = Field(1200, ge=0, le=100000)
    household: int = Field(1, ge=1, le=12)
    cuisines: list[str] = []
    dislikes: list[str] = []
    allergies: list[Literal["peanut", "soy", "gluten", "tree-nut", "sesame", "mustard"]] = []
    iodizedSalt: Literal["yes", "no", "unsure"] = "unsure"
    consent: bool
    adult: bool = False  # I am 18 or older


@router.get("/me")
def me(u: db.User = Depends(current_user)):
    return {"profile": u.profile, "settings": u.settings or {}, "planStart": u.plan_start,
            "planAcceptedAt": u.plan_accepted_at, "createdAt": u.created_at,
            "account": ({"email": u.email, "name": u.display_name, "picture": u.picture} if u.google_sub else None),
            "plan": "pro" if billing.is_pro(u) else "free",
            "privacy": {"version": privacy.VERSION, "acceptedVersion": (u.profile or {}).get("consentVersion"),
                        "contact": privacy.contact()}}


@router.get("/privacy")
def privacy_notice():
    return privacy.notice()


@router.put("/me/profile")
def put_profile(body: ProfileIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    if not body.consent:
        raise HTTPException(400, "Consent is needed to store your profile")
    if not body.adult:
        raise HTTPException(400, "PlantPath is for people aged 18 and over")
    data = body.model_dump(exclude={"consent", "adult"})
    old = u.profile or {}
    same = old.get("consentVersion") == privacy.VERSION
    data["consentAt"] = old.get("consentAt") if same and old.get("consentAt") else db.now_iso()
    data["consentVersion"] = privacy.VERSION
    data["adultConfirmed"] = True
    u.profile = data
    s.add(u)
    s.commit()
    return {"profile": u.profile}


class SettingsIn(BaseModel):
    notifications: Optional[bool] = None
    weightTracking: Optional[bool] = None
    remindersTime: Optional[str] = None  # "HH:MM" local time for the daily nudge
    weeklyRecap: Optional[bool] = None  # Sunday evening nudge
    tz: Optional[str] = None  # IANA name from the device, e.g. "Asia/Kolkata"
    city: Optional[str] = None  # a name from /cities; "" clears it
    startLevel: Optional[direction.PlantLevel] = None  # where they started from, in their own words


@router.get("/cities")
def cities():
    return {"cities": CITIES}


@router.put("/me/settings")
def put_settings(body: SettingsIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    if body.city and body.city not in CITY_BY_NAME:
        raise HTTPException(400, "Pick a city from the list")
    if body.remindersTime is not None and not push.TIME_RX.match(body.remindersTime):
        raise HTTPException(400, "Use a time like 20:00")
    if body.tz is not None:
        body.tz = push.valid_tz(body.tz)
    settings = {**(u.settings or {}), **body.model_dump(exclude_none=True, exclude={"city"})}
    if body.city is not None:
        if body.city:
            settings["city"] = body.city
        else:
            settings.pop("city", None)
    u.settings = settings
    s.add(u)
    s.commit()
    return u.settings


@router.get("/me/targets")
def get_targets(u: db.User = Depends(current_user)):
    return compute_targets(u.profile, u.target_overrides)


class TargetsIn(BaseModel):
    overrides: dict[str, Optional[float]]


@router.put("/me/targets")
def put_targets(body: TargetsIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    u.target_overrides = {k: v for k, v in body.overrides.items() if k in NUTRIENTS and v}
    s.add(u)
    s.commit()
    return compute_targets(u.profile, u.target_overrides)


@router.get("/me/export")
def export(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    out = {"user": u.model_dump(exclude={"widget_token_hash"}), "exportedAt": db.now_iso()}
    for t in db.USER_TABLES:
        out[t.__tablename__] = [x.model_dump() for x in s.exec(select(t).where(t.user_id == u.id)).all()]
    return out


@router.delete("/me")
def delete_me(response: Response, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    _delete_user_data(s, u.id)
    s.delete(u)
    s.commit()
    auth.clear_session(response)
    return {"deleted": True}


@router.post("/me/consent/withdraw")
def withdraw_consent(response: Response, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    """Withdrawing consent stops all processing, which for PlantPath means erasing the data."""
    _delete_user_data(s, u.id)
    s.delete(u)
    s.commit()
    auth.clear_session(response)
    return {"withdrawn": True, "deleted": True}


def _delete_user_data(s: Session, user_id: str) -> None:
    community_api.purge_user(s, user_id)
    for t in db.USER_TABLES:
        s.exec(delete(t).where(t.user_id == user_id))


# ---------------------------------------------------------------- auth

@router.get("/auth/config")
def auth_config():
    return {"googleClientId": auth.GOOGLE_CLIENT_ID or None, "guestAllowed": auth.ALLOW_GUEST}


class GoogleIn(BaseModel):
    credential: str = Field(min_length=20, max_length=5000)
    guestId: Optional[str] = None  # carry a guest's data into a brand-new account


@router.post("/auth/google")
def auth_google(body: GoogleIn, response: Response, s: Session = Depends(db.get_session)):
    try:
        claims = auth.verify_google_token(body.credential)
    except auth.AuthError as e:
        raise HTTPException(401, str(e))
    sub = claims["sub"]
    u = s.exec(select(db.User).where(db.User.google_sub == sub)).first()
    migrated = False
    if not u:
        u = db.User(id=auth.new_user_id(), google_sub=sub)
        guest = s.get(db.User, body.guestId) if body.guestId and ID_RE.match(body.guestId) else None
        if guest and not guest.google_sub:
            # Move the guest's profile and data into the new account.
            u.profile, u.target_overrides, u.settings = guest.profile, guest.target_overrides, guest.settings
            u.plan_start, u.plan_accepted_at = guest.plan_start, guest.plan_accepted_at
            s.add(u)
            s.flush()
            for t in db.USER_TABLES:
                for row in s.exec(select(t).where(t.user_id == guest.id)).all():
                    row.user_id = u.id
                    s.add(row)
            s.flush()
            s.delete(guest)
            migrated = True
    u.email = claims.get("email")
    u.display_name = claims.get("name")
    u.picture = claims.get("picture")
    u.last_login_at = db.now_iso()
    s.add(u)
    s.commit()
    auth.issue_session(response, u.id)
    return {"ok": True, "migratedGuestData": migrated, "hasProfile": u.profile is not None}


@router.post("/auth/logout")
def auth_logout(response: Response):
    auth.clear_session(response)
    return {"ok": True}


# ---------------------------------------------------------------- recipes

@router.get("/recipes")
def list_recipes(q: str = "", slot: Optional[Slot] = None, tag: str = "", cuisine: str = "",
                 maxMin: Optional[int] = None, saved: bool = False,
                 u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    states = recipe_states(s, u.id)
    allergies = profile_of(u).get("allergies", [])
    out = []
    ql = q.strip().lower()
    for r in all_recipes(s, u.id):
        st = states.get(r["id"])
        if slot and slot not in r["slots"]:
            continue
        if tag and tag not in r["tags"]:
            continue
        if cuisine and cuisine != r["cuisine"]:
            continue
        if maxMin and r["prepMin"] + r["cookMin"] > maxMin:
            continue
        if saved and not (st and st.saved):
            continue
        if ql:
            names = " ".join(INGREDIENTS.get(i["id"], {}).get("name", i["id"]) for i in r["ingredients"])
            if ql not in (r["title"] + " " + r["cuisine"] + " " + " ".join(r["tags"]) + " " + names).lower():
                continue
        out.append(recipe_card(r, compute_recipe(r, None, st.subs if st else None, allergies), st))
    return out


@router.get("/recipes/{rid}")
def recipe_detail(rid: str, servings: Optional[float] = Query(None, gt=0, le=50),
                  u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    r = recipe_or_404(s, u.id, rid)
    st = s.get(db.RecipeState, (u.id, rid))
    info = compute_recipe(r, servings, st.subs if st else None, profile_of(u).get("allergies", []))
    pantry = {p.ingredient_id: p.state for p in s.exec(select(db.Pantry).where(db.Pantry.user_id == u.id)).all()}
    for row in info["ingredients"]:
        row["pantry"] = pantry.get(row["id"])
    return {**r, **info, "baseServings": r["servings"], "saved": bool(st and st.saved),
            "rating": st.rating if st else None, "cooked": st.cooked if st else 0,
            "subsApplied": (st.subs if st else {})}


class SubIn(BaseModel):
    original: str
    replacement: Optional[str] = None


@router.put("/recipes/{rid}/subs")
def set_sub(rid: str, body: SubIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    r = recipe_or_404(s, u.id, rid)
    if body.original not in {i["id"] for i in r["ingredients"]}:
        raise HTTPException(400, "Ingredient not in recipe")
    if body.replacement and body.replacement not in INGREDIENTS.get(body.original, {}).get("subs", []):
        raise HTTPException(400, "Not an allowed substitute")
    st = get_state(s, u.id, rid)
    subs = dict(st.subs or {})
    if body.replacement and body.replacement != body.original:
        subs[body.original] = body.replacement
    else:
        subs.pop(body.original, None)
    st.subs = subs
    s.add(st)
    s.commit()
    return {"subs": subs}


class StateIn(BaseModel):
    saved: Optional[bool] = None
    rating: Optional[int] = Field(None, ge=1, le=5)
    cooked: Optional[bool] = None


@router.put("/recipes/{rid}/state")
def set_state(rid: str, body: StateIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    recipe_or_404(s, u.id, rid)
    st = get_state(s, u.id, rid)
    if body.saved is not None:
        st.saved = body.saved
    if body.rating is not None:
        st.rating = body.rating
    if body.cooked:
        st.cooked += 1
    s.add(st)
    s.commit()
    return {"saved": st.saved, "rating": st.rating, "cooked": st.cooked}


class RecipeIngIn(BaseModel):
    id: str
    amount: float = Field(gt=0, le=10000)
    optional: bool = False


class RecipeIn(BaseModel):
    title: str = Field(min_length=2, max_length=80)
    cuisine: str = "Home-style"
    slots: list[Slot] = Field(min_length=1)
    tags: list[str] = []
    servings: int = Field(2, ge=1, le=20)
    prepMin: int = Field(10, ge=0, le=600)
    cookMin: int = Field(20, ge=0, le=600)
    difficulty: Literal["Easy", "Medium", "Involved"] = "Easy"
    equipment: list[str] = []
    ingredients: list[RecipeIngIn] = Field(min_length=1)
    steps: list[str] = Field(min_length=1)
    source: str = "Your recipe"


def _recipe_data(rid: str, body: RecipeIn) -> dict:
    for i in body.ingredients:
        if i.id not in INGREDIENTS:
            raise HTTPException(400, f"Unknown ingredient {i.id}")
    d = body.model_dump()
    d.update(id=rid, art="bowl", hue="#C9A86A", userCreated=True,
             steps=[{"text": t} for t in body.steps if t.strip()])
    return d


def _check_own_recipe_limit(s: Session, u: db.User) -> None:
    limit = billing.own_recipe_limit(u)
    if limit is None:
        return
    have = len(s.exec(select(db.UserRecipe.id).where(db.UserRecipe.user_id == u.id)).all())
    if have >= limit:
        raise HTTPException(402, billing.pro_required(
            "recipes", f"Free accounts can keep {limit} of their own recipes. PlantPath Pro removes the limit, "
                       "or you can delete one to make room."))


@router.post("/recipes")
def create_recipe(body: RecipeIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    _check_own_recipe_limit(s, u)
    rid = "u-" + uuid.uuid4().hex[:10]
    s.add(db.UserRecipe(id=rid, user_id=u.id, data=_recipe_data(rid, body)))
    s.commit()
    return {"id": rid}


@router.put("/recipes/{rid}")
def update_recipe(rid: str, body: RecipeIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    row = s.get(db.UserRecipe, rid)
    if not row or row.user_id != u.id:
        raise HTTPException(403, "You can only edit your own recipes. Duplicate this one to edit it.")
    row.data = _recipe_data(rid, body)
    s.add(row)
    s.commit()
    return {"id": rid}


@router.post("/recipes/{rid}/duplicate")
def duplicate_recipe(rid: str, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    r = recipe_or_404(s, u.id, rid)
    _check_own_recipe_limit(s, u)
    nid = "u-" + uuid.uuid4().hex[:10]
    data = {**r, "id": nid, "title": f"{r['title']} (my version)", "userCreated": True,
            "source": f"Adapted from {r['source']}"}
    s.add(db.UserRecipe(id=nid, user_id=u.id, data=data))
    s.commit()
    return {"id": nid}


class AddGroceryIn(BaseModel):
    servings: float = Field(gt=0, le=50)


@router.post("/recipes/{rid}/grocery")
def recipe_to_grocery(rid: str, body: AddGroceryIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    """Add ingredients the user doesn't already have to the grocery list."""
    r = recipe_or_404(s, u.id, rid)
    st = s.get(db.RecipeState, (u.id, rid))
    info = compute_recipe(r, body.servings, st.subs if st else None)
    pantry = {p.ingredient_id: p.state for p in s.exec(select(db.Pantry).where(db.Pantry.user_id == u.id)).all()}
    added = []
    for row in info["ingredients"]:
        if row["optional"] or pantry.get(row["id"]) == "have" or row["id"] not in INGREDIENTS:
            continue
        s.add(db.CustomItem(user_id=u.id, name=row["name"], ingredient_id=row["id"], amount=row["amount"],
                            from_recipe=r["title"]))
        added.append(row["name"])
    s.commit()
    return {"added": added}


class ReportIn(BaseModel):
    kind: Literal["recipe", "product", "nutrient"]
    targetId: str = Field(max_length=80)
    text: str = Field(min_length=3, max_length=1000)


@router.post("/reports")
def report(body: ReportIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    s.add(db.Report(user_id=u.id, kind=body.kind, target_id=body.targetId, text=body.text))
    s.commit()
    return {"ok": True}


# ---------------------------------------------------------------- plan

def _plan_meals(s: Session, u: db.User) -> list[db.Meal]:
    if not u.plan_start:
        return []
    start = parse_date(u.plan_start)
    end = (start + timedelta(days=6)).isoformat()
    return list(s.exec(select(db.Meal).where(db.Meal.user_id == u.id, db.Meal.date >= u.plan_start,
                                             db.Meal.date <= end).order_by(db.Meal.date, db.Meal.id)).all())


class GenerateIn(BaseModel):
    start: str
    keepLogged: bool = True


@router.post("/plan/generate")
def plan_generate(body: GenerateIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    if not u.profile:
        raise HTTPException(400, "Complete onboarding first")
    start = parse_date(body.start)
    if start < date.today() - timedelta(days=14) or start > date.today() + timedelta(days=366):
        raise HTTPException(400, "Pick a start date between two weeks ago and a year from now.")
    end = (start + timedelta(days=6)).isoformat()
    existing = s.exec(select(db.Meal).where(db.Meal.user_id == u.id, db.Meal.date >= start.isoformat(),
                                            db.Meal.date <= end)).all()
    logged = {(m.date, m.slot) for m in existing if m.status != "planned"} if body.keepLogged else set()
    for m in existing:
        if (m.date, m.slot) not in logged:
            s.delete(m)
    seed = f"{u.id}:{start.isoformat()}:{len(existing)}"
    targets = compute_targets(u.profile, u.target_overrides)
    powder = powder_grams(list(s.exec(select(db.Supplement).where(db.Supplement.user_id == u.id)).all()), start.isoformat())
    if powder:
        # Portions only need to cover the rest of the protein estimate (never less than half of it).
        pt = targets["protein"]
        targets = {**targets, "protein": {**pt, "value": max(round(pt["value"] * 0.5), round(pt["value"] - powder))}}
    for m in generate_plan(u.profile, all_recipes(s, u.id), start, seed, targets):
        if (m["date"], m["slot"]) in logged:
            continue
        s.add(db.Meal(user_id=u.id, date=m["date"], slot=m["slot"], recipe_id=m["recipeId"],
                      servings=m["servings"], status="planned", portion=1, plan_portion=m.get("planPortion")))
    u.plan_start = start.isoformat()
    u.plan_accepted_at = None
    s.add(u)
    s.commit()
    return get_plan(u, s)


def _eat_portion(m: dict) -> float:
    """Servings counted for a meal: what was logged, else the planned portion."""
    return m["portion"] if m["status"] in ("eaten", "partial", "other") else m["planPortion"]


@router.get("/plan")
def get_plan(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    meals = _plan_meals(s, u)
    recipes_by_id = {r["id"]: r for r in all_recipes(s, u.id)}
    states = recipe_states(s, u.id)
    allergies = profile_of(u).get("allergies", [])
    out = [meal_out(m, recipes_by_id, states, allergies) for m in meals]
    days: dict[str, dict] = {}
    week_cost = 0.0
    for m in out:
        d = days.setdefault(m["date"], {"date": m["date"], "planned": {}, "cost": 0.0})
        if m["recipe"] and m["status"] != "skipped":
            d["planned"] = add_nutrients(d["planned"], scale_nutrients(m["recipe"]["perServing"], _eat_portion(m)))
            cost = m["recipe"]["costPerServing"] * m["servings"]
            d["cost"] += cost
            week_cost += cost
    sups = list(s.exec(select(db.Supplement).where(db.Supplement.user_id == u.id)).all())
    for d in days.values():
        d["planned"] = rounded(d["planned"])
        d["cost"] = round(d["cost"])
        d["powderProtein"] = powder_grams(sups, d["date"])
    p = profile_of(u)
    return {"start": u.plan_start, "acceptedAt": u.plan_accepted_at, "meals": out,
            "days": list(days.values()), "weekCost": round(week_cost),
            "weeklyBudget": (p.get("weeklyBudget") or 0) * max(1, p.get("household", 1)),
            "household": p.get("household", 1), "slots": slots_for(p) if p else []}


@router.post("/plan/accept")
def plan_accept(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    u.plan_accepted_at = db.now_iso()
    s.add(u)
    s.commit()
    return {"acceptedAt": u.plan_accepted_at}


def _meal_or_404(s: Session, u: db.User, mid: int) -> db.Meal:
    m = s.get(db.Meal, mid)
    if not m or m.user_id != u.id:
        raise HTTPException(404, "Meal not found")
    return m


@router.get("/plan/meals/{mid}/swaps")
def meal_swaps(mid: int, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    m = _meal_or_404(s, u, mid)
    return swap_options(all_recipes(s, u.id), profile_of(u), m.slot, m.recipe_id)


class SwapIn(BaseModel):
    recipeId: Optional[str] = None  # None = "I'll have my own meal"
    reason: str = Field("", max_length=80)


@router.post("/plan/meals/{mid}/swap")
def meal_swap(mid: int, body: SwapIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    m = _meal_or_404(s, u, mid)
    if body.recipeId:
        recipe_or_404(s, u.id, body.recipeId)
        if not m.servings:
            m.servings = profile_of(u).get("household", 1)
    m.recipe_id = body.recipeId
    m.swap_reason = body.reason or None
    m.status, m.portion = "planned", 1
    _clear_meal_log(s, u, m)
    s.add(m)
    s.commit()
    return {"ok": True}


class MealPatch(BaseModel):
    servings: Optional[float] = Field(None, gt=0, le=20)
    recipeId: Optional[str] = None
    date: Optional[str] = None
    slot: Optional[Slot] = None


@router.patch("/plan/meals/{mid}")
def meal_patch(mid: int, body: MealPatch, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    m = _meal_or_404(s, u, mid)
    if body.servings is not None:
        m.servings = body.servings
    s.add(m)
    s.commit()
    return {"ok": True}


class AddToPlanIn(BaseModel):
    recipeId: str
    date: str
    slot: Slot
    servings: float = Field(1, gt=0, le=20)


@router.post("/plan/add")
def plan_add(body: AddToPlanIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    recipe_or_404(s, u.id, body.recipeId)
    parse_date(body.date)
    m = s.exec(select(db.Meal).where(db.Meal.user_id == u.id, db.Meal.date == body.date,
                                     db.Meal.slot == body.slot)).first()
    if m:
        _clear_meal_log(s, u, m)
        m.recipe_id, m.servings, m.status, m.portion, m.swap_reason = body.recipeId, body.servings, "planned", 1, "Chosen from recipes"
    else:
        m = db.Meal(user_id=u.id, date=body.date, slot=body.slot, recipe_id=body.recipeId, servings=body.servings)
    s.add(m)
    s.commit()
    return {"id": m.id}


def _clear_meal_log(s: Session, u: db.User, m: db.Meal) -> None:
    if m.id is None:
        return
    for lg in s.exec(select(db.Log).where(db.Log.user_id == u.id, db.Log.meal_id == m.id)).all():
        s.delete(lg)


class MealLogIn(BaseModel):
    status: Literal["eaten", "partial", "skipped", "planned"]
    portion: Optional[float] = Field(None, gt=0, le=5)


@router.post("/plan/meals/{mid}/log")
def meal_log(mid: int, body: MealLogIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    """Record what was actually eaten. Consumed nutrition comes from this log, not the plan."""
    m = _meal_or_404(s, u, mid)
    _clear_meal_log(s, u, m)
    m.status = body.status
    m.portion = body.portion or (0.5 if body.status == "partial" else 1)
    if body.status in ("eaten", "partial") and m.recipe_id:
        r = recipe_or_404(s, u.id, m.recipe_id)
        st = s.get(db.RecipeState, (u.id, r["id"]))
        per = compute_recipe(r, None, st.subs if st else None)["perServing"]
        s.add(db.Log(user_id=u.id, date=m.date, slot=m.slot, meal_id=m.id, recipe_id=r["id"], label=r["title"],
                     portion=m.portion, plant=True, plant_level="all", nutrients=rounded(scale_nutrients(per, m.portion)),
                     source="Food table estimate"))
    s.add(m)
    s.commit()
    return {"ok": True}


class FreeLogIn(BaseModel):
    date: str
    slot: Slot
    recipeId: Optional[str] = None
    label: str = Field("", max_length=80)
    portion: float = Field(1, gt=0, le=5)
    plant: bool = True
    plantLevel: Optional[direction.PlantLevel] = None  # wins over `plant` when given
    nutrients: dict[str, float] = {}
    mealId: Optional[int] = None  # logging "ate something else" for a planned meal


@router.post("/logs")
def add_log(body: FreeLogIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    parse_date(body.date)
    if body.recipeId:
        r = recipe_or_404(s, u.id, body.recipeId)
        per = compute_recipe(r)["perServing"]
        nutrients, label, source, plant = rounded(scale_nutrients(per, body.portion)), r["title"], "Food table estimate", True
        level = "all"
    else:
        if not body.label.strip():
            raise HTTPException(400, "Give the food a name")
        nutrients = {k: v for k, v in body.nutrients.items() if k in NUTRIENTS and v >= 0}
        label, source, plant = body.label.strip(), "User entry", body.plant
        level = body.plantLevel
        if level:
            plant = level == "all"
    if body.mealId:
        m = _meal_or_404(s, u, body.mealId)
        _clear_meal_log(s, u, m)
        m.status, m.portion = "other", body.portion
        s.add(m)
        s.commit()
    lg = db.Log(user_id=u.id, date=body.date, slot=body.slot, meal_id=body.mealId, recipe_id=body.recipeId,
                label=label, portion=body.portion, plant=plant, plant_level=level, nutrients=nutrients, source=source)
    s.add(lg)
    s.commit()
    s.refresh(lg)
    seen = _direction(s, u, parse_date(body.date))["recent"]
    return {"id": lg.id, "direction": next((r["direction"] for r in seen if r["id"] == lg.id), None)}


@router.delete("/logs/{lid}")
def delete_log(lid: int, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    lg = s.get(db.Log, lid)
    if not lg or lg.user_id != u.id:
        raise HTTPException(404, "Log not found")
    if lg.meal_id:
        m = s.get(db.Meal, lg.meal_id)
        if m:
            m.status, m.portion = "planned", 1
            s.add(m)
    s.delete(lg)
    s.commit()
    return {"ok": True}


# ---------------------------------------------------------------- direction

def _direction(s: Session, u: db.User, end: date) -> dict:
    first, _ = direction.window(end)
    logs = s.exec(select(db.Log).where(db.Log.user_id == u.id, db.Log.date >= first.isoformat(),
                                       db.Log.date <= end.isoformat())).all()
    return direction.summarise(list(logs), end, (u.settings or {}).get("startLevel"))


@router.get("/direction")
def get_direction(end: str, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    """This week's choices against the person's own usual. Free for everyone; never a purity score."""
    return _direction(s, u, parse_date(end))


# ---------------------------------------------------------------- today

def _has_b12_source(s: Session, u: db.User) -> bool:
    sup = s.exec(select(db.Supplement).where(db.Supplement.user_id == u.id, db.Supplement.nutrient == "b12",
                                             db.Supplement.stop_date == None)).first()  # noqa: E711
    return sup is not None


def suggestion_for(consumed: dict, targets: dict, has_b12: bool, logged_any: bool) -> dict:
    """One practical, supportive suggestion. Deterministic rules, educational only."""
    def pct(code):
        t = targets.get(code, {}).get("value") or 0
        return (consumed.get(code, 0) / t) if t else 1

    if not has_b12 and pct("b12") < 0.5:
        return {"nutrient": "b12", "text": "Set up a reliable B12 source: fortified foods or a supplement you already take. You can log it in a minute."}
    if not logged_any:
        return {"nutrient": None, "text": "Log your first meal today and your nutrition summary will fill in."}
    if pct("protein") < 0.7:
        return {"nutrient": "protein", "text": "Protein looks lighter than your estimate today. Roasted chana chaat or a bowl of dal is an easy add."}
    if pct("iron") < 0.6:
        return {"nutrient": "iron", "text": "Pair dal, chana or greens with lemon or tomato, and keep tea away from those meals to help iron absorption."}
    if pct("calcium") < 0.6:
        return {"nutrient": "calcium", "text": "Ragi, calcium-set tofu or fortified soy curd can help with calcium."}
    if pct("ala") < 0.5:
        return {"nutrient": "ala", "text": "A spoon of ground flax on oats or in roti dough adds omega-3 ALA."}
    return {"nutrient": None, "text": "Nicely balanced day. Keep the same rhythm tomorrow."}


@router.get("/today")
def today(d: str = Query(..., alias="date"), u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    parse_date(d)
    return _day_summary(s, u, d)


def _day_summary(s: Session, u: db.User, d: str) -> dict:
    recipes_by_id = {r["id"]: r for r in all_recipes(s, u.id)}
    states = recipe_states(s, u.id)
    allergies = profile_of(u).get("allergies", [])
    meals = [meal_out(m, recipes_by_id, states, allergies) for m in s.exec(
        select(db.Meal).where(db.Meal.user_id == u.id, db.Meal.date == d).order_by(db.Meal.id)).all()]
    order = {"breakfast": 0, "lunch": 1, "snack": 2, "dinner": 3}
    meals.sort(key=lambda m: order[m["slot"]])
    logs = s.exec(select(db.Log).where(db.Log.user_id == u.id, db.Log.date == d)).all()
    consumed: dict = {}
    for lg in logs:
        consumed = add_nutrients(consumed, lg.nutrients)
    powder = powder_grams(list(s.exec(select(db.Supplement).where(db.Supplement.user_id == u.id)).all()), d)
    if powder:
        consumed = add_nutrients(consumed, {"protein": powder})
    planned: dict = {}
    for m in meals:
        if m["recipe"] and m["status"] != "skipped":
            planned = add_nutrients(planned, scale_nutrients(m["recipe"]["perServing"], _eat_portion(m)))
    targets = compute_targets(u.profile, u.target_overrides)
    logged = [m for m in meals if m["status"] != "planned"]
    has_b12 = _has_b12_source(s, u)
    next_meal = next((m for m in meals if m["status"] == "planned"), None)
    return {
        "date": d, "meals": meals,
        "logs": [{"id": lg.id, "slot": lg.slot, "label": lg.label, "portion": lg.portion, "mealId": lg.meal_id,
                  "nutrients": lg.nutrients, "source": lg.source, "plant": lg.plant} for lg in logs],
        "consumed": rounded(consumed), "planned": rounded(planned), "targets": targets, "powderProtein": powder,
        "nextMealId": next_meal["id"] if next_meal else None,
        "recap": {"logged": len(logged), "planned": len(meals),
                  "text": f"You logged {len(logged)} of {len(meals)} planned meals." if meals else "No meals planned for this day yet."},
        "suggestion": suggestion_for(consumed, targets, has_b12, bool(logs)),
        "b12SourceSet": has_b12,
    }


# ---------------------------------------------------------------- Home Screen widget (iPhone, via Scriptable)
# A widget can't use the browser's session cookie, so it gets its own read-only token. Only its sha256 is
# stored; making a new token replaces the old one, and turning it off removes it.

WIDGET_PREFIX = "ppw_"
WIDGET_NUTRIENTS = ("protein", "energy", "fibre", "iron", "calcium")


def _widget_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


@router.get("/me/widget")
def widget_status(u: db.User = Depends(current_user)):
    return {"enabled": bool(u.widget_token_hash), "createdAt": u.widget_token_at}


@router.post("/me/widget/token")
def widget_token(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    """New read-only widget token, shown once. Any earlier token stops working."""
    token = WIDGET_PREFIX + secrets.token_urlsafe(24)
    u.widget_token_hash, u.widget_token_at = _widget_hash(token), db.now_iso()
    s.add(u)
    s.commit()
    return {"token": token, "createdAt": u.widget_token_at}


@router.delete("/me/widget/token")
def widget_revoke(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    u.widget_token_hash = u.widget_token_at = None
    s.add(u)
    s.commit()
    return {"enabled": False}


def widget_user(authorization: Optional[str] = Header(None), s: Session = Depends(db.get_session)) -> db.User:
    token = (authorization or "").removeprefix("Bearer ").strip()
    if not token.startswith(WIDGET_PREFIX) or len(token) > 100:
        raise HTTPException(401, "Add your widget token from PlantPath > Profile > iPhone widget")
    u = s.exec(select(db.User).where(db.User.widget_token_hash == _widget_hash(token))).first()
    if not u:
        raise HTTPException(401, "This widget token was replaced or turned off. Make a new one in Profile.")
    return u


@router.get("/widget/today")
def widget_today(response: Response, tz: Optional[str] = None, u: db.User = Depends(widget_user),
                 s: Session = Depends(db.get_session)):
    """Small, read-only summary of today for a Home Screen widget."""
    response.headers["Cache-Control"] = "no-store"
    zone = push.valid_tz(tz or (u.settings or {}).get("tz"))
    d = push.local_now(datetime.now(timezone.utc), zone).date().isoformat()
    day = _day_summary(s, u, d)
    nutrients = {}
    for code in WIDGET_NUTRIENTS:
        t = day["targets"].get(code, {})
        nutrients[code] = {"eaten": day["consumed"].get(code, 0), "target": t.get("value"), "unit": t.get("unit"),
                           "planned": day["planned"].get(code, 0)}
    nxt = next((m for m in day["meals"] if m["id"] == day["nextMealId"]), None)
    return {
        "date": d, "tz": zone, "name": (profile_of(u).get("name") or "").strip()[:40] or None,
        "nutrients": nutrients,
        "meals": {"logged": day["recap"]["logged"], "planned": day["recap"]["planned"]},
        "nextMeal": {"slot": nxt["slot"], "title": nxt["recipe"]["title"] if nxt["recipe"] else "Your own meal"} if nxt else None,
        "powderProtein": day["powderProtein"],
        "tip": day["suggestion"]["text"],
        "updatedAt": db.now_iso(),
    }


# ---------------------------------------------------------------- push reminders

class SubIn(BaseModel):
    endpoint: str = Field(min_length=20, max_length=1000, pattern=r"^https://")
    keys: dict[str, str]
    tz: Optional[str] = None


@router.get("/push/config")
def push_config(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    n = len(s.exec(select(db.PushSub).where(db.PushSub.user_id == u.id)).all())
    return {"enabled": push.enabled(), "publicKey": push.public_key(), "devices": n}


@router.post("/push/subscribe")
def push_subscribe(body: SubIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    if not push.enabled():
        raise HTTPException(503, "Reminders aren't switched on for this site yet")
    p256dh, auth_key = body.keys.get("p256dh"), body.keys.get("auth")
    if not p256dh or not auth_key:
        raise HTTPException(400, "Incomplete subscription")
    s.merge(db.PushSub(endpoint=body.endpoint, user_id=u.id, p256dh=p256dh, auth=auth_key))
    settings = {**(u.settings or {}), "notifications": True}
    if body.tz:
        settings["tz"] = push.valid_tz(body.tz)
    u.settings = settings
    s.add(u)
    s.commit()
    return {"subscribed": True}


class UnsubIn(BaseModel):
    endpoint: Optional[str] = None


@router.post("/push/unsubscribe")
def push_unsubscribe(body: UnsubIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    for sub in s.exec(select(db.PushSub).where(db.PushSub.user_id == u.id)).all():
        if not body.endpoint or sub.endpoint == body.endpoint:
            s.delete(sub)
    s.commit()
    left = s.exec(select(db.PushSub).where(db.PushSub.user_id == u.id)).first()
    if not left:
        u.settings = {**(u.settings or {}), "notifications": False}
        s.add(u)
        s.commit()
    return {"subscribed": bool(left)}


@router.post("/push/test")
def push_test(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    if not push.enabled():
        raise HTTPException(503, "Reminders aren't switched on for this site yet")
    subs = s.exec(select(db.PushSub).where(db.PushSub.user_id == u.id)).all()
    if not subs:
        raise HTTPException(400, "Turn reminders on first")
    ok = 0
    for sub in subs:
        r = push.send(sub, "test")
        if r == "gone":
            s.delete(sub)
        ok += r == "ok"
    s.commit()
    return {"sent": ok}


@router.post("/admin/reminders/send")
def send_reminders(authorization: Optional[str] = Header(None), s: Session = Depends(db.get_session)):
    """Run every 15 minutes by a scheduled job. Same token as the label job (LABELS_TOKEN or CRON_SECRET)."""
    if not labels.job_token():
        raise HTTPException(503, "Set LABELS_TOKEN on the host to enable this job")
    if not labels.token_ok(authorization):
        raise HTTPException(401, "Bad token")
    if not push.enabled():
        return {"enabled": False, "sent": 0}
    now = push.utcnow()
    sent = skipped = 0
    user_ids = {x.user_id for x in s.exec(select(db.PushSub)).all()}
    for uid in user_ids:
        u = s.get(db.User, uid)
        if not u:
            continue
        settings = u.settings or {}
        kinds = push.due_kinds(now, settings)
        if not kinds:
            continue
        loc_date = push.local_now(now, settings.get("tz")).date().isoformat()
        marks = dict(settings.get("lastReminder") or {})
        subs = s.exec(select(db.PushSub).where(db.PushSub.user_id == uid)).all()
        for kind in kinds:
            if kind == "daily" and s.exec(select(db.Log).where(db.Log.user_id == uid, db.Log.date == loc_date)).first():
                skipped += 1  # already logging today: no nudge
            else:
                for sub in subs:
                    r = push.send(sub, kind)
                    if r == "gone":
                        s.delete(sub)
                    sent += r == "ok"
            marks[kind] = loc_date
        u.settings = {**settings, "lastReminder": marks}
        s.add(u)
        s.commit()
    return {"enabled": True, "people": len(user_ids), "sent": sent, "skippedAlreadyLogged": skipped}


# ---------------------------------------------------------------- what to cook now

STAPLE_CATEGORIES = {"Oils & spices", "Other"}  # oil, spices, salt, jaggery: assumed to be in the kitchen
SLOT_LABEL = {"breakfast": "Breakfast", "lunch": "Lunch", "snack": "Snack", "dinner": "Dinner"}


def slot_for_hour(h: int) -> str:
    return "breakfast" if h < 11 else "lunch" if h < 15 else "snack" if h < 18 else "dinner"


def cook_coverage(r: dict, have: set[str]) -> dict:
    """How much of a recipe's required, non-staple ingredients are on hand (a listed
    substitute counts, and is named)."""
    need = [i for i in r["ingredients"] if not i.get("optional")
            and INGREDIENTS.get(i["id"], {}).get("category") not in STAPLE_CATEGORIES]
    got, missing = 0, []
    for i in need:
        ing = INGREDIENTS.get(i["id"], {})
        if i["id"] in have:
            got += 1
            continue
        sub = next((x for x in ing.get("subs", []) if x in have), None)
        if sub:
            got += 1
            continue
        missing.append({"id": i["id"], "name": ing.get("name", i["id"]).split(" (")[0]})
    return {"total": len(need), "have": got, "missing": missing,
            "coverage": round(got / len(need), 2) if need else 1.0}


@router.get("/cook/now")
def cook_now(hour: Optional[int] = Query(None, ge=0, le=23), have: str = "", use_pantry: bool = Query(True, alias="usePantry"),
             u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    """What could I eat or cook right now? `have` is a comma list of ingredient ids the person picked;
    pantry items they've marked "have" or "purchased" are added unless usePantry=false."""
    if hour is None:  # India time when the client doesn't say
        hour = (datetime.now(timezone.utc) + timedelta(hours=5, minutes=30)).hour
    slot = slot_for_hour(hour)
    picked = {x for x in have.split(",") if x in INGREDIENTS}
    pantry_have = set()
    if use_pantry:
        pantry_have = {p.ingredient_id for p in s.exec(select(db.Pantry).where(db.Pantry.user_id == u.id)).all()
                       if p.state in ("have", "purchased") and p.ingredient_id in INGREDIENTS}
    on_hand = picked | pantry_have
    prof = profile_of(u)
    allergies, dislikes = set(prof.get("allergies", [])), prof.get("dislikes", [])
    quick = prof.get("cookTime") == "quick"
    recipes = all_recipes(s, u.id)
    by_id = {r["id"]: r for r in recipes}
    states = recipe_states(s, u.id)

    # 1) Something already planned for today at this time of day
    plan_meal = None
    today_s = (datetime.now(timezone.utc) + timedelta(hours=5, minutes=30)).date().isoformat()
    for m in s.exec(select(db.Meal).where(db.Meal.user_id == u.id, db.Meal.date == today_s).order_by(db.Meal.id)).all():
        if m.status == "planned" and m.slot == slot and m.recipe_id in by_id:
            plan_meal = meal_out(m, by_id, states, list(allergies))
            break

    ranked = []
    for r in recipes:
        info = compute_recipe(r, None, (states.get(r["id"]).subs if states.get(r["id"]) else None), list(allergies))
        if set(info["allergens"]) & allergies or _matches_dislike(r, dislikes):
            continue
        cov = cook_coverage(r, on_hand)
        mins = r["prepMin"] + r["cookMin"]
        score = cov["coverage"] * 10 + (2 if slot in r["slots"] else 0) + (1 if quick and mins <= QUICK_MAX_MIN else 0) \
            + min(info["perServing"].get("protein", 0), 30) / 100
        ranked.append((score, r, info, cov))
    ranked.sort(key=lambda x: -x[0])
    out = []
    for _, r, info, cov in ranked[:8]:
        st = states.get(r["id"])
        out.append({"recipe": recipe_card(r, info, st), "slotMatch": slot in r["slots"],
                    "coverage": cov["coverage"], "haveCount": cov["have"], "needCount": cov["total"],
                    "missing": cov["missing"], "canCookNow": bool(on_hand) and not cov["missing"]})
    return {"slot": slot, "slotLabel": SLOT_LABEL[slot], "yourPlan": plan_meal,
            "have": [{"id": i, "name": INGREDIENTS[i]["name"].split(" (")[0], "fromPantry": i in pantry_have and i not in picked}
                     for i in sorted(on_hand, key=lambda x: INGREDIENTS[x]["name"])],
            "suggestions": out, "staplesAssumed": "Oil, spices, salt and jaggery are assumed to be in your kitchen."}


# ---------------------------------------------------------------- grocery & pantry

def _grocery(s: Session, u: db.User) -> dict:
    today_s = date.today().isoformat()
    meals = [{"recipeId": m.recipe_id, "status": m.status, "servings": m.servings}
             for m in _plan_meals(s, u) if m.date >= today_s or m.status == "planned"]
    recipes_by_id = {r["id"]: r for r in all_recipes(s, u.id)}
    subs = {k: v.subs for k, v in recipe_states(s, u.id).items() if v.subs}
    pantry = {p.ingredient_id: p.state for p in s.exec(select(db.Pantry).where(db.Pantry.user_id == u.id)).all()}
    g = build_grocery(meals, recipes_by_id, subs, pantry)
    customs = s.exec(select(db.CustomItem).where(db.CustomItem.user_id == u.id)).all()
    # Merge ingredient-linked extras (from "add missing to grocery") into the list
    by_id = {it["ingredientId"]: it for grp in g["groups"] for it in grp["items"]}
    free = []
    for c in customs:
        if c.ingredient_id and c.ingredient_id in INGREDIENTS:
            it = by_id.get(c.ingredient_id)
            if it:
                it["amount"] += round(c.amount or 0)
                if c.from_recipe and c.from_recipe not in it["recipes"]:
                    it["recipes"].append(c.from_recipe)
            else:
                ing = INGREDIENTS[c.ingredient_id]
                it = {"ingredientId": ing["id"], "name": ing["name"], "unit": ing["unit"], "amount": round(c.amount or 0),
                      "category": ing["category"], "optionalOnly": False, "recipes": [c.from_recipe] if c.from_recipe else [],
                      "cost": round(ing["pricePerKg"] * (c.amount or 0) / 1000), "state": pantry.get(ing["id"], "need")}
                by_id[ing["id"]] = it
                grp = next((x for x in g["groups"] if x["category"] == ing["category"]), None)
                if not grp:
                    grp = {"category": ing["category"], "items": []}
                    g["groups"].append(grp)
                grp["items"].append(it)
        else:
            free.append({"id": c.id, "name": c.name, "qty": c.qty, "done": c.done})
    g["custom"] = free
    return g


@router.get("/grocery")
def grocery(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    return _grocery(s, u)


def _pc(it: dict) -> str | None:
    p = it.get("pieces")
    return f"about {p['count']} {p['label']}" if p else None


def _fmt(amount: float, unit: str) -> str:
    if unit == "g":
        return f"{amount / 1000:.2g} kg".replace(".0 ", " ") if amount >= 1000 else f"{round(amount)} g"
    return f"{amount / 1000:.2g} L" if amount >= 1000 else f"{round(amount)} ml"


@router.get("/grocery/text")
def grocery_text(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    g = _grocery(s, u)
    lines = ["PlantPath grocery list", ""]
    for grp in g["groups"]:
        need = [it for it in grp["items"] if it["state"] in ("need", "optional")]
        if need:
            lines.append(grp["category"])
            lines += [f"- {it['name']}: {_pc(it) or _fmt(it['amount'], it['unit'])}" + (" (optional)" if it["state"] == "optional" else "") for it in need]
            lines.append("")
    if g["custom"]:
        lines.append("Other")
        lines += [f"- {c['name']}" + (f": {c['qty']}" if c["qty"] else "") for c in g["custom"] if not c["done"]]
    return {"text": "\n".join(lines).strip()}


class PantryIn(BaseModel):
    state: Literal["have", "need", "purchased", "optional"]


@router.put("/pantry/{iid}")
def set_pantry(iid: str, body: PantryIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    if iid not in INGREDIENTS:
        raise HTTPException(404, "Unknown ingredient")
    p = s.get(db.Pantry, (u.id, iid)) or db.Pantry(user_id=u.id, ingredient_id=iid)
    p.state = body.state
    s.add(p)
    s.commit()
    return {"state": p.state}


class CustomIn(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    qty: str = Field("", max_length=30)


@router.post("/grocery/custom")
def add_custom(body: CustomIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    c = db.CustomItem(user_id=u.id, name=body.name.strip(), qty=body.qty.strip())
    s.add(c)
    s.commit()
    return {"id": c.id}


class CustomPatch(BaseModel):
    done: bool


@router.patch("/grocery/custom/{cid}")
def patch_custom(cid: int, body: CustomPatch, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    c = s.get(db.CustomItem, cid)
    if not c or c.user_id != u.id:
        raise HTTPException(404, "Item not found")
    c.done = body.done
    s.add(c)
    s.commit()
    return {"ok": True}


@router.delete("/grocery/custom/{cid}")
def delete_custom(cid: int, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    c = s.get(db.CustomItem, cid)
    if not c or c.user_id != u.id:
        raise HTTPException(404, "Item not found")
    s.delete(c)
    s.commit()
    return {"ok": True}


@router.post("/grocery/clear-extras")
def clear_extras(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    s.exec(delete(db.CustomItem).where(db.CustomItem.user_id == u.id, db.CustomItem.ingredient_id != None))  # noqa: E711
    s.commit()
    return {"ok": True}


# ---------------------------------------------------------------- products

def product_out(p: dict, saved: set[str], city: str | None = None, facts: dict | None = None) -> dict:
    p = labels.merged(p, (facts or {}).get(p["id"]))
    prot = p["per100"].get("protein")
    unit_factor = p["packSize"] / 100 if p["packSize"] and p["packUnit"] in ("g", "ml") else None
    protein_per_100rs = round(prot * unit_factor / p["price"] * 100, 1) if prot and unit_factor else None
    serving_protein = round(prot * p["servingSize"] / 100, 1) if prot and p["servingSize"] else None
    url, is_aff = affiliate_url(p["url"], p["id"])
    where = []
    for w in p["where"]:
        if w.get("url"):
            wurl, waff = affiliate_url(w["url"], p["id"] if w["url"] == p["url"] else None)
            where.append({**w, "url": wurl, "affiliate": waff})
        else:
            where.append({**w, "affiliate": False})
    return {**p, "url": url, "affiliate": is_aff, "where": where, "delivery": delivery_view(p, city),
            "proteinPerServing": serving_protein, "proteinPer100Rs": protein_per_100rs, "saved": p["id"] in saved}


def _city_for(u: db.User, city: Optional[str]) -> Optional[str]:
    c = city if city is not None else (u.settings or {}).get("city")
    return c if c in CITY_BY_NAME else None


@router.get("/products")
def products(category: str = "", q: str = "", sort: Literal["featured", "protein-value", "price", "protein"] = "featured",
             city: Optional[str] = None, available: bool = False,
             u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    """`city` defaults to the one saved in the person's settings. `available` hides products
    that the seller says are not delivered to that city (marketplace listings stay)."""
    saved = {x.product_id for x in s.exec(select(db.ProductSave).where(db.ProductSave.user_id == u.id)).all()}
    city = _city_for(u, city)
    facts = labels.facts_map(s)
    out = [product_out(p, saved, city, facts) for p in PRODUCTS
           if (not category or p["category"] == category)
           and (not q or q.lower() in (p["brand"] + " " + p["name"] + " " + p["category"] + " " + p["ingredients"]).lower())]
    if sort == "protein-value":
        out.sort(key=lambda p: -(p["proteinPer100Rs"] or -1))
    elif sort == "price":
        out.sort(key=lambda p: p["price"])
    elif sort == "protein":
        out.sort(key=lambda p: -(p["proteinPerServing"] or -1))
    else:
        out.sort(key=lambda p: not p["imageUrl"])  # featured: listings with a photo first (stable)
    if city:
        if available:
            out = [p for p in out if p["delivery"]["fit"] != "elsewhere"]
        else:
            out.sort(key=lambda p: p["delivery"]["fit"] == "elsewhere")  # stable: keeps the chosen order otherwise
    diy: dict[str, list[dict]] = {}
    for st in STAPLES:
        diy.setdefault(st["category"], []).append({"id": st["id"], "title": st["title"]})
    return {"products": out, "categories": PRODUCT_CATEGORIES, "checkedAt": PRODUCTS_CHECKED_AT,
            "affiliateLinks": any(p["affiliate"] for p in out), "city": city, "diy": diy}


@router.get("/products/{pid}")
def product_detail(pid: str, city: Optional[str] = None, u: db.User = Depends(current_user),
                   s: Session = Depends(db.get_session)):
    p = PRODUCTS_BY_ID.get(pid)
    if not p:
        raise HTTPException(404, "Product not found")
    saved = {x.product_id for x in s.exec(select(db.ProductSave).where(db.ProductSave.user_id == u.id)).all()}
    recipes = []
    if p.get("usedIn"):
        recipes = [{"id": r["id"], "title": r["title"], "art": r["art"], "hue": r["hue"]}
                   for r in all_recipes(s, u.id) if any(i["id"] == p["usedIn"] for i in r["ingredients"])]
    allergies = profile_of(u).get("allergies", [])
    words = {"soy": "soy", "peanut": "peanut", "gluten": "gluten", "tree-nut": "tree nut", "sesame": "sesame", "mustard": "mustard"}
    text = (p["allergens"] + " " + p["ingredients"]).lower()
    conflicts = [a for a in allergies if words[a] in text or (a == "tree-nut" and "cashew" in text)]
    guides = [{"id": g["id"], "title": g["title"]} for g in STAPLES if any(pid in b["productIds"] for b in g["buy"])]
    return {**product_out(p, saved, _city_for(u, city), labels.facts_map(s)), "recipes": recipes, "allergyConflicts": conflicts, "guides": guides}


# ---------------------------------------------------------------- make it yourself

def _staple_card(g: dict) -> dict:
    return {k: g[k] for k in ("id", "title", "tagline", "group", "category", "hue", "yields", "activeMin", "waitNote",
                              "difficulty", "allergens")}


@router.get("/staples")
def staples():
    return {"staples": [_staple_card(g) for g in STAPLES], "groups": STAPLE_GROUPS, "checkedAt": STAPLES_CHECKED_AT}


@router.get("/staples/{gid}")
def staple_detail(gid: str, city: Optional[str] = None, u: db.User = Depends(current_user),
                  s: Session = Depends(db.get_session)):
    g = STAPLES_BY_ID.get(gid)
    if not g:
        raise HTTPException(404, "Guide not found")
    city = _city_for(u, city)
    saved = {x.product_id for x in s.exec(select(db.ProductSave).where(db.ProductSave.user_id == u.id)).all()}
    buy = []
    for b in g["buy"]:
        prods = [product_out(PRODUCTS_BY_ID[i], saved, city) for i in b["productIds"]]
        if city:
            prods.sort(key=lambda p: p["delivery"]["fit"] == "elsewhere")
        buy.append({"label": b["label"], "products": prods})
    recipes = []
    if g.get("ingredientId"):
        recipes = [{"id": r["id"], "title": r["title"], "art": r["art"], "hue": r["hue"]}
                   for r in all_recipes(s, u.id) if any(i["id"] == g["ingredientId"] for i in r["ingredients"])]
    related = [_staple_card(STAPLES_BY_ID[r]) for r in g["related"]]
    return {**g, "tips": g.get("tips", []), "buy": buy, "recipes": recipes, "relatedGuides": related, "city": city}


class SaveIn(BaseModel):
    saved: bool


@router.put("/products/{pid}/save")
def product_save(pid: str, body: SaveIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    if pid not in PRODUCTS_BY_ID:
        raise HTTPException(404, "Product not found")
    row = s.get(db.ProductSave, (u.id, pid))
    if body.saved and not row:
        s.add(db.ProductSave(user_id=u.id, product_id=pid))
    if not body.saved and row:
        s.delete(row)
    s.commit()
    return {"saved": body.saved}


# ---------------------------------------------------------------- supplements

class SupplementIn(BaseModel):
    product: str = Field(min_length=1, max_length=80)
    nutrient: Literal["b12", "vitd", "ala", "iron", "calcium", "zinc", "iodine", "protein", "other"]
    amount: float = Field(gt=0, le=100000)
    unit: str = Field(max_length=12)
    schedule: str = Field(max_length=40)
    startDate: str
    stopDate: Optional[str] = None
    labelVerified: bool = False
    reminder: bool = False
    clinicianNote: Optional[str] = Field(None, max_length=200)
    scoops: Optional[float] = Field(None, gt=0, le=6)  # protein powder: scoops per day


def sup_out(x: db.Supplement) -> dict:
    return {"id": x.id, "product": x.product, "nutrient": x.nutrient, "amount": x.amount, "unit": x.unit,
            "schedule": x.schedule, "startDate": x.start_date, "stopDate": x.stop_date,
            "labelVerified": x.label_verified, "reminder": x.reminder, "clinicianNote": x.clinician_note,
            "scoops": x.scoops}


@router.get("/supplements")
def supplements(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    return [sup_out(x) for x in s.exec(select(db.Supplement).where(db.Supplement.user_id == u.id)).all()]


MAX_POWDER_G_PER_SCOOP = 60   # a label value above this is almost certainly a typo
MAX_POWDER_G_PER_DAY = 150


def powder_grams(sups: list, d: str) -> float:
    """Protein from the person's protein-powder routine on date d (ISO). Protein only: no energy is added."""
    return round(sum((x.amount or 0) * (x.scoops or 1) for x in sups
                     if x.nutrient == "protein" and x.start_date <= d and (not x.stop_date or d <= x.stop_date)), 1)


def _apply_sup(x: db.Supplement, b: SupplementIn) -> None:
    parse_date(b.startDate)
    if b.stopDate:
        parse_date(b.stopDate)
    if b.nutrient == "protein":
        if b.unit != "g" or b.amount > MAX_POWDER_G_PER_SCOOP:
            raise HTTPException(400, f"Enter grams of protein per scoop from the label (up to {MAX_POWDER_G_PER_SCOOP} g).")
        if b.amount * (b.scoops or 1) > MAX_POWDER_G_PER_DAY:
            raise HTTPException(400, "That adds up to more than 150 g of protein a day from powder. Please check the label and scoops.")
    x.scoops = b.scoops if b.nutrient == "protein" else None
    x.product, x.nutrient, x.amount, x.unit, x.schedule = b.product, b.nutrient, b.amount, b.unit, b.schedule
    x.start_date, x.stop_date, x.label_verified, x.reminder, x.clinician_note = (
        b.startDate, b.stopDate, b.labelVerified, b.reminder, b.clinicianNote)


@router.post("/supplements")
def add_supplement(body: SupplementIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    x = db.Supplement(user_id=u.id, product="", nutrient="", amount=0, unit="", schedule="", start_date="")
    _apply_sup(x, body)
    s.add(x)
    s.commit()
    return sup_out(x)


@router.put("/supplements/{sid}")
def put_supplement(sid: int, body: SupplementIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    x = s.get(db.Supplement, sid)
    if not x or x.user_id != u.id:
        raise HTTPException(404, "Supplement not found")
    _apply_sup(x, body)
    s.add(x)
    s.commit()
    return sup_out(x)


@router.delete("/supplements/{sid}")
def del_supplement(sid: int, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    x = s.get(db.Supplement, sid)
    if not x or x.user_id != u.id:
        raise HTTPException(404, "Supplement not found")
    s.delete(x)
    s.commit()
    return {"ok": True}


# ---------------------------------------------------------------- progress

@router.get("/progress")
def progress(end: str, days: int = Query(7, ge=1, le=billing.PRO_HISTORY_DAYS), u: db.User = Depends(current_user),
             s: Session = Depends(db.get_session)):
    if days > billing.history_limit(u):
        raise HTTPException(402, billing.pro_required(
            "history", f"Free accounts see the last {billing.FREE_HISTORY_DAYS} days. "
                       "PlantPath Pro shows 30 and 90 day trends."))
    end_d = parse_date(end)
    start_d = end_d - timedelta(days=days - 1)
    targets = compute_targets(u.profile, u.target_overrides)
    logs = s.exec(select(db.Log).where(db.Log.user_id == u.id, db.Log.date >= start_d.isoformat(),
                                       db.Log.date <= end_d.isoformat())).all()
    meals = s.exec(select(db.Meal).where(db.Meal.user_id == u.id, db.Meal.date >= start_d.isoformat(),
                                         db.Meal.date <= end_d.isoformat())).all()
    series = []
    total: dict = {}
    logged_days = 0
    nutrition_days = 0  # days with at least one entry that has numbers; a blank honest entry isn't zero intake
    sups = list(s.exec(select(db.Supplement).where(db.Supplement.user_id == u.id)).all())
    for i in range(days):
        dd = (start_d + timedelta(days=i)).isoformat()
        n: dict = {}
        day_logs = [lg for lg in logs if lg.date == dd]
        for lg in day_logs:
            n = add_nutrients(n, lg.nutrients)
        if day_logs:
            pw = powder_grams(sups, dd)  # routine protein powder counts on days you logged
            if pw:
                n = add_nutrients(n, {"protein": pw})
            logged_days += 1
            if any(lg.nutrients for lg in day_logs):
                nutrition_days += 1
                total = add_nutrients(total, n)
        series.append({"date": dd, "energy": round(n.get("energy", 0)), "protein": round(n.get("protein", 0), 1),
                       "logged": bool(day_logs)})
    avg = rounded(scale_nutrients(total, 1 / nutrition_days)) if nutrition_days else {}
    coverage = []
    for code in ["protein", "fibre", "iron", "calcium", "zinc", "b12", "vitd", "ala"]:
        t = targets[code]["value"]
        v = avg.get(code, 0)
        ratio = v / t if t else 0
        # Judging intake from one or two partly logged days would be misleading.
        status = ("no data" if not nutrition_days else "too early to tell" if nutrition_days < MIN_DAYS_FOR_STATUS
                  else "on track" if ratio >= 0.9 else "getting there" if ratio >= 0.6 else "may need attention")
        coverage.append({"code": code, "label": NUTRIENTS[code]["label"], "avg": v, "target": t,
                         "unit": NUTRIENTS[code]["unit"], "status": status, "targetSource": targets[code]["source"]})
    planned = [m for m in meals if m.recipe_id]
    weights = s.exec(select(db.Weight).where(db.Weight.user_id == u.id).order_by(db.Weight.date)).all()
    return {
        "series": series, "targets": {"energy": targets["energy"], "protein": targets["protein"]},
        "coverage": coverage, "loggedDays": logged_days, "nutritionDays": nutrition_days, "days": days,
        "consistency": {"logged": len([m for m in meals if m.status != "planned"]), "planned": len(meals)},
        "plantMeals": len([lg for lg in logs if lg.plant]), "plannedPlantMeals": len(planned),
        "b12SourceSet": _has_b12_source(s, u),
        "weights": [{"id": w.id, "date": w.date, "kg": w.kg} for w in weights],
    }


MIN_DAYS_FOR_STATUS = 3

WEEK_TIPS = {
    "protein": "Add a bowl of dal, roasted chana or tofu to one more meal a day.",
    "iron": "Pair dal, chana or greens with lemon or tomato, and keep tea away from those meals.",
    "calcium": "Ragi, calcium-set tofu or fortified soy curd can help with calcium.",
    "zinc": "Pumpkin seeds, chickpeas and whole grains are good zinc sources to add.",
    "fibre": "Swap one refined-flour meal for whole grains, millets or a bowl of dal.",
    "vitd": "Vitamin D is hard to get from food. Ask a doctor about testing, and look at fortified foods.",
    "ala": "A spoon of ground flax on oats or in roti dough adds omega-3 ALA.",
}


def early_headline(logged: int) -> str:
    if logged >= MIN_DAYS_FOR_STATUS:  # enough days, but too few entries with numbers to average
        return f"You logged on {logged} of 7 days. Add energy or protein to a few meals to see nutrient patterns."
    return f"You logged on {logged} of 7 days, so it's still early to read patterns."


@router.get("/recap/week")
def recap_week(end: str, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    """The last seven days in plain words: what went well, what may need attention, one practical step.
    Deterministic rules, educational only. Free for everyone (it uses the 7-day window)."""
    p = progress(end=end, days=7, u=u, s=s)
    logged, days = p["loggedDays"], 7
    planned, done = p["consistency"]["planned"], p["consistency"]["logged"]
    wins, watch = [], []
    if logged >= 1:
        wins.append(f"You logged something on {logged} of 7 days.")
    if planned and done:
        wins.append(f"You logged {done} of {planned} planned meals.")
    if p["plantMeals"]:
        wins.append(f"{p['plantMeals']} plant-based {'meal' if p['plantMeals'] == 1 else 'meals'} logged.")
    if p["b12SourceSet"]:
        wins.append("A B12 source is set up.")
    enough = p["nutritionDays"] >= MIN_DAYS_FOR_STATUS
    if enough:
        for c in p["coverage"]:
            if c["status"] == "on track":
                wins.append(f"{c['label']} is on track with your estimate.")
            elif c["status"] == "may need attention":
                watch.append({"code": c["code"], "label": c["label"], "pct": round(c["avg"] / c["target"] * 100) if c["target"] else 0})
    else:
        wins = wins[:3]
    watch.sort(key=lambda w: w["pct"])
    if not p["b12SourceSet"]:
        tip = {"nutrient": "b12", "text": "Set up a reliable B12 source: fortified foods or a supplement you already take."}
    elif not enough:
        tip = {"nutrient": None, "text": "Log a few more days and we'll show how your week looks against your estimates."}
    elif watch:
        n = watch[0]["code"]
        tip = {"nutrient": n, "text": WEEK_TIPS.get(n, "Check the nutrient guide for food ideas.")}
    else:
        tip = {"nutrient": None, "text": "A steady week. Keep the same rhythm."}
    if not logged:
        headline = "Nothing logged in the last 7 days."
    elif not enough:
        headline = early_headline(p["loggedDays"])
    elif watch:
        headline = f"A good base this week, with {len(watch)} {'nutrient' if len(watch) == 1 else 'nutrients'} that may need attention."
    else:
        headline = "A balanced week against your estimates."
    return {"end": end, "headline": headline, "wins": wins[:5], "watch": watch[:3], "suggestion": tip,
            "loggedDays": logged, "days": days, "enoughData": enough,
            "note": "Averages use only the days you logged, so a day you forgot to log doesn't count against you. Estimates are educational, not medical advice."}


# ---------------------------------------------------------------- men's health

def _active_sup(s: Session, u: db.User, nutrient: str) -> bool:
    return s.exec(select(db.Supplement).where(db.Supplement.user_id == u.id, db.Supplement.nutrient == nutrient,
                                              db.Supplement.stop_date == None)).first() is not None  # noqa: E711


@router.get("/mens-health")
def mens_health(end: str, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    """Education on the nutrients linked to men's hormone health on a plant-based diet, plus a
    7-day checklist from the person's own logs. Rule-based and educational: never a diagnosis.
    Free for everyone (it uses the 7-day window)."""
    p = progress(end=end, days=7, u=u, s=s)
    logged = p["nutritionDays"]  # days with numbers to average
    enough = logged >= MIN_DAYS_FOR_STATUS
    cov = {c["code"]: c for c in p["coverage"]}
    targets = compute_targets(u.profile, u.target_overrides)

    end_d = parse_date(end)
    start = (end_d - timedelta(days=6)).isoformat()
    logs = s.exec(select(db.Log).where(db.Log.user_id == u.id, db.Log.date >= start,
                                       db.Log.date <= end_d.isoformat())).all()
    tot: dict = {}
    for lg in logs:
        tot = add_nutrients(tot, lg.nutrients)
    avg_energy = tot.get("energy", 0) / logged if logged else 0
    avg_fat = tot.get("fat", 0) / logged if logged else 0

    def early(status):
        return status if enough else ("no data" if not logged else "too early to tell")

    e_target = targets["energy"]["value"]
    e_ratio = avg_energy / e_target if e_target else 0
    fat_share = (avg_fat * 9 / avg_energy) if avg_energy else 0
    has_b12, has_d = _has_b12_source(s, u), _active_sup(s, u, "vitd")
    items = [
        {"code": "energy", "label": "Eating enough overall",
         "detail": f"About {round(avg_energy)} of ~{e_target} kcal a day on days you logged",
         "status": early("on track" if e_ratio >= 0.9 else "getting there" if e_ratio >= 0.75 else "may need attention")},
        {"code": "fat", "label": "Enough healthy fat",
         "detail": f"About {round(fat_share * 100)}% of your energy from fat (a quarter to a third is typical)",
         "status": early("on track" if fat_share >= MH.FAT_SHARE_OK else "getting there"
                         if fat_share >= MH.FAT_SHARE_LOW else "may need attention")},
    ]
    for code, label in [("protein", "Protein"), ("zinc", "Zinc")]:
        c = cov[code]
        items.append({"code": code, "label": label, "detail": f"About {round(c['avg']) if c['avg'] >= 20 else round(c['avg'], 1)} of ~{c['target']} {c['unit']} a day",
                      "status": c["status"]})
    b12 = cov["b12"]
    items.append({"code": "b12", "label": "A reliable B12 source",
                  "detail": "B12 source set up" if has_b12 else "Fortified foods or a supplement you take",
                  "status": "on track" if has_b12 or (enough and b12["status"] == "on track") else "may need attention",
                  "action": None if has_b12 else "b12"})
    # Food rarely covers vitamin D and sunlight isn't tracked, so we never flag it from logs alone.
    items.append({"code": "vitd", "label": "Vitamin D",
                  "detail": "Supplement logged" if has_d else "Sunlight isn't tracked; a blood test tells you more",
                  "status": "on track" if has_d else "check with a test"})
    watch = [i for i in items if i["status"] == "may need attention"]
    if not p["loggedDays"]:
        headline = "Log a few days of meals and your checklist will fill in."
    elif not enough:
        headline = early_headline(p["loggedDays"])
    elif watch:
        headline = f"Mostly a good base, with {len(watch)} {'thing' if len(watch) == 1 else 'things'} worth a look."
    else:
        headline = "Your logged week covers the basics for hormone health."
    return {
        "end": end, "loggedDays": p["loggedDays"], "enoughData": enough, "isMan": (u.profile or {}).get("refGroup") == "man",
        "headline": headline, "checklist": items,
        "summary": MH.SUMMARY, "nutrients": MH.NUTRIENTS, "lifestyle": MH.LIFESTYLE,
        "symptoms": MH.SYMPTOMS, "bloodTests": MH.BLOOD_TESTS, "bloodTestNote": MH.BLOOD_TEST_NOTE,
        "references": MH.REFERENCES, "targetSource": targets["energy"]["source"],
        "note": "Averages use only the days you logged. Estimates are educational, not medical advice, and can't tell you your testosterone level.",
    }


class WeightIn(BaseModel):
    date: str
    kg: float = Field(gt=25, lt=300)


@router.post("/weights")
def add_weight(body: WeightIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    if not (u.settings or {}).get("weightTracking"):
        raise HTTPException(400, "Turn on weight tracking in your profile first")
    parse_date(body.date)
    w = db.Weight(user_id=u.id, date=body.date, kg=body.kg)
    s.add(w)
    s.commit()
    return {"id": w.id}


@router.delete("/weights/{wid}")
def del_weight(wid: int, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    w = s.get(db.Weight, wid)
    if not w or w.user_id != u.id:
        raise HTTPException(404, "Not found")
    s.delete(w)
    s.commit()
    return {"ok": True}


# ---------------------------------------------------------------- billing (Free / Pro)

@router.get("/billing")
def billing_status(u: db.User = Depends(current_user)):
    return {**billing.status(u), "checkoutEnabled": billing.enabled(), "keyId": billing.key_id() or None,
            "offers": billing.offers(), "features": billing.FEATURES, "signedIn": bool(u.google_sub)}


@router.post("/billing/trial")
def billing_trial(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    if not u.google_sub:
        raise HTTPException(401, "Sign in with Google first, so your trial stays with your account.")
    try:
        billing.start_trial(u)
    except billing.BillingError as e:
        raise HTTPException(400, str(e))
    s.add(u)
    s.commit()
    return billing.status(u)


class SubscribeIn(BaseModel):
    interval: Literal["monthly", "yearly"]


@router.post("/billing/subscribe")
def billing_subscribe(body: SubscribeIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    if not u.google_sub:
        raise HTTPException(401, "Sign in with Google first, so Pro stays with your account on every device.")
    if billing.has_paid(u):
        raise HTTPException(400, "You already have PlantPath Pro.")
    try:
        sub = billing.create_subscription(u, body.interval)
    except billing.BillingError as e:
        raise HTTPException(503, str(e))
    u.rzp_subscription_id, u.rzp_status, u.rzp_cancel_at_end = sub["id"], sub.get("status"), False
    s.add(u)
    s.commit()
    return {"subscriptionId": sub["id"], "keyId": billing.key_id(),
            "prefill": {"name": u.display_name or "", "email": u.email or ""}}


class VerifyIn(BaseModel):
    razorpay_payment_id: str = Field(min_length=4, max_length=64)
    razorpay_subscription_id: str = Field(min_length=4, max_length=64)
    razorpay_signature: str = Field(min_length=16, max_length=256)


@router.post("/billing/verify")
def billing_verify(body: VerifyIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    if body.razorpay_subscription_id != u.rzp_subscription_id:
        raise HTTPException(400, "This payment isn't for your current checkout.")
    if not billing.checkout_signature_ok(body.razorpay_payment_id, body.razorpay_subscription_id,
                                         body.razorpay_signature):
        raise HTTPException(400, "We couldn't verify this payment. You haven't been charged twice; "
                                 "please contact support if money left your account.")
    try:
        sub = billing.fetch_subscription(body.razorpay_subscription_id)
    except billing.BillingError:
        # Signature is genuine; the webhook will fill in the period end. Give a day meanwhile.
        sub = {"id": body.razorpay_subscription_id, "status": "authenticated",
               "current_end": billing._now() + 24 * 3600}
    billing.apply_subscription(u, sub)
    s.add(u)
    s.commit()
    return billing.status(u)


@router.post("/billing/cancel")
def billing_cancel(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
    if not u.rzp_subscription_id or u.rzp_status not in billing.ACTIVE:
        raise HTTPException(400, "There's no active subscription to cancel.")
    try:
        billing.cancel_subscription(u.rzp_subscription_id)
    except billing.BillingError as e:
        raise HTTPException(503, str(e))
    u.rzp_cancel_at_end = True
    s.add(u)
    s.commit()
    return billing.status(u)


@router.post("/billing/webhook")
async def billing_webhook(request: Request, s: Session = Depends(db.get_session)):
    raw = await request.body()
    if not billing.webhook_signature_ok(raw, request.headers.get("X-Razorpay-Signature")):
        raise HTTPException(400, "Bad signature")
    event = await request.json()
    sub = ((event.get("payload") or {}).get("subscription") or {}).get("entity")
    if not sub or not sub.get("id"):
        return {"ok": True, "ignored": event.get("event")}
    u = s.exec(select(db.User).where(db.User.rzp_subscription_id == sub["id"])).first()
    if not u:
        uid = (sub.get("notes") or {}).get("user_id")
        u = s.get(db.User, uid) if isinstance(uid, str) else None
        if u and u.rzp_subscription_id and u.rzp_subscription_id != sub["id"]:
            u = None  # an older subscription; the current one decides
    if not u:
        return {"ok": True, "ignored": "unknown subscription"}
    billing.apply_subscription(u, sub)
    s.add(u)
    s.commit()
    return {"ok": True}


router.include_router(community_api.build_router(current_user))
app.include_router(router, prefix=API_PREFIX)
