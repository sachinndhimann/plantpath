"use client";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import DishArt from "@/components/DishArt";
import PhotoCredit from "@/components/PhotoCredit";
import ReportSheet from "@/components/ReportSheet";
import Icon from "@/components/Icon";
import { BackLink, Callout, ErrorState, LoadingBlock, ReviewNote, ServingStepper, Sheet, SourceBadge, useToast } from "@/components/ui";
import { api, isProRequired, useApi } from "@/lib/api";
import { SLOT_LABEL, addDays, dayLabel, fmtNum, localISO, qty, rupees } from "@/lib/format";
import { recipePhoto } from "@/lib/recipePhotos";
import type { Ingredient, RecipeDetail } from "@/lib/types";

const NUTRIENT_ROWS = [
  ["energy", "Energy", "kcal", 0], ["protein", "Protein", "g", 1], ["carbs", "Carbohydrate", "g", 1], ["fat", "Fat", "g", 1],
  ["fibre", "Fibre", "g", 1], ["iron", "Iron", "mg", 1], ["calcium", "Calcium", "mg", 0], ["zinc", "Zinc", "mg", 1],
  ["b12", "Vitamin B12", "µg", 2], ["vitd", "Vitamin D", "µg", 2], ["ala", "Omega-3 ALA", "g", 2],
] as const;

export default function RecipePage() {
  return <Suspense fallback={<LoadingBlock />}><RecipeInner /></Suspense>;
}

function RecipeInner() {
  const { id } = useParams<{ id: string }>();
  const sp = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const [servings, setServings] = useState<number | null>(sp.get("servings") ? Number(sp.get("servings")) : null);
  const path = `/recipes/${id}${servings ? `?servings=${servings}` : ""}`;
  const { data: r, error, loading, reload, setData } = useApi<RecipeDetail>(path);
  const { data: allIngs } = useApi<Ingredient[]>("/catalog/ingredients");
  const [doneSteps, setDoneSteps] = useState<number[]>([]);
  const [sheet, setSheet] = useState<null | "plan" | "report" | "cooked">(null);
  const [timer, setTimer] = useState<{ step: number; left: number } | null>(null);

  useEffect(() => {
    if (!timer) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (timer.left <= 0) { toast(`Step ${timer.step + 1} timer done`); setTimer(null); return; }
    const h = setTimeout(() => setTimer((t) => t && { ...t, left: t.left - 1 }), 1000);
    return () => clearTimeout(h);
  }, [timer, toast]);

  if (error && !r) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !r) return <LoadingBlock rows={4} />;
  if (!r) return null;

  const ingName = (iid: string) => allIngs?.find((i) => i.id === iid)?.name ?? iid;
  const sv = servings ?? r.servings;

  async function toggleSave() {
    const res = await api<{ saved: boolean }>(`/recipes/${id}/state`, { method: "PUT", body: { saved: !r!.saved } });
    setData({ ...r!, saved: res.saved });
    toast(res.saved ? "Saved to your recipes" : "Removed from saved");
  }
  async function setPantry(iid: string, have: boolean) {
    await api(`/pantry/${iid}`, { method: "PUT", body: { state: have ? "have" : "need" } });
    reload();
  }
  async function sub(original: string, replacement: string) {
    await api(`/recipes/${id}/subs`, { method: "PUT", body: { original, replacement: replacement === original ? null : replacement } });
    toast("Substitution applied. Nutrition and cost updated.");
    reload();
  }
  async function addMissing() {
    const res = await api<{ added: string[] }>(`/recipes/${id}/grocery`, { method: "POST", body: { servings: sv } });
    toast(res.added.length ? `Added ${res.added.length} items to your grocery list` : "You already have everything");
  }
  async function duplicate() {
    try {
      const res = await api<{ id: string }>(`/recipes/${id}/duplicate`, { method: "POST" });
      router.push(`/recipes/new?edit=${res.id}`);
    } catch (e) {
      toast((e as Error).message);
      if (isProRequired(e)) router.push("/pricing");
    }
  }

  const n = r.perServing as Record<string, number>;
  const photo = recipePhoto(r.id);
  return (
    <div>
      <BackLink href="/recipes">Recipes</BackLink>
      <div className="grid-2">
        <div className="stack">
          <div className="stack-sm" style={{ gap: 4 }}>
            <div className="hero"><DishArt id={r.id} art={r.art} hue={r.hue} title={r.title} sizes="(max-width: 900px) 100vw, 560px" priority /></div>
            {photo && <PhotoCredit photo={photo} />}
          </div>
          <div className="stack-sm">
            <span className="small muted">{r.cuisine} · {r.slots.map((s) => SLOT_LABEL[s]).join(", ")}</span>
            <h1>{r.title}</h1>
            <div className="row" style={{ gap: 6 }}>{r.tags.map((t) => <span key={t} className="badge green">{t}</span>)}<span className="badge outline">Vegan</span></div>
            <p className="small muted">Source: {r.source}.{photo ? " Photo shows a typical home-style version of this dish; yours may look a little different." : " Illustration shown until a photo of this dish is added."}</p>
          </div>
          <div className="row">
            <span className="row small" style={{ gap: 6 }}><Icon name="clock" size={18} /> Prep {r.prepMin} min · Cook {r.cookMin} min · <b>{r.prepMin + r.cookMin} min</b></span>
            <span className="badge outline">{r.difficulty}</span>
          </div>
          {r.equipment.length > 0 && <p className="small"><b>You&apos;ll need:</b> {r.equipment.join(", ")}</p>}
          {r.allergyConflicts.length > 0 && (
            <Callout kind="danger" title={`Contains ${r.allergyConflicts.join(", ")}`}>This recipe includes an ingredient you marked as an allergy. Use a substitute below if one is offered, or choose another recipe.</Callout>
          )}
          <div className="row">
            <button className="btn" onClick={() => setSheet("plan")}><Icon name="plan" size={18} /> Add to plan</button>
            <button className="btn secondary" onClick={addMissing}><Icon name="cart" size={18} /> Add missing to grocery</button>
            <button className="btn secondary" onClick={toggleSave} aria-pressed={r.saved}><Icon name="heart" size={18} stroke={r.saved ? "var(--danger)" : "currentColor"} /> {r.saved ? "Saved" : "Save"}</button>
          </div>

          <section className="card stack" aria-labelledby="ings">
            <div className="row between">
              <h2 id="ings">Ingredients</h2>
              <ServingStepper value={sv} onChange={(v) => { setServings(v); router.replace(`/recipes/${id}?servings=${v}`, { scroll: false }); }} min={1} max={20} />
            </div>
            <p className="tiny muted">Tick what you already have at home; the rest can go on your grocery list. Quantities scale with servings.</p>
            <div>
              {r.ingredients.map((i) => (
                <div key={i.id + (i.substitutedFrom ?? "")} className="ing">
                  <input type="checkbox" aria-label={`I have ${i.name}`} checked={i.pantry === "have"} onChange={(e) => setPantry(i.id, e.target.checked)} />
                  <span>
                    {i.name}{i.optional && <span className="muted small"> (optional)</span>}
                    {i.allergens.length > 0 && <span className="tiny muted"> · contains {i.allergens.join(", ")}</span>}
                    {i.substitutedFrom && <span className="badge mustard" style={{ marginLeft: 6 }}>Swapped</span>}
                    {i.missing.length > 0 && <span className="badge mustard" style={{ marginLeft: 6 }}>Partial data</span>}
                  </span>
                  <span className="num" style={{ fontWeight: 600 }}>{qty(i.amount, i.unit)}</span>
                  {i.subs.length > 0 && (
                    <label className="sub tiny row" style={{ gap: 6 }}>
                      <span className="muted">Substitute:</span>
                      <select className="input" style={{ minHeight: 34, padding: "4px 8px", fontSize: 14, width: "auto" }} value={i.id} onChange={(e) => sub(i.substitutedFrom ?? i.id, e.target.value)}>
                        <option value={i.id}>{i.name}</option>
                        {i.subs.map((s) => <option key={s} value={s}>{ingName(s)}</option>)}
                      </select>
                    </label>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="card stack" aria-labelledby="method">
            <h2 id="method">Method</h2>
            <ol className="steps">
              {r.steps.map((s, i) => (
                <li key={i} className={doneSteps.includes(i) ? "done" : ""}>
                  <button className="n" aria-label={`Mark step ${i + 1} ${doneSteps.includes(i) ? "not done" : "done"}`} onClick={() => setDoneSteps((d) => d.includes(i) ? d.filter((x) => x !== i) : [...d, i])}>{doneSteps.includes(i) ? <Icon name="check" size={16} /> : i + 1}</button>
                  <div className="stack-sm" style={{ gap: 4 }}>
                    <p>{s.text}</p>
                    {s.timerMin && (
                      timer?.step === i
                        ? <span className="badge mustard num" aria-live="polite"><Icon name="clock" size={13} /> {Math.floor(timer.left / 60)}:{String(timer.left % 60).padStart(2, "0")} <button className="btn ghost sm" style={{ minHeight: 24 }} onClick={() => setTimer(null)}>Stop</button></span>
                        : <button className="btn ghost sm" style={{ justifySelf: "start" }} onClick={() => setTimer({ step: i, left: s.timerMin! * 60 })}><Icon name="clock" size={16} /> {s.timerMin} min timer</button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <button className="btn mustard" onClick={() => setSheet("cooked")}><Icon name="pot" size={18} /> I cooked this</button>
          </section>
        </div>

        <aside className="stack">
          <section className="card stack" aria-labelledby="nut">
            <div className="row between"><h2 id="nut">Nutrition per serving</h2><SourceBadge confidence={r.confidence} incomplete={r.incomplete} sources={r.sources} /></div>
            {r.incomplete.length > 0 && (
              <Callout kind="warn" title="Estimate incomplete">
                No data yet for {r.incomplete.join(", ")} in one or more ingredients, so those totals are shown as lower bounds.
              </Callout>
            )}
            <table className="ntable">
              <tbody>
                {NUTRIENT_ROWS.map(([code, label, unit, d]) => (
                  <tr key={code}><td>{label}{r.incomplete.includes(code) && <span className="tiny muted"> (at least)</span>}</td><td className="num">{fmtNum(n[code] ?? 0, d)} {unit}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="tiny muted">Calculated from ingredient quantities using {r.sources.join(" and ").toLowerCase()} values (IFCT 2017-based, illustrative). Optional ingredients are not counted.</p>
          </section>
          <section className="card stack-sm" aria-labelledby="cost">
            <h2 id="cost">Cost estimate</h2>
            <div className="kv">
              <div><span className="tiny muted">This batch ({sv})</span><b className="num">{rupees(r.cost)}</b></div>
              <div><span className="tiny muted">Per serving</span><b className="num">{rupees(r.costPerServing)}</b></div>
            </div>
            <p className="tiny muted">Based on average ingredient prices, {r.priceDate}. Your local prices will differ.</p>
          </section>
          <section className="card flat stack-sm">
            <h3>More</h3>
            <div className="row">
              {r.userCreated ? <Link className="btn sm secondary" href={`/recipes/new?edit=${r.id}`}><Icon name="edit" size={16} /> Edit</Link>
                : <button className="btn sm secondary" onClick={duplicate}><Icon name="copy" size={16} /> Duplicate &amp; edit</button>}
              <Link className="btn sm ghost" href={`/community?recipe=${encodeURIComponent(r.id)}`}><Icon name="chat" size={16} /> See what people made</Link>
              <button className="btn sm ghost" onClick={() => setSheet("report")}><Icon name="alert" size={16} /> Report a problem</button>
            </div>
            {r.cooked > 0 && <p className="tiny muted">You&apos;ve cooked this {r.cooked} time{r.cooked > 1 ? "s" : ""}{r.rating ? ` · rated ${r.rating}/5` : ""}.</p>}
          </section>
          <ReviewNote />
        </aside>
      </div>

      {sheet === "plan" && <AddToPlanSheet recipeId={r.id} slots={r.slots} servings={sv} onClose={() => setSheet(null)} />}
      {sheet === "report" && <ReportSheet targetId={r.id} onClose={() => setSheet(null)} />}
      {sheet === "cooked" && <CookedSheet id={r.id} onClose={() => { setSheet(null); reload(); }} />}
    </div>
  );
}

function AddToPlanSheet({ recipeId, slots, servings, onClose }: { recipeId: string; slots: string[]; servings: number; onClose: () => void }) {
  const toast = useToast();
  const today = localISO();
  const [date, setDate] = useState(today);
  const [slot, setSlot] = useState(slots[0]);
  const [err, setErr] = useState<string | null>(null);
  async function add() {
    try {
      await api("/plan/add", { method: "POST", body: { recipeId, date, slot, servings } });
      toast("Added to your plan. Grocery list updated.");
      onClose();
    } catch (e) { setErr((e as Error).message); }
  }
  return (
    <Sheet title="Add to plan" onClose={onClose}>
      <div className="stack">
        <div className="chips wrap" role="group" aria-label="Day">
          {Array.from({ length: 7 }).map((_, i) => { const d = addDays(today, i); return <button key={d} className="chip" aria-pressed={date === d} onClick={() => setDate(d)}>{i === 0 ? "Today" : dayLabel(d, { weekday: "short", day: "numeric" })}</button>; })}
        </div>
        <div className="seg" role="group" aria-label="Meal">{["breakfast", "lunch", "snack", "dinner"].map((s) => <button key={s} aria-pressed={slot === s} onClick={() => setSlot(s)}>{SLOT_LABEL[s]}</button>)}</div>
        <p className="small muted">Replaces whatever is planned in that slot. {servings} servings.</p>
        {err && <Callout kind="danger">{err}</Callout>}
        <button className="btn" onClick={add}>Add to {dayLabel(date, { weekday: "long" })} {SLOT_LABEL[slot].toLowerCase()}</button>
      </div>
    </Sheet>
  );
}

function CookedSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const toast = useToast();
  const [rating, setRating] = useState(0);
  async function save() {
    await api(`/recipes/${id}/state`, { method: "PUT", body: { cooked: true, ...(rating && { rating }) } });
    toast("Nice! Logged as cooked.");
    onClose();
  }
  return (
    <Sheet title="How did it turn out?" onClose={onClose}>
      <div className="stack">
        <div className="row" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((s) => (
            <button key={s} className="iconbtn" role="radio" aria-checked={rating === s} aria-label={`${s} star${s > 1 ? "s" : ""}`} onClick={() => setRating(s)}>
              <Icon name="star" stroke={s <= rating ? "var(--mustard)" : "var(--ink-2)"} />
            </button>
          ))}
        </div>
        <p className="small muted">To count it in today&apos;s nutrition, log the meal from Home or My Plan.</p>
        <button className="btn" onClick={save}>Save</button>
      </div>
    </Sheet>
  );
}
