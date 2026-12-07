# Handoff review and MVP status

Source: *PlantPath Product design & build handoff* (December 2026).

## What the MVP covers

| Handoff MVP feature | Status in this build |
| --- | --- |
| Onboarding | Eating pattern, transition pace, goals, optional body data with "why we ask", meals/day, cooking time, budget, household size, cuisines, dislikes, allergies, iodised salt, consent. Editable later. |
| Recipe library | Search and filters, measured ingredients that scale with servings, steps with timers, cost per batch and per serving, per-serving nutrition with source/confidence, substitutions that update nutrition and cost (or flag incomplete data), pantry check, add missing items to grocery, save, rate, duplicate/edit, create, report. URL import shown as not yet enabled. |
| Meal planner | 7-day rule-based plan that respects pace, allergies, dislikes, cooking time, budget and goals. Swap (closest protein/energy first, with reason), skip, edit servings, regenerate (keeps logged meals), accept. |
| Daily tracking | Eaten / partly eaten (any portion) / skipped / ate something else (user entry). Consumed totals come from logs only. Supportive recap and one practical suggestion. |
| Nutrient awareness | Guide for B12, D, iron, calcium, iodine, omega-3, zinc, protein, B2, selenium, choline, vitamin A. B12 set-up prompt, supplement log (not prescribing), safety and "see a doctor" messaging, references. |
| Grocery & pantry | Consolidated across recipes, need / have / purchased / optional, custom items, share or copy list, cost still to buy. |
| Food innovation | Sample catalogue with label checked flag, last-verified date, protein per ₹100, allergens, compare up to 3, sponsored label, user notes kept separate. |
| User control | Export all data, delete everything, notification opt-in, configurable targets with sources. |
| States | Loading skeletons, empty states, error and retry, offline banner and offline app shell, allergy warnings, incomplete-data warnings. |

## Decisions made

- Stack: Next.js front end + FastAPI backend (Sachin, 7 Dec 2026). SQLite now; Postgres via `DATABASE_URL` later.
- Food data: IFCT 2017-style values with USDA fallback. Targets: ICMR-NIN 2020 (Sachin approved). Values are illustrative until the nutritionist replaces them with exact cited rows.
- Content review: a nutritionist will be assigned (Sachin). Every nutrition screen carries a "pending review" note until then.
- Transition pace is honoured by leaving some slots as "your own meal" rather than forcing plant meals.

## Open questions

1. **Products**: verify Chanza, ProSkii and others SKU by SKU (ingredients, allergen/cross-contact, price, date) before they replace the fictional samples.
2. **Prices**: where ₹ prices come from and how often they refresh (currently static sample prices, dated).
3. **Recipe photography**: source and licence. Illustrations are used until then.
4. **Accounts and privacy**: login method, hosting region, and DPDP Act 2023 compliance (consent records, deletion SLAs).
5. **Hosting**: e.g. Vercel for `web/` and Render/Fly/Railway for `api/` with managed Postgres.
6. **Languages**: Hindi and regional language support.
7. **Reminders**: push notifications need a push service and VAPID keys; the opt-in UI and stored preference are in place.
