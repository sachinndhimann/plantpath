// PlantPath widget for Scriptable (iPhone and iPad). Free app: https://scriptable.app
// Shows today's protein against your estimate, plus energy, fibre, iron, calcium, meals logged
// and your next planned meal. Read-only: it can't change anything in your account.
//
// Setup: PlantPath > Profile > iPhone widget > "Make a widget token", then "Copy widget script".
// Paste into a new Scriptable script, run it once, then add a Scriptable widget to your Home Screen
// (or Lock Screen) and pick this script. Full steps: docs/ios-widget/README.md in the PlantPath repo.
//
// The token can also be set in the widget's "Parameter" field, or typed in when you run the script.

const SITE = "https://plantpath-nu.vercel.app";
const TOKEN = "";

const KEY = "plantpath.widgetToken";
const CACHE = "plantpath-widget-cache.json";

const C = {
  paper: Color.dynamic(new Color("#f6f2e8"), new Color("#1d211b")),
  ink: Color.dynamic(new Color("#252923"), new Color("#f1ede3")),
  muted: Color.dynamic(new Color("#6b6f66"), new Color("#a9aba2")),
  green: Color.dynamic(new Color("#2f5233"), new Color("#8fbf95")),
  leaf: new Color("#52765B"),
  mustard: new Color("#D99B28"),
  track: Color.dynamic(new Color("#e4dece"), new Color("#343a31")),
};
const SERIF = (size) => new Font("Georgia-Bold", size);
const SANS = (size) => Font.mediumSystemFont(size);
const SANS_B = (size) => Font.semiboldSystemFont(size);
const SLOT = { breakfast: "Breakfast", lunch: "Lunch", snack: "Snack", dinner: "Dinner" };
const NUTRIENTS = [["energy", "Energy"], ["fibre", "Fibre"], ["iron", "Iron"], ["calcium", "Calcium"]];

// ------------------------------------------------------------------ token

async function getToken() {
  const param = (args.widgetParameter || "").trim();
  if (param.startsWith("ppw_")) return param;
  if (TOKEN.startsWith("ppw_")) return TOKEN;
  if (Keychain.contains(KEY)) return Keychain.get(KEY);
  if (config.runsInApp) {
    const a = new Alert();
    a.title = "PlantPath widget token";
    a.message = "Make one in PlantPath > Profile > iPhone widget, then paste it here. It's saved in this phone's keychain.";
    a.addTextField("ppw_...");
    a.addAction("Save");
    a.addCancelAction("Cancel");
    if ((await a.presentAlert()) === 0) {
      const t = a.textFieldValue(0).trim();
      if (t.startsWith("ppw_")) { Keychain.set(KEY, t); return t; }
    }
  }
  return null;
}

// ------------------------------------------------------------------ data

const fm = FileManager.local();
const cachePath = fm.joinPath(fm.cacheDirectory(), CACHE);

async function load(token) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
  const req = new Request(`${SITE}/api/widget/today?tz=${encodeURIComponent(tz)}`);
  req.headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };
  req.timeoutInterval = 15;
  try {
    const body = await req.loadJSON();
    const status = req.response && req.response.statusCode;
    if (status === 401) return { error: body.detail || "Widget token not accepted. Make a new one in Profile." };
    if (status && status >= 400) throw new Error(`HTTP ${status}`);
    fm.writeString(cachePath, JSON.stringify(body));
    return { data: body };
  } catch (e) {
    if (fm.fileExists(cachePath)) {
      const cached = JSON.parse(fm.readString(cachePath));
      if (cached.date === localDate()) return { data: cached, stale: true };
    }
    return { error: "Couldn't reach PlantPath. It will try again soon." };
  }
}

function localDate() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// ------------------------------------------------------------------ drawing

function ring(size, frac, lineWidth, color, track = C.track) {
  const ctx = new DrawContext();
  ctx.size = new Size(size, size);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  const r = (size - lineWidth) / 2;
  const c = size / 2;
  arc(ctx, c, r, 0, 1, lineWidth, track);
  const f = Math.max(0, Math.min(frac, 1));
  if (f > 0) arc(ctx, c, r, 0, f, lineWidth, color);
  return ctx.getImage();
}

// Scriptable has no arc primitive: draw small dots along the circle (gives round ends too).
function arc(ctx, c, r, from, to, lineWidth, color) {
  ctx.setFillColor(color);
  const steps = Math.max(2, Math.round(240 * (to - from)));
  for (let i = 0; i <= steps; i++) {
    const a = (from + (to - from) * (i / steps)) * 2 * Math.PI - Math.PI / 2;
    const x = c + r * Math.cos(a), y = c + r * Math.sin(a);
    ctx.fillEllipse(new Rect(x - lineWidth / 2, y - lineWidth / 2, lineWidth, lineWidth));
  }
}

function bar(width, height, frac, color) {
  const ctx = new DrawContext();
  ctx.size = new Size(width, height);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  const path = (w) => { const p = new Path(); p.addRoundedRect(new Rect(0, 0, w, height), height / 2, height / 2); return p; };
  ctx.setFillColor(C.track);
  ctx.addPath(path(width));
  ctx.fillPath();
  const f = Math.max(0, Math.min(frac, 1));
  if (f > 0) {
    ctx.setFillColor(color);
    ctx.addPath(path(Math.max(height, width * f)));
    ctx.fillPath();
  }
  return ctx.getImage();
}

const frac = (n) => (n && n.target ? n.eaten / n.target : 0);
const num = (v) => (v >= 100 ? Math.round(v) : Math.round(v * 10) / 10);
// Mustard only once you're there: PlantPath is non-judgmental, so nothing turns red.
const colorFor = (f) => (f >= 1 ? C.mustard : C.leaf);

function text(stack, s, font, color, opts = {}) {
  const t = stack.addText(s);
  t.font = font;
  t.textColor = color || C.ink;
  if (opts.lines) t.lineLimit = opts.lines;
  if (opts.scale) t.minimumScaleFactor = opts.scale;
  return t;
}

function header(w, data, stale) {
  const row = w.addStack();
  row.centerAlignContent();
  text(row, "PLANTPATH", SANS_B(10), C.mustard);
  row.addSpacer();
  if (stale) text(row, "offline", SANS(10), C.muted);
}

function proteinBlock(stack, p, ringSize) {
  const z = stack.addStack();
  z.size = new Size(ringSize, ringSize);
  z.backgroundImage = ring(ringSize, frac(p), Math.round(ringSize * 0.1), colorFor(frac(p)));
  z.layoutVertically();
  z.centerAlignContent();
  z.addSpacer();
  const a = z.addStack(); a.addSpacer();
  text(a, `${Math.round(p.eaten)}`, SERIF(Math.round(ringSize * 0.27)), C.ink, { scale: 0.6 });
  a.addSpacer();
  const b = z.addStack(); b.addSpacer();
  text(b, `of ${p.target ?? "?"} g`, SANS(Math.round(ringSize * 0.11)), C.muted, { scale: 0.7 });
  b.addSpacer();
  z.addSpacer();
}

function small(w, d, stale) {
  header(w, d, stale);
  w.addSpacer(6);
  const row = w.addStack(); row.addSpacer();
  proteinBlock(row, d.nutrients.protein, 92);
  row.addSpacer();
  w.addSpacer(6);
  const f = w.addStack(); f.addSpacer();
  text(f, `Protein · ${d.meals.logged}/${d.meals.planned} meals`, SANS(11), C.muted, { scale: 0.7, lines: 1 });
  f.addSpacer();
}

function nutrientRows(stack, d, width) {
  for (const [code, label] of NUTRIENTS) {
    const n = d.nutrients[code];
    if (!n) continue;
    const r = stack.addStack();
    r.centerAlignContent();
    text(r, label, SANS(11), C.ink);
    r.addSpacer();
    text(r, `${num(n.eaten)}/${n.target ?? "?"} ${n.unit || ""}`, SANS(10), C.muted, { scale: 0.7 });
    stack.addSpacer(2);
    stack.addImage(bar(width, 5, frac(n), colorFor(frac(n)))).imageSize = new Size(width, 5);
    stack.addSpacer(5);
  }
}

function medium(w, d, stale, large) {
  header(w, d, stale);
  w.addSpacer(large ? 10 : 6);
  const row = w.addStack();
  const left = row.addStack();
  left.layoutVertically();
  proteinBlock(left, d.nutrients.protein, large ? 120 : 104);
  row.addSpacer(14);
  const right = row.addStack();
  right.layoutVertically();
  nutrientRows(right, d, large ? 182 : 196);
  w.addSpacer(large ? 12 : 4);
  const f = w.addStack();
  f.centerAlignContent();
  text(f, `${d.meals.logged} of ${d.meals.planned} meals logged`, SANS_B(11), C.green, { lines: 1, scale: 0.8 });
  if (d.nextMeal) {
    f.addSpacer(6);
    text(f, `Next: ${SLOT[d.nextMeal.slot] || d.nextMeal.slot}, ${d.nextMeal.title}`, SANS(11), C.muted, { lines: 1, scale: 0.7 });
  }
  if (large && d.tip) {
    w.addSpacer();
    text(w, d.tip, SANS(13), C.ink, { lines: 4, scale: 0.8 });
  }
}

function lockCircular(w, d) {
  const p = d.nutrients.protein;
  w.backgroundImage = ring(64, frac(p), 6, Color.white(), new Color("#ffffff", 0.3));
  w.addSpacer();
  const a = w.addStack(); a.addSpacer();
  text(a, `${Math.round(p.eaten)}`, SANS_B(16), Color.white(), { scale: 0.6 });
  a.addSpacer();
  const b = w.addStack(); b.addSpacer();
  text(b, "g", SANS(10), Color.white());
  b.addSpacer();
  w.addSpacer();
}

function lockRect(w, d) {
  const p = d.nutrients.protein;
  text(w, "PlantPath protein", SANS_B(12), Color.white(), { lines: 1 });
  text(w, `${Math.round(p.eaten)} of ${p.target ?? "?"} g`, SANS_B(18), Color.white(), { lines: 1, scale: 0.7 });
  text(w, `${d.meals.logged}/${d.meals.planned} meals · ${Math.round(d.nutrients.energy?.eaten || 0)} kcal`, SANS(12), Color.white(), { lines: 1, scale: 0.7 });
}

function errorView(w, msg, family) {
  if (family.startsWith("accessory")) {
    text(w, family === "accessoryCircular" ? "PP" : "PlantPath: open Scriptable to set up", SANS_B(12), Color.white(), { lines: 2, scale: 0.6 });
    return;
  }
  header(w, null, false);
  w.addSpacer();
  text(w, msg, SANS(12), C.ink, { lines: 5, scale: 0.7 });
  w.addSpacer();
}

// ------------------------------------------------------------------ main

async function build(family) {
  const w = new ListWidget();
  w.url = SITE + "/";
  const accessory = family.startsWith("accessory");
  if (!accessory) {
    w.backgroundColor = C.paper;
    w.setPadding(14, 14, 14, 14);
  }
  w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);

  const token = await getToken();
  if (!token) { errorView(w, "Open Scriptable and run this script to add your PlantPath widget token.", family); return w; }
  const res = await load(token);
  if (res.error) { errorView(w, res.error, family); return w; }
  const d = res.data;

  if (family === "accessoryCircular") lockCircular(w, d);
  else if (family === "accessoryRectangular") lockRect(w, d);
  else if (family === "accessoryInline") text(w, `Protein ${Math.round(d.nutrients.protein.eaten)}/${d.nutrients.protein.target ?? "?"} g`, SANS(12), Color.white());
  else if (family === "small") small(w, d, res.stale);
  else medium(w, d, res.stale, family === "large" || family === "extraLarge");
  return w;
}

const family = config.widgetFamily || "medium";
const widget = await build(family);
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
