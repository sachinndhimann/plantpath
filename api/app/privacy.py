"""Privacy notice and consent version (India's DPDP Act 2023).

This is a plain-language notice written for the product, not legal advice. Have a lawyer
review it before launch. Bump VERSION whenever the notice changes in a way users should
re-accept.
"""
from __future__ import annotations

import os

VERSION = "2026-12-09"


def contact() -> str | None:
    """Where users can send privacy requests or complaints (set GRIEVANCE_EMAIL on the host)."""
    return (os.environ.get("GRIEVANCE_EMAIL") or "").strip() or None


def notice() -> dict:
    return {
        "version": VERSION,
        "contact": contact(),
        "minAge": 18,
        "collect": [
            {"what": "Profile you enter", "detail": "Name, eating pattern, goals, age range, optional height and weight, activity, meals per day, cooking time, budget, household size, cuisines, dislikes, allergies, iodised salt."},
            {"what": "What you log", "detail": "Meals eaten and how plant-based they were, your starting point if you set one, weight entries, supplements, pantry, saved products and your own recipes."},
            {"what": "Account details", "detail": "If you sign in with Google: your email, name and picture. Guests are identified by a random id stored on your device."},
            {"what": "City (optional)", "detail": "The city you pick. If you use current location, your device works out the nearest city and only the city name is sent. Coordinates never leave your device."},
            {"what": "Reminders (optional)", "detail": "If you turn reminders on, we store your device's push address (given by your browser) and your reminder time. Notifications are delivered through your browser's push service, such as Google, Apple or Mozilla."},
            {"what": "Community posts (optional)", "detail": "If you share a dish: your photos or video, what you write, and your comments. They're public to other PlantPath users with your first name and last initial. We remove photo location and camera data (EXIF) and blank the location fields in videos before anyone sees them. Reports you make are seen only by moderators."},
            {"what": "Payments (Pro only)", "detail": "Razorpay handles your payment. We store your plan status and subscription id, never your card or UPI details."},
        ],
        "why": [
            "To build and adjust your meal plan and nutrient estimates.",
            "To keep your logs, recipes and settings between visits and devices.",
            "To run Pro plans and, if you turn them on, reminders.",
        ],
        "notDoing": [
            "We don't sell your data or share it with food brands.",
            "We don't use your data for ads. Sponsored or affiliate links are always labelled.",
        ],
        "processors": [
            {"name": "Vercel", "role": "Hosts the app"},
            {"name": "Neon (Postgres)", "role": "Stores your data"},
            {"name": "Google", "role": "Sign-in, only if you choose it"},
            {"name": "Razorpay", "role": "Payments, only if you subscribe to Pro"},
            {"name": "Amazon Web Services (S3, Mumbai)", "role": "Stores Community photos and videos, only if you post"},
        ],
        "keep": "We keep your data until you delete it. Deleting your data removes your profile, plan, logs, pantry, recipes, supplements, saved items, weights, Community posts, photos, videos and comments, and your account.",
        "rights": [
            "See your data: Profile → Export my data.",
            "Correct it: edit your profile and logs any time.",
            "Erase it: Profile → Delete everything.",
            "Withdraw consent: Profile → Withdraw consent. This also erases your data, because PlantPath can't work without it.",
            "Complain: write to the contact above. If you're not satisfied, you can approach the Data Protection Board of India.",
        ],
        "health": "Weight, height, diet and supplement entries are sensitive. They're used only to personalise PlantPath and are never shown to anyone else.",
        "children": "PlantPath is for people aged 18 and over. Please don't create a profile for a child.",
    }
