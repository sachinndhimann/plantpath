# PlantPath iPhone widget

A Home Screen and Lock Screen widget that shows today's protein against your estimate, plus energy,
fibre, iron, calcium, meals logged and your next planned meal. Tap it to open PlantPath.

![Widget previews, light](preview-light.png)

It runs in **[Scriptable](https://apps.apple.com/app/scriptable/id1405459188)**, a free iOS app that
turns a small JavaScript file into a real iOS widget. That avoids needing a Mac, Xcode or a paid Apple
Developer account. A web app added to the Home Screen (a PWA) can't provide widgets on its own.

The widget script lives at [`web/public/widget/plantpath-widget.js`](../../web/public/widget/plantpath-widget.js)
and is served by the site at `/widget/plantpath-widget.js`.

## Set it up (about 2 minutes)

1. Install **Scriptable** from the App Store.
2. Open PlantPath on the phone, go to **Profile > iPhone widget** and tap **Make a widget token**.
3. Tap **Copy widget script**. Your token and the site address are already filled in.
4. Open Scriptable, tap **+**, paste, tap the title and name it **PlantPath**, then tap ▶︎ once.
   You should see a preview of the medium widget.
5. Go to the Home Screen, long-press an empty spot, tap **Edit > Add Widget**, search **Scriptable**,
   choose a size (small, medium or large) and tap **Add Widget**.
6. While still editing, tap the new widget and set **Script** to **PlantPath**. Tap outside to finish.
   Tapping the widget opens PlantPath.

**Lock Screen:** long-press the Lock Screen, tap **Customize > Lock Screen**, tap the widget area, add
Scriptable, then tap it and choose the PlantPath script. Circular shows a protein ring, rectangular shows
protein, meals and energy, inline shows protein only.

![Profile card](profile-card.png)

### Other ways to give it the token

The copied script already contains the token. If you'd rather keep the token out of the script, use the
plain script (open `https://plantpath-nu.vercel.app/widget/plantpath-widget.js`, or tap
**Copy token only** in Profile) and either:

- run the script once in Scriptable and paste the token when asked (it's kept in the phone's Keychain), or
- paste the token into the widget's **Parameter** field when editing the widget.

## How often it updates

iOS decides when widgets refresh. The script asks for a refresh every 15 minutes, which iOS usually
honours every 15 to 60 minutes depending on battery and how often you look at the widget. After logging
a meal, opening Scriptable or the widget's app will show the new numbers straight away. If the phone is
offline the widget shows the last numbers from today with an "offline" label.

## Privacy and security

- The token is **read-only**. It only works on `GET /api/widget/today`, which returns today's summary.
  It can't log meals, change settings, see history, export data or act as a sign-in.
- The server stores only a SHA-256 hash of the token. The token is shown once, when it's made.
- **Make a new token** replaces the old one, so any widget still using it stops updating.
  **Turn off widget** removes it. Deleting your account or withdrawing consent removes it too.
- The data export never contains the token or its hash.
- Keep the token private. Anyone who has it can see today's protein, nutrients, meal count, next meal
  name and first name.

## Troubleshooting

| What you see | What to do |
|---|---|
| "Open Scriptable and run this script…" | The script has no token. Copy the script again from Profile, or run it once and paste the token. |
| "This widget token was replaced or turned off" | You made a new token or turned it off. Make a new one and paste the new script. |
| "Couldn't reach PlantPath" | No connection or the site is down. It retries on its own. |
| Numbers look a few minutes old | Normal: iOS refreshes widgets on its own schedule. |
| Everything is 0 | Nothing is logged for today yet, in your phone's time zone. |

## API

`GET /api/widget/today?tz=Asia/Kolkata` with `Authorization: Bearer ppw_…`

```json
{
  "date": "2026-12-16", "tz": "Asia/Kolkata", "name": "Sachin",
  "nutrients": {
    "protein": {"eaten": 54.6, "target": 78, "unit": "g", "planned": 81},
    "energy": {"eaten": 1240, "target": 2350, "unit": "kcal", "planned": 2300},
    "fibre": {"...": "..."}, "iron": {"...": "..."}, "calcium": {"...": "..."}
  },
  "meals": {"logged": 2, "planned": 4},
  "nextMeal": {"slot": "dinner", "title": "Rajma chawal"},
  "powderProtein": 0,
  "tip": "Pair dal, chana or greens with lemon or tomato…",
  "updatedAt": "2026-12-16T09:12:00+00:00"
}
```

`tz` is the phone's time zone, used to pick "today". Without it the server uses the time zone saved for
reminders, then Asia/Kolkata. Numbers are the same estimates as the Home screen (food tables and labels,
pending nutritionist review). Protein powder from Nutrient guide > Protein is included.

Token management (signed-in session or guest): `GET /api/me/widget`, `POST /api/me/widget/token`
(returns the token once), `DELETE /api/me/widget/token`.

## Native widget later (SwiftUI + WidgetKit)

A native widget would look and behave most like an Apple widget (no "Scriptable" label, App Store
install, interactive buttons such as "log this meal" on iOS 17+). It needs:

- a Mac with Xcode, and an Apple Developer Program membership (US$99 a year) to install it on phones
  beyond a 7-day test build or to ship it on the App Store;
- a small native app to hold the widget (for example a thin SwiftUI app or a Capacitor wrapper around
  the web app), with App Review, since a widget can't be installed by itself;
- the same `/api/widget/today` endpoint, so nothing on the server changes.

Recommendation: use the Scriptable widget now; consider native once PlantPath goes to the App Store.
