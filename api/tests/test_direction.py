from datetime import date, timedelta
from types import SimpleNamespace

from app.direction import summarise
from .test_api import PROFILE, client, hdr  # noqa: F401

END = date(2026, 12, 29)


def lg(ago, level, plant=None, id=0):
    return SimpleNamespace(id=id, date=(END - timedelta(days=ago)).isoformat(), slot="lunch", label="x",
                           plant_level=level, plant=level == "all" if plant is None else plant)


def usual(level, n=6):
    return [lg(8 + i, level) for i in range(n)]


def test_same_week_reads_differently_from_different_starting_points():
    """A 'mostly' week is forward for one person and a step back for another: relative, not a threshold."""
    week = [lg(i, "most") for i in range(4)]
    assert summarise(usual("some") + week, END, None)["trend"] == "forward"
    assert summarise(usual("most") + week, END, None)["trend"] == "steady"
    assert summarise(usual("all") + week, END, None)["trend"] == "back"


def test_one_compromised_meal_does_not_tip_a_steady_week():
    out = summarise(usual("all") + [lg(i, "all") for i in range(6)] + [lg(6, "some", id=9)], END, None)
    assert out["trend"] == "steady" and out["keeping"] == 6 and out["choices"] == 7
    assert next(r for r in out["recent"] if r["id"] == 9)["direction"] == "back"  # shown, not hidden


def test_baseline_order_logs_then_starting_point_then_nothing():
    week = [lg(i, "all") for i in range(3)]
    none = summarise(week, END, None)
    assert none["state"] == "no-baseline" and none["trend"] is None and none["keeping"] is None
    start = summarise(week, END, "some")
    assert start["basis"] == "start" and start["trend"] == "forward" and start["sinceStart"] is None
    recent = summarise(usual("all") + week, END, "some")
    assert recent["basis"] == "recent" and recent["trend"] == "steady" and recent["sinceStart"] == "forward"
    # Five entries on one day aren't a habit yet.
    assert summarise([lg(10, "all")] * 5 + week, END, None)["state"] == "no-baseline"
    early = summarise(usual("all") + week[:1], END, None)
    assert early["state"] == "early" and early["needed"] == 2 and early["trend"] is None


def test_windows_and_old_yes_no_logs():
    # Day 6 is this week, day 7 is baseline, day 34 is the last baseline day, 35 and the future are out.
    out = summarise([lg(6, "all"), lg(7, "none"), lg(34, "none"), lg(35, "all"), lg(-1, "all")], END, "some")
    assert out["choices"] == 1
    old = summarise([lg(0, None, plant=False), lg(1, None, plant=True)], END, "some")
    assert old["mix"] == {"all": 1, "most": 0, "some": 1, "none": 0}
    assert [r["plantLevel"] for r in old["recent"]] == [None, "all"]


def test_direction_api_flow(client):  # noqa: F811
    h, today = hdr(), date.today().isoformat()
    client.put("/me/profile", json=PROFILE, headers=h)
    get = lambda: client.get(f"/direction?end={today}", headers=h).json()  # noqa: E731
    log = lambda level: client.post("/logs", json={"date": today, "slot": "snack", "label": "Chai", "plantLevel": level}, headers=h)  # noqa: E731
    assert get()["state"] == "no-baseline"
    assert log("most").json()["direction"] is None
    assert client.put("/me/settings", json={"startLevel": "vegan"}, headers=h).status_code == 422
    assert client.put("/me/settings", json={"startLevel": "some"}, headers=h).status_code == 200
    assert log("all").json()["direction"] == "forward"
    last = log("none").json()
    assert last["direction"] == "back"
    assert log("pure").status_code == 422
    d = get()
    assert d["state"] == "ready" and d["choices"] == 3 and d["ifPlant"] == "forward" and "usual" not in d
    # Only the fully plant-based one counts as a plant-based meal.
    assert client.get(f"/progress?end={today}", headers=h).json()["plantMeals"] == 1
    client.delete(f"/logs/{last['id']}", headers=h)
    assert get()["choices"] == 2
    # Recipes on the plan are plant-based throughout.
    client.post("/plan/generate", json={"start": today}, headers=h)
    m = client.get(f"/today?date={today}", headers=h).json()["meals"][0]
    client.post(f"/plan/meals/{m['id']}/log", json={"status": "eaten"}, headers=h)
    assert get()["mix"]["all"] == 2


def test_blank_honest_entries_do_not_drag_down_nutrient_averages(client):  # noqa: F811
    h = hdr()
    client.put("/me/profile", json=PROFILE, headers=h)
    today = date.today()
    for i in range(6):
        client.post("/logs", json={"date": (today - timedelta(days=i)).isoformat(), "slot": "lunch", "label": "Meal", "plantLevel": "some",
                                   "nutrients": {"protein": 60, "energy": 1800} if i < 3 else {}}, headers=h)
    p = client.get(f"/progress?end={today}", headers=h).json()
    assert p["loggedDays"] == 6 and p["nutritionDays"] == 3
    assert next(c for c in p["coverage"] if c["code"] == "protein")["avg"] == 60
    # Three blank days alone are too little to say anything about nutrients.
    h2 = hdr()
    client.put("/me/profile", json=PROFILE, headers=h2)
    for i in range(3):
        client.post("/logs", json={"date": (today - timedelta(days=i)).isoformat(), "slot": "lunch", "label": "Meal", "plantLevel": "some"}, headers=h2)
    r = client.get(f"/recap/week?end={today}", headers=h2).json()
    assert not r["enoughData"] and r["watch"] == [] and "still early" not in r["headline"]
