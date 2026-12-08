"use client";
import Link from "next/link";
import { Suspense, useDeferredValue, useState } from "react";
import { useSearchParams } from "next/navigation";
import DishArt from "@/components/DishArt";
import Icon from "@/components/Icon";
import { Empty, ErrorState, LoadingBlock } from "@/components/ui";
import { useApi } from "@/lib/api";
import { fmtNum, rupees } from "@/lib/format";
import type { RecipeCard } from "@/lib/types";

const SLOTS = [["", "All"], ["breakfast", "Breakfast"], ["lunch", "Lunch"], ["dinner", "Dinner"], ["snack", "Snacks"]] as const;
const TAGS = ["High protein", "Quick", "Budget", "Calcium", "Iron", "Omega-3", "One-pot", "No-cook"];

export default function RecipesPage() {
  return <Suspense fallback={<LoadingBlock rows={3} />}><RecipesFromUrl /></Suspense>;
}

function RecipesFromUrl() {
  const q = useSearchParams().get("q") ?? "";
  // Re-mount when the header search sends a new query.
  return <Recipes key={q} initialQ={q} />;
}

function Recipes({ initialQ }: { initialQ: string }) {
  const [q, setQ] = useState(initialQ);
  const dq = useDeferredValue(q);
  const [slot, setSlot] = useState("");
  const [tag, setTag] = useState("");
  const [saved, setSaved] = useState(false);
  const [quick, setQuick] = useState(false);
  const params = new URLSearchParams({ q: dq, ...(slot && { slot }), ...(tag && { tag }), ...(saved && { saved: "true" }), ...(quick && { maxMin: "30" }) });
  const { data, error, loading, reload } = useApi<RecipeCard[]>(`/recipes?${params}`);

  return (
    <div>
      <div className="page-head">
        <div><h1>Recipes</h1><p className="muted">Indian home cooking, fully measured, with cost and nutrition estimates.</p></div>
        <Link href="/recipes/new" className="btn sm"><Icon name="plus" size={18} /> Add a recipe</Link>
      </div>

      <div className="stack" style={{ gap: 12, marginBottom: 18 }}>
        <label className="search"><span className="sr-only">Search recipes</span><Icon name="search" size={20} stroke="var(--ink-2)" />
          <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dal, tofu, ragi, Punjabi…" />
        </label>
        <div className="chips" role="group" aria-label="Meal type">
          {SLOTS.map(([v, l]) => <button key={v} className="chip" aria-pressed={slot === v} onClick={() => setSlot(v)}>{l}</button>)}
          <span style={{ width: 1, background: "var(--line)", flex: "none" }} />
          <button className="chip" aria-pressed={quick} onClick={() => setQuick(!quick)}><Icon name="clock" size={16} /> 30 min or less</button>
          <button className="chip" aria-pressed={saved} onClick={() => setSaved(!saved)}><Icon name="heart" size={16} /> Saved</button>
        </div>
        <div className="chips" role="group" aria-label="Focus">
          {TAGS.map((t) => <button key={t} className="chip" aria-pressed={tag === t} onClick={() => setTag(tag === t ? "" : t)}>{t}</button>)}
        </div>
      </div>

      {error && !data && <ErrorState error={error} onRetry={reload} />}
      {loading && !data && <LoadingBlock rows={3} />}
      {data && data.length === 0 && (
        <Empty icon="search" title={saved ? "No saved recipes yet" : "No recipes match"} action={<button className="btn secondary" onClick={() => { setQ(""); setSlot(""); setTag(""); setSaved(false); setQuick(false); }}>Clear filters</button>}>
          {saved ? "Tap the heart on any recipe to keep it here." : "Try fewer filters or a different word."}
        </Empty>
      )}
      {data && data.length > 0 && (
        <div className="cards" aria-busy={loading}>
          {data.map((r) => (
            <Link key={r.id} href={`/recipes/${r.id}`} className="rcard">
              <DishArt id={r.id} art={r.art} hue={r.hue} title={r.title} />
              <div className="body">
                <div className="row between" style={{ flexWrap: "nowrap" }}>
                  <span className="tiny muted">{r.cuisine}{r.userCreated ? " · yours" : ""}</span>
                  {r.saved && <Icon name="heart" size={16} stroke="var(--danger)" label="Saved" />}
                </div>
                <h3>{r.title}</h3>
                <span className="small muted tnum">{r.minutes} min · {fmtNum(r.perServing.protein, 1)} g protein · {fmtNum(r.perServing.energy)} kcal · {rupees(r.costPerServing)}</span>
                <div className="row" style={{ gap: 6 }}>
                  {r.allergyConflicts.length > 0 && <span className="badge red"><Icon name="alert" size={13} /> Contains {r.allergyConflicts.join(", ")}</span>}
                  {r.incomplete.length > 0 && <span className="badge mustard">Incomplete data</span>}
                  {r.tags.slice(0, 2).map((t) => <span key={t} className="badge green">{t}</span>)}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
      <p className="tiny muted" style={{ marginTop: 18 }}>Recipe photos are openly licensed from Wikimedia Commons. <Link href="/credits">Photo credits</Link></p>
    </div>
  );
}
