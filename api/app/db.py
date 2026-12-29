"""User-state storage. SQLite for local development; swap DATABASE_URL for Postgres."""
from __future__ import annotations

import os
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import JSON, Column
from sqlmodel import Field, Session, SQLModel, create_engine

def _database_url() -> str:
    url = os.environ.get("DATABASE_URL") or os.environ.get("POSTGRES_URL")
    if not url:
        # Serverless filesystems are read-only except /tmp, and /tmp is not persistent:
        # fine for a preview, but production needs a real Postgres DATABASE_URL.
        return "sqlite:////tmp/plantpath.db" if os.environ.get("VERCEL") else "sqlite:///./plantpath.db"
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://"):]
    return url


DATABASE_URL = _database_url()
DATABASE_KIND = "postgres" if DATABASE_URL.startswith("postgresql") else "sqlite"
# On Vercel, SQLite lives in /tmp: separate and short-lived for every server instance.
EPHEMERAL = DATABASE_KIND == "sqlite" and bool(os.environ.get("VERCEL"))
if EPHEMERAL:
    print("WARNING: DATABASE_URL is not set. Using a temporary SQLite file; accounts and plans will not "
          "persist across server instances. Set DATABASE_URL to a Postgres connection string.")
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {},
    pool_pre_ping=True,
)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


class User(SQLModel, table=True):
    id: str = Field(primary_key=True)
    created_at: str = Field(default_factory=now_iso)
    google_sub: Optional[str] = Field(default=None, index=True, unique=True)
    email: Optional[str] = None
    display_name: Optional[str] = None
    picture: Optional[str] = None
    last_login_at: Optional[str] = None
    profile: Optional[dict] = Field(default=None, sa_column=Column(JSON))
    target_overrides: dict = Field(default_factory=dict, sa_column=Column(JSON))
    settings: dict = Field(default_factory=dict, sa_column=Column(JSON))
    plan_start: Optional[str] = None
    plan_accepted_at: Optional[str] = None
    # Pro plan (see billing.py). pro_until is a Unix time; None = Free.
    pro_until: Optional[int] = None
    rzp_subscription_id: Optional[str] = None
    rzp_status: Optional[str] = None
    rzp_cancel_at_end: Optional[bool] = None
    # Free trial: one per account. trial_until is a Unix time; trial_used_at marks it spent.
    trial_until: Optional[int] = None
    trial_used_at: Optional[str] = None
    # Home Screen widget (Scriptable on iPhone): sha256 of a read-only token; the token itself is never stored.
    widget_token_hash: Optional[str] = Field(default=None, index=True)
    widget_token_at: Optional[str] = None


class Meal(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)
    date: str = Field(index=True)
    slot: str
    recipe_id: Optional[str] = None
    servings: float = 1
    status: str = "planned"  # planned | eaten | partial | skipped
    portion: float = 1  # what was eaten, once logged
    swap_reason: Optional[str] = None
    # Suggested servings for the user, sized so the day's plan meets their protein and energy estimates.
    plan_portion: Optional[float] = None


class Log(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)
    date: str = Field(index=True)
    slot: str
    meal_id: Optional[int] = Field(default=None, index=True)
    recipe_id: Optional[str] = None
    label: str
    portion: float = 1
    plant: bool = True  # fully plant-based
    plant_level: Optional[str] = None  # all | most | some | none (see direction.py); None on older logs
    nutrients: dict = Field(default_factory=dict, sa_column=Column(JSON))
    source: str = "Food table estimate"
    logged_at: str = Field(default_factory=now_iso)


class Pantry(SQLModel, table=True):
    user_id: str = Field(primary_key=True)
    ingredient_id: str = Field(primary_key=True)
    state: str = "need"


class CustomItem(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)
    name: str
    qty: str = ""
    done: bool = False
    ingredient_id: Optional[str] = None
    amount: Optional[float] = None
    from_recipe: Optional[str] = None


class Supplement(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)
    product: str
    nutrient: str
    amount: float
    unit: str
    schedule: str
    start_date: str
    stop_date: Optional[str] = None
    label_verified: bool = False
    reminder: bool = False
    clinician_note: Optional[str] = None
    scoops: Optional[float] = None  # protein powder: scoops per day (amount = grams of protein per scoop)


class RecipeState(SQLModel, table=True):
    user_id: str = Field(primary_key=True)
    recipe_id: str = Field(primary_key=True)
    saved: bool = False
    rating: Optional[int] = None
    cooked: int = 0
    subs: dict = Field(default_factory=dict, sa_column=Column(JSON))


class UserRecipe(SQLModel, table=True):
    id: str = Field(primary_key=True)
    user_id: str = Field(index=True)
    data: dict = Field(sa_column=Column(JSON))


class ProductSave(SQLModel, table=True):
    user_id: str = Field(primary_key=True)
    product_id: str = Field(primary_key=True)


class PushSub(SQLModel, table=True):
    """A browser or phone that agreed to reminders (Web Push). Deleted with the account."""
    endpoint: str = Field(primary_key=True)
    user_id: str = Field(index=True)
    p256dh: str
    auth: str
    created_at: str = Field(default_factory=now_iso)


class ProductFacts(SQLModel, table=True):
    """Nutrition read from a seller's page or pack photo (see labels.py). Fills gaps only."""
    product_id: str = Field(primary_key=True)
    per100: dict = Field(default_factory=dict, sa_column=Column(JSON))
    sources: dict = Field(default_factory=dict, sa_column=Column(JSON))  # nutrient -> "page-text" | "pack-label-image"
    serving_size_g: Optional[float] = None
    status: str = "none"  # ok | none | blocked | error
    note: str = ""
    checked_at: str = ""


class Report(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str
    kind: str
    target_id: str
    text: str
    created_at: str = Field(default_factory=now_iso)


class Weight(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)
    date: str
    kg: float


class CommunityPost(SQLModel, table=True):
    """A dish someone cooked and shared, with photos or one short video (see community.py)."""
    id: str = Field(primary_key=True)
    user_id: str = Field(index=True)
    created_at: str = Field(default_factory=now_iso, index=True)
    updated_at: Optional[str] = None
    status: str = Field(default="live", index=True)  # live | hidden (reports / admin, reversible) | removed
    hidden_reason: Optional[str] = None
    author_name: str = ""
    dish: str
    body: str = ""
    cuisine: Optional[str] = Field(default=None, index=True)
    meal: Optional[str] = Field(default=None, index=True)
    tags: list = Field(default_factory=list, sa_column=Column(JSON))
    ingredients: list = Field(default_factory=list, sa_column=Column(JSON))
    minutes: Optional[int] = None
    recipe_id: Optional[str] = Field(default=None, index=True)
    language: str = "en"
    media_kind: str = "photos"  # photos | video
    media: list = Field(default_factory=list, sa_column=Column(JSON))
    bytes: int = 0
    # Lower-cased dish, text, ingredients, cuisine and tags: LIKE search now, full-text index later.
    search_text: str = ""
    comment_count: int = 0
    report_count: int = 0


class CommunityComment(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    post_id: str = Field(index=True)
    user_id: str = Field(index=True)
    author_name: str = ""
    text: str
    created_at: str = Field(default_factory=now_iso)
    status: str = "live"  # live | hidden | removed
    report_count: int = 0


class CommunityUpload(SQLModel, table=True):
    """A presigned upload handed to a user; a post may only use keys its author was given."""
    key: str = Field(primary_key=True)
    user_id: str = Field(index=True)
    kind: str  # photo | video | thumb
    content_type: str
    created_at: int
    used: bool = False


USER_TABLES = [Meal, Log, Pantry, CustomItem, Supplement, RecipeState, UserRecipe, ProductSave, Report, Weight, PushSub,
               CommunityPost, CommunityComment, CommunityUpload]


def init_db() -> None:
    SQLModel.metadata.create_all(engine)
    _add_missing_columns()


def _add_missing_columns() -> None:
    """Tiny migration: add new nullable columns to existing tables (SQLite or Postgres).
    Move to Alembic before the schema needs renames or type changes."""
    from sqlalchemy import inspect, text
    insp = inspect(engine)
    with engine.begin() as conn:
        for table in SQLModel.metadata.sorted_tables:
            if not insp.has_table(table.name):
                continue
            have = {c["name"] for c in insp.get_columns(table.name)}
            for col in table.columns:
                if col.name not in have and col.nullable:
                    conn.execute(text(f'ALTER TABLE "{table.name}" ADD COLUMN "{col.name}" {col.type.compile(engine.dialect)}'))


def get_session():
    with Session(engine) as s:
        yield s
