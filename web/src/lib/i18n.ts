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
