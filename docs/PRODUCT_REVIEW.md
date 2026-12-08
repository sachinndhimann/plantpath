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
| Food innovation | 20 real vegan products sold in India (plant milk, curd, cheese, tofu, tempeh, seitan, mock meat, protein foods incl. Chanza and Proskii, one algal omega-3), with seller photos, buy links, where-to-buy, seller claims, listed-only nutrition, allergens, protein per ₹100 and compare up to 3. Listings read 7 Dec 2026. |
| User control | Export all data, delete everything, notification opt-in, configurable targets with sources. |
| States | Loading skeletons, empty states, error and retry, offline banner and offline app shell, allergy warnings, incomplete-data warnings. |

## Decisions made

- Stack: Next.js front end + FastAPI backend (Sachin, 7 Dec 2026). SQLite now; Postgres via `DATABASE_URL` later.
- Food data: IFCT 2017-style values with USDA fallback. Targets: ICMR-NIN 2020 (Sachin approved). Values are illustrative until the nutritionist replaces them with exact cited rows.
- Content review: a nutritionist will be assigned (Sachin). Every nutrition screen carries a "pending review" note until then.
- Transition pace is honoured by leaving some slots as "your own meal" rather than forcing plant meals.

## Open questions

1. **Products**: a label reader (`api/app/labels.py`) fills missing nutrition from seller page text and, with `ANTHROPIC_API_KEY`, from pack photos. Values are stored with source and date, never override seller-stated numbers, and are marked as software-read in the app. It has been tested on sample text only; run it once live and spot-check results against the physical packs. The catalogue now uses real listings (read 7 Dec 2026). Before launch: check each physical pack for the full nutrition panel and cross-contact statement (many sellers don't list them online), confirm image rights with brands (photos are hotlinked from seller listings), and decide whether to add affiliate links (none today).
2. **Prices**: prices are a dated snapshot from each linked listing. Decide on a refresh job (e.g. weekly) and how to handle out-of-stock items (Chanza showed sold out on its own site on 7 Dec).
3. **Recipe photography**: 15 of 19 recipes use openly licensed Wikimedia Commons photos (licence checked by `web/scripts/recipe-photos.mjs`, credits on `/credits` and under each recipe photo). Still illustrated: ragi porridge, palak tofu, tempeh tikka masala, mushroom matar. Add your own photos via `web/recipe-photos.json` (see README).
4. **Accounts and privacy**: Google sign-in is in. DPDP groundwork is in (privacy notice at `/privacy`, stored consent date and version, 18+ confirmation, withdraw-consent = erase). Still needed: a lawyer's review of the notice, a grievance contact (set `GRIEVANCE_EMAIL` on the host), the database region, a re-consent prompt when the notice version changes, and a policy for any under-18 sign-up (blocked for now).
5. **Hosting**: e.g. Vercel for `web/` and Render/Fly/Railway for `api/` with managed Postgres.
6. **Languages**: Hindi and regional language support.
7. **Reminders**: built on Web Push (VAPID keys, no paid service). A daily nudge at the person's chosen time (only if they haven't logged) and an optional Sunday recap nudge, driven by a GitHub Action every 15 minutes. Needs `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and the same job token as the label reader. Check delivery on a real Android phone and an installed iPhone app before relying on it. Medication or B12 reminders are not included and would need nutritionist and product review.
8. **City availability**: each product's `delivery` records only what the seller's own page says (pan-India, or named delivery areas), read 7 Dec 2026. Marketplace listings say "check your pincode". There is no per-store or per-pincode stock data. To go further, someone needs to confirm local stockists city by city (for example Chandigarh tricity), or the brands need to share store lists. Delivery areas change, so re-read them with prices.
9. **Make-it-yourself guides**: written by PlantPath from standard home methods (sources linked where checked). Have the nutritionist review the safety wording (soy milk boiling, curd and tofu storage times) and the allergen notes before launch.
10. **What to cook now**: ranks recipes by how many required, non-staple ingredients you have (a listed substitute counts). Oil, spices, salt and jaggery are assumed. It only knows the 19 sample recipes and 47 ingredients today, so results get better as the recipe library grows.
11. **Weekly recap**: `GET /api/recap/week`, shown at the top of Progress. Rule-based and free for everyone; "may need attention" wording only, and no judgement until at least 3 days are logged. The tips are generic food ideas: have the nutritionist review the wording.
12. **Myths & FAQ** (`/myths`, content in `web/src/lib/myths.ts`): 32 common objections and problems (the second batch drawn from recurring themes on r/exvegans, r/DebateAVegan and r/vegan, plus the Faunalytics lapsed-vegans survey) with a verdict (myth / half true / fair point), a short answer, detail, an Indian kitchen tip, one "next step" call to action, sources and an evidence-strength label. Written by PlantPath from the linked sources; no doses or diagnosis. Have the nutritionist review every answer, especially B12, calcium, iron, omega-3, soy/thyroid, pregnancy/children, mood, restrictive eating (mentions Tele-MANAS 14416) and diabetes. Questions, short answers and UI are in Hindi and Punjabi pending native-speaker review; details, tips and next steps are English for now. Source links were checked by search on 8 Dec 2026, not opened from the build sandbox.
