"""User-state storage. SQLite for local development; swap DATABASE_URL for Postgres."""
from __future__ import annotations

import os
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import JSON, Column
from sqlmodel import Field, Session, SQLModel, create_engine

DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///./plantpath.db")
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {})


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


class User(SQLModel, table=True):
    id: str = Field(primary_key=True)
    created_at: str = Field(default_factory=now_iso)
    profile: Optional[dict] = Field(default=None, sa_column=Column(JSON))
    target_overrides: dict = Field(default_factory=dict, sa_column=Column(JSON))
    settings: dict = Field(default_factory=dict, sa_column=Column(JSON))
    plan_start: Optional[str] = None
    plan_accepted_at: Optional[str] = None


class Meal(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)
    date: str = Field(index=True)
    slot: str
    recipe_id: Optional[str] = None
    servings: float = 1
    status: str = "planned"  # planned | eaten | partial | skipped
    portion: float = 1
    swap_reason: Optional[str] = None


class Log(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)
    date: str = Field(index=True)
    slot: str
    meal_id: Optional[int] = Field(default=None, index=True)
    recipe_id: Optional[str] = None
    label: str
    portion: float = 1
    plant: bool = True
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


USER_TABLES = [Meal, Log, Pantry, CustomItem, Supplement, RecipeState, UserRecipe, ProductSave, Report, Weight]


def init_db() -> None:
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as s:
        yield s
