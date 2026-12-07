"""Whether a product can reach a given city.

Each product has a ``delivery`` entry describing its primary listing:

* ``pan-india``: the seller says it ships across India.
* ``cities``: the seller names the delivery areas (``cities`` holds region names
  from data/cities.py). Anywhere else is "not delivered there".
* ``check``: a marketplace or store listing where delivery depends on the
  pincode. We don't claim anything, and say so.

Nothing here is guessed: ``pan-india`` and ``cities`` are only set from what
the seller's own page states, with the page in ``source``.
"""
from __future__ import annotations

from .data.cities import region_of

CHILLED_NOTE = "Chilled products usually deliver only to certain cities. Enter your pincode on the seller's page to see."


def delivery_view(p: dict, city: str | None) -> dict:
    d = p.get("delivery") or {"scope": "check"}
    scope, cities = d["scope"], d.get("cities", [])
    note = d.get("note") or (CHILLED_NOTE if p.get("storage") in ("Chilled", "Frozen") and scope == "check" else "")
    out = {"scope": scope, "cities": cities, "note": note, "source": d.get("source"), "fit": None, "label": ""}
    if scope == "pan-india":
        out["label"] = "Ships across India"
    elif scope == "cities":
        out["label"] = "Delivers in " + ", ".join(cities)
    else:
        out["label"] = "Check delivery to your pincode"
    region = region_of(city)
    if city:
        if scope == "pan-india":
            out["fit"] = "ships"
        elif scope == "cities":
            out["fit"] = "local" if region in cities else "elsewhere"
        else:
            out["fit"] = "check"
        out["label"] = {"ships": "Ships to " + city.split(" (")[0],
                        "local": "Delivers in " + city.split(" (")[0],
                        "elsewhere": "Not delivered to " + city.split(" (")[0],
                        "check": out["label"]}[out["fit"]]
    return out
