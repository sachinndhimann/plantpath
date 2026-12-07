"""Configurable, sourced daily targets. Never one universal target."""
from __future__ import annotations

from .data.nutrients import ICMR, NUTRIENTS, REFERENCE

AGE_MID = {"18-29": 24, "30-44": 37, "45-59": 52, "60+": 65}
ACTIVITY = {"low": 1.4, "moderate": 1.6, "high": 1.8}
# ICMR-NIN 2020 reference adult energy needs (55 kg woman / 65 kg man)
ICMR_ENERGY = {"woman": {"low": 1660, "moderate": 2130, "high": 2720},
               "man": {"low": 2110, "moderate": 2710, "high": 3470}}
REF_WEIGHT = {"woman": 55, "man": 65}


def compute_targets(profile: dict | None, overrides: dict | None = None) -> dict:
    p = profile or {}
    group = p.get("refGroup", "woman")
    activity = p.get("activity", "moderate")
    goals = p.get("goals", [])
    weight, height = p.get("weightKg"), p.get("heightCm")
    age = AGE_MID.get(p.get("ageRange", "30-44"), 37)

    if weight and height:
        bmr = 10 * weight + 6.25 * height - 5 * age + (5 if group == "man" else -161)
        energy = bmr * ACTIVITY[activity]
        e_src = "Mifflin-St Jeor estimate from your height, weight and activity"
    else:
        energy = ICMR_ENERGY[group][activity]
        e_src = f"{ICMR}, reference body weight (add your weight for a personal estimate)"
    if "fatloss" in goals:
        energy *= 0.85
        e_src += "; reduced ~15% for your fat-loss goal"
    elif "muscle" in goals:
        energy *= 1.1
        e_src += "; raised ~10% for your muscle-gain goal"

    w = weight or REF_WEIGHT[group]
    g_per_kg = 1.2 if "muscle" in goals else 0.83
    protein = w * g_per_kg
    p_src = (f"{g_per_kg} g/kg x {w} kg" + ("" if weight else " (reference weight)") +
             ("; a common sports-nutrition starting point" if g_per_kg > 1 else f"; {ICMR}"))

    targets = {
        "energy": {"value": round(energy / 10) * 10, "unit": "kcal", "source": e_src},
        "protein": {"value": round(protein), "unit": "g", "source": p_src},
        "carbs": {"value": round(energy * 0.55 / 4), "unit": "g", "source": "~55% of energy (illustrative)"},
        "fat": {"value": round(energy * 0.25 / 9), "unit": "g", "source": "~25% of energy (illustrative)"},
    }
    for code, (val, src) in REFERENCE[group].items():
        targets[code] = {"value": val, "unit": NUTRIENTS[code]["unit"], "source": src}
    for code, val in (overrides or {}).items():
        if code in targets and isinstance(val, (int, float)) and val > 0:
            targets[code] = {"value": val, "unit": targets[code]["unit"], "source": "Your own target"}
    return targets
