"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import DishArt from "@/components/DishArt";
import Icon from "@/components/Icon";
import { Callout, Empty, ErrorState, LoadingBlock } from "@/components/ui";
import { useApi } from "@/lib/api";
import { fmtNum, rupees } from "@/lib/format";
import { useT } from "@/lib/i18n";
import type { CookNow, Ingredient } from "@/lib/types";

const KEY = "pp_cook_have";

export default function CookNowPage() {
  const tr = useT();
  const [have, setHave] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; }
  });
  const [usePantry, setUsePantry] = useState(true);
  const [q, setQ] = useState("");
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(have)); } catch {} }, [have]);

  const hour = new Date().getHours();
  const path = `/cook/now?hour=${hour}&usePantry=${usePantry}&have=${have.join(",")}`;
  const { data, error, loading, reload } = useApi<CookNow>(path);
  const { data: all } = useApi<Ingredient[]>("/catalog/ingredients");

  const names = useMemo(() => Object.fromEntries((all ?? []).map((i) => [i.id, i.name.split(" (")[0]])), [all]);
  const matches = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t || !all) return [];
    return all.filter((i) => !have.includes(i.id) && i.name.toLowerCase().includes(t)).slice(0, 8);
  }, [q, all, have]);
  const toggle = (id: string) => setHave((h) => (h.includes(id) ? h.filter((x) => x !== id) : [...h, id]));

  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <LoadingBlock rows={4} />;
  const plan = data.yourPlan?.recipe;
  const pantryOnly = data.have.filter((h) => h.fromPantry);

  return (
    <div className="stack">
      <div className="page-head"><div>
        <h1>{tr("What to cook now")}</h1>
        <p className="muted">{tr("Tell us what’s in your kitchen and we’ll show what you can make, and what’s missing for the rest.")}</p>
      </div></div>

      {plan && data.yourPlan && (
        <section className="card stack-sm" aria-label={tr("From your plan")}>
          <span className="badge mustard">{tr("On your plan for {slot}", { slot: tr(data.slotLabel) })}</span>
          <div className="row" style={{ gap: 14, flexWrap: "nowrap" }}>
            <div style={{ width: 84, flex: "none" }}><DishArt id={plan.id} art={plan.art} hue={plan.hue} title={plan.title} sizes="84px" /></div>
            <div className="stack-sm">
              <h2 style={{ margin: 0 }}><Link href={`/recipes/${plan.id}`}>{plan.title}</Link></h2>
              <p className="small muted" style={{ margin: 0 }}>{plan.minutes} {tr("min")} · {fmtNum(plan.perServing.protein ?? 0)} {tr("g protein per serving")} · {rupees(plan.costPerServing)} {tr("a serving")}</p>
            </div>
          </div>
          <Link className="btn sm" style={{ justifySelf: "start" }} href="/">{tr("Log it from Home")}</Link>
        </section>
      )}

      <section className="card stack-sm" aria-labelledby="have-h">
        <h2 id="have-h">{tr("What I have")}</h2>
        <input className="input" type="search" placeholder={tr("Add an ingredient: dal, spinach, tofu…")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={tr("Search ingredients")} />
        {matches.length > 0 && (
          <div className="chips wrap">{matches.map((i) => (
            <button key={i.id} className="chip" onClick={() => { toggle(i.id); setQ(""); }}><Icon name="plus" size={14} /> {i.name.split(" (")[0]}</button>
          ))}</div>
        )}
        {have.length > 0 ? (
          <div className="chips wrap">{have.map((id) => (
            <button key={id} className="chip" aria-pressed="true" onClick={() => toggle(id)} title={tr("Remove")}>{names[id] ?? id} <Icon name="x" size={14} /></button>
          ))}</div>
        ) : <p className="small muted">{tr("Nothing added yet. Suggestions below are by time of day and your preferences.")}</p>}
        <label className="row" style={{ flexWrap: "nowrap", gap: 10 }}>
          <input type="checkbox" checked={usePantry} onChange={(e) => setUsePantry(e.target.checked)} style={{ width: 22, height: 22, accentColor: "var(--leaf)" }} />
          <span className="small">{tr("Also count items marked “have” in my")} <Link href="/grocery">{tr("grocery list")}</Link>{pantryOnly.length ? `: ${pantryOnly.map((h) => h.name).join(", ")}` : ""}</span>
        </label>
        <p className="tiny muted">{data.staplesAssumed} {tr("Recipes with your allergies or dislikes are left out.")}</p>
      </section>

      <section className="stack-sm" aria-labelledby="sug-h" aria-busy={loading}>
        <h2 id="sug-h">{data.have.length ? tr("You could make") : tr("Ideas for {slot}", { slot: tr(data.slotLabel) })}</h2>
        {data.suggestions.length === 0 ? (
          <Empty icon="recipes" title={tr("No safe matches")}>{tr("Your allergies or dislikes ruled out every recipe. Add your own recipes from Recipes.")}</Empty>
        ) : (
          <div className="stack-sm">{data.suggestions.map((s) => (
            <Link key={s.recipe.id} href={`/recipes/${s.recipe.id}`} className="card row" style={{ gap: 14, flexWrap: "nowrap", alignItems: "center", textDecoration: "none", color: "inherit" }}>
              <div style={{ width: 84, flex: "none" }}><DishArt id={s.recipe.id} art={s.recipe.art} hue={s.recipe.hue} title={s.recipe.title} sizes="84px" /></div>
              <div className="stack-sm" style={{ flex: 1, minWidth: 0 }}>
                <h3 style={{ margin: 0 }}>{s.recipe.title}</h3>
                <p className="tiny muted" style={{ margin: 0 }}>{s.recipe.minutes} {tr("min")} · {s.recipe.difficulty}{s.slotMatch ? "" : ` · ${tr("usually not {slot}", { slot: tr(data.slotLabel) })}`}</p>
                {data.have.length > 0 && (s.canCookNow
                  ? <span className="badge green"><Icon name="check" size={13} /> {tr("You have everything")}</span>
                  : <span className="small">{tr("{a} of {b} ingredients", { a: String(s.haveCount), b: String(s.needCount) })} · <b>{tr("missing:")}</b> {s.missing.map((m) => m.name).join(", ")}</span>)}
              </div>
            </Link>
          ))}</div>
        )}
      </section>
      <Callout kind="info">{tr("Nutrition estimates and recipes are educational. Check labels for allergens.")}</Callout>
    </div>
  );
}
