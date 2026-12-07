export function localISO(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseLocal(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso: string, n: number): string {
  const d = parseLocal(iso);
  d.setDate(d.getDate() + n);
  return localISO(d);
}

export function dayLabel(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }, locale = "en-IN") {
  return parseLocal(iso).toLocaleDateString(locale, opts);
}

export function qty(amount: number, unit: "g" | "ml" | string): string {
  if (unit === "g") return amount >= 1000 ? `${trim(amount / 1000)} kg` : `${Math.round(amount)} g`;
  if (unit === "ml") return amount >= 1000 ? `${trim(amount / 1000)} L` : `${Math.round(amount)} ml`;
  return `${trim(amount)} ${unit}`;
}

function trim(n: number) {
  return (Math.round(n * 100) / 100).toString();
}

export const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export function fmtNum(v: number | undefined, digits = 0): string {
  if (v === undefined || Number.isNaN(v)) return "–";
  if (digits === 0) return Math.round(v).toLocaleString("en-IN");
  return (Math.round(v * 10 ** digits) / 10 ** digits).toString();
}

export const SLOT_LABEL: Record<string, string> = { breakfast: "Breakfast", lunch: "Lunch", snack: "Snack", dinner: "Dinner" };

/** 1 → "1 serving", 1.5 → "1½ servings", 0.75 → "¾ serving". */
export function servingsLabel(n: number, tr: (s: string) => string = (s) => s): string {
  const whole = Math.floor(n), frac = Math.round((n - whole) * 4) / 4;
  const f = frac === 0.25 ? "¼" : frac === 0.5 ? "½" : frac === 0.75 ? "¾" : "";
  const txt = whole === 0 && f ? f : `${whole}${f}`;
  return `${txt} ${tr(n > 1 ? "servings" : "serving")}`;
}
