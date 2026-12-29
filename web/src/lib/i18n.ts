"use client";
import { useCallback, useSyncExternalStore } from "react";
import { hi } from "./lang/hi";
import { pa } from "./lang/pa";

export type Lang = "en" | "hi" | "pa";
export const LANGS: { code: Lang; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "pa", label: "Punjabi", native: "ਪੰਜਾਬੀ" },
];

const KEY = "pp_lang";
const EVT = "plantpath:lang";
const DICTS: Record<Lang, Record<string, string> | null> = { en: null, hi, pa };

function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); };
}
function read(): Lang {
  try { const v = localStorage.getItem(KEY); return v === "hi" || v === "pa" ? v : "en"; } catch { return "en"; }
}

/** The chosen language, kept on this device. English until the person picks another. */
export function useLang(): [Lang, (l: Lang) => void] {
  const lang = useSyncExternalStore(subscribe, read, () => "en" as Lang);
  const set = useCallback((l: Lang) => {
    try { localStorage.setItem(KEY, l); } catch {}
    window.dispatchEvent(new Event(EVT));
  }, []);
  return [lang, set];
}

/** Intl locale for dates in the chosen language. */
export const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", pa: "pa-IN" };

export type T = (en: string, vars?: Record<string, string | number>) => string;

/**
 * Translate an English UI string. The English text is the key, so a missing translation
 * simply shows English. Use {name} placeholders for values: tr("Day {n} of 7", { n: 2 }).
 */
export function useT(): T {
  const [lang] = useLang();
  const dict = DICTS[lang];
  return useCallback((en, vars) => {
    let s = (dict && dict[en]) || en;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  }, [dict]);
}

/** Sentences the server builds with numbers in them. Each maps to a translatable template. */
const PATTERNS: [RegExp, string, (m: RegExpMatchArray) => Record<string, string | number>][] = [
  [/^You logged something on (\d+) of 7 days\.$/, "You logged something on {a} of 7 days.", (m) => ({ a: m[1] })],
  [/^You logged (\d+) of (\d+) planned meals\.$/, "You logged {a} of {b} planned meals.", (m) => ({ a: m[1], b: m[2] })],
  [/^(\d+) plant-based (?:meal|meals) logged\.$/, "{a} plant-based meals logged.", (m) => ({ a: m[1] })],
  [/^You logged on (\d+) of 7 days, so it's still early to read patterns\.$/, "You logged on {a} of 7 days, so it's still early to read patterns.", (m) => ({ a: m[1] })],
  [/^You logged on (\d+) of 7 days\. Add energy or protein to a few meals to see nutrient patterns\.$/, "You logged on {a} of 7 days. Add energy or protein to a few meals to see nutrient patterns.", (m) => ({ a: m[1] })],
  [/^A good base this week, with (\d+) (?:nutrient|nutrients) that may need attention\.$/, "A good base this week, with {a} that may need attention.", (m) => ({ a: m[1] })],
  [/^(.+) is on track with your estimate\.$/, "{a} is on track with your estimate.", (m) => ({ a: m[1] })],
];

/** Translate a sentence written by the server: an exact match first, then the numbered patterns. */
export function useTS(): (s: string) => string {
  const tr = useT();
  return useCallback((s) => {
    const exact = tr(s);
    if (exact !== s) return exact;
    for (const [re, tpl, vars] of PATTERNS) {
      const m = s.match(re);
      if (m) return tr(tpl, vars(m));
    }
    return s;
  }, [tr]);
}
