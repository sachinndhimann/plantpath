"use client";
import Link from "next/link";
import { useState } from "react";
import DishArt from "./DishArt";
import Icon from "./Icon";
import { Callout, LoadingBlock, ServingStepper, Sheet, useToast, ErrorState } from "./ui";
import { api, useApi } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { SLOT_LABEL, fmtNum, rupees, servingsLabel } from "@/lib/format";
import type { DishArt as DishArtT, Meal, Nutrients } from "@/lib/types";

/** Servings this meal counts for: what was logged, else the planned portion. */
function eatPortion(meal: Meal): number {
  return ["eaten", "partial", "other"].includes(meal.status) ? meal.portion : meal.planPortion || 1;
}

const STATUS: Record<string, { label: string; icon: string }> = {
  eaten: { label: "Eaten", icon: "check" },
  partial: { label: "Partly eaten", icon: "check" },
  skipped: { label: "Skipped", icon: "minus" },
  other: { label: "Ate something else", icon: "swap" },
};

export function MealCard({ meal, isNext, onChanged, compact, canLog = true, future = false, children }: {
  meal: Meal; isNext?: boolean; onChanged: () => void; compact?: boolean; canLog?: boolean; future?: boolean; children?: React.ReactNode;
}) {
  const tr = useT();
  const [sheet, setSheet] = useState<null | "log" | "swap" | "own">(null);
  const r = meal.recipe;
  const st = STATUS[meal.status];
  const done = meal.status !== "planned";

  return (
    <article className={`meal ${isNext ? "next" : ""} ${meal.status === "skipped" ? "dim" : ""}`} aria-label={`${tr(SLOT_LABEL[meal.slot])}: ${r?.title ?? tr("your own meal")}`}>
      {r ? (
        <Link href={`/recipes/${r.id}?servings=${meal.servings}`} aria-hidden tabIndex={-1} style={{ display: "block" }}>
          <DishArt id={r.id} art={r.art} hue={r.hue} title={r.title} />
        </Link>
      ) : (
        <div className="art" style={{ display: "grid", placeItems: "center", background: "var(--cream-2)", borderRadius: 12, height: 72, aspectRatio: "auto" }}><Icon name="pot" size={28} stroke="var(--ink-2)" /></div>
      )}
      <div className="stack-sm" style={{ gap: 2 }}>
        <span className="slot-label">{tr(SLOT_LABEL[meal.slot])}{isNext && ` · ${tr("up next")}`}</span>
        {r ? <Link className="title" href={`/recipes/${r.id}?servings=${meal.servings}`}>{r.title}</Link> : <span className="title">{tr("Your own meal")}</span>}
        {r && !compact && (
          <span className="small muted tnum">
            {servingsLabel(eatPortion(meal), tr)} · {fmtNum((r.perServing.energy ?? 0) * eatPortion(meal))} kcal · {fmtNum((r.perServing.protein ?? 0) * eatPortion(meal), 1)} {tr("g protein")} · {r.minutes} {tr("min")} · {rupees(r.costPerServing)}/{tr("serving")}
          </span>
        )}
        {r && compact && <span className="tiny muted tnum">{servingsLabel(eatPortion(meal), tr)} · {fmtNum((r.perServing.protein ?? 0) * eatPortion(meal), 1)} {tr("g protein")} · {r.minutes} {tr("min")}</span>}
        {!r && !compact && <span className="small muted">{tr("Not planned. Eat as usual, and log it if you like.")}</span>}
        {r && r.allergyConflicts.length > 0 && <span className="badge red"><Icon name="alert" size={13} /> {tr("Contains")} {r.allergyConflicts.join(", ")}</span>}
        {st && <span className={`status ${meal.status}`}><Icon name={st.icon} size={16} /> {tr(st.label)}{meal.status === "partial" ? ` (${servingsLabel(meal.portion, tr)})` : ""}</span>}
      </div>
      {canLog && (
        <div className="actions">
          {r && !done && !future && <button className="btn sm" onClick={() => setSheet("log")}>{tr("Log meal")}</button>}
          {!r && !done && !future && <button className="btn sm secondary" onClick={() => setSheet("own")}>{tr("Log what I ate")}</button>}
          {done && <button className="btn sm secondary" onClick={() => setSheet(r ? "log" : "own")}>{tr("Change")}</button>}
          {children}
          {!done && <button className="btn sm ghost" onClick={() => setSheet("swap")} aria-label={r ? `${tr("Swap")} ${r.title}` : tr("Plan a plant-based meal here")}><Icon name="swap" size={18} /> {r ? tr("Swap") : tr("Plan one")}</button>}
        </div>
      )}
      {sheet === "log" && r && <LogSheet meal={meal} onClose={() => setSheet(null)} onDone={() => { setSheet(null); onChanged(); }} onOther={() => setSheet("own")} />}
      {sheet === "own" && <OwnMealSheet meal={meal} onClose={() => setSheet(null)} onDone={() => { setSheet(null); onChanged(); }} />}
      {sheet === "swap" && <SwapSheet meal={meal} onClose={() => setSheet(null)} onDone={() => { setSheet(null); onChanged(); }} />}
    </article>
  );
}

/** Compact dashboard row: one tap marks a planned dish as eaten; "more" opens the full log options. */
export function MealRow({ meal, isNext, onChanged }: { meal: Meal; isNext?: boolean; onChanged: () => void }) {
  const toast = useToast();
  const tr = useT();
  const [sheet, setSheet] = useState<null | "log" | "swap" | "own">(null);
  const [busy, setBusy] = useState(false);
  const r = meal.recipe;
  const done = meal.status !== "planned";
  const st = STATUS[meal.status];
  const slot = tr(SLOT_LABEL[meal.slot]);

  async function quickLog() {
    if (!r) { setSheet("own"); return; }
    if (done) { setSheet("log"); return; }
    setBusy(true);
    try {
      await api(`/plan/meals/${meal.id}/log`, { method: "POST", body: { status: "eaten", portion: meal.planPortion || 1 } });
      toast(tr("{slot} logged. Nutrition updated.", { slot }));
      onChanged();
    } catch (e) { toast((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="mrow">
      {r ? (
        <Link href={`/recipes/${r.id}?servings=${meal.servings}`} className="thumb" aria-hidden tabIndex={-1}><DishArt id={r.id} art={r.art} hue={r.hue} title={r.title} /></Link>
      ) : (
        <span className="thumb own"><Icon name="pot" size={24} stroke="var(--ink-2)" /></span>
      )}
      <div>
        <span className="sl">{slot}{isNext && <span className="next">{tr("Up next")}</span>}</span>
        {r ? <Link className="t" href={`/recipes/${r.id}?servings=${meal.servings}`}>{r.title}</Link> : <span className="t">{tr("Your own meal")}</span>}
        <span className="meta tnum">
          {st ? <>{tr(st.label)}{r ? " · " : ""}</> : null}
          {r ? `${servingsLabel(eatPortion(meal), tr)} · ${fmtNum((r.perServing.energy ?? 0) * eatPortion(meal))} kcal · ${fmtNum((r.perServing.protein ?? 0) * eatPortion(meal), 1)} ${tr("g protein")}` : !st ? tr("Eat as usual, log it if you like") : ""}
        </span>
      </div>
      <div className="acts">
        <button className="more" onClick={() => setSheet("swap")} aria-label={r ? `${tr("Swap")} ${r.title}` : tr("Plan a plant-based {slot}", { slot })} title={tr("Swap")} hidden={done}><Icon name="swap" size={18} /></button>
        {r && <button className="more" onClick={() => setSheet("log")} aria-label={tr("More ways to log {slot}", { slot })} title={tr("More options")}><Icon name="dots" size={18} /></button>}
        <button className={`check ${meal.status}`} aria-pressed={done} disabled={busy} onClick={quickLog}
          aria-label={done ? `${slot}: ${tr(st?.label ?? "")}. ${tr("Change")}` : r ? tr("Mark {slot} as eaten", { slot }) : tr("Log what you ate for {slot}", { slot })}>
          <Icon name={st?.icon ?? (r ? "check" : "plus")} size={20} stroke={!done && !r ? "var(--ink-2)" : "currentColor"} />
        </button>
      </div>
      {sheet === "log" && r && <LogSheet meal={meal} onClose={() => setSheet(null)} onDone={() => { setSheet(null); onChanged(); }} onOther={() => setSheet("own")} />}
      {sheet === "own" && <OwnMealSheet meal={meal} onClose={() => setSheet(null)} onDone={() => { setSheet(null); onChanged(); }} />}
      {sheet === "swap" && <SwapSheet meal={meal} onClose={() => setSheet(null)} onDone={() => { setSheet(null); onChanged(); }} />}
    </div>
  );
}

function LogSheet({ meal, onClose, onDone, onOther }: { meal: Meal; onClose: () => void; onDone: () => void; onOther: () => void }) {
  const toast = useToast();
  const tr = useT();
  const planned = meal.planPortion || 1;
  const [portion, setPortion] = useState(meal.status === "partial" || meal.status === "eaten" ? meal.portion : planned);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function log(status: string, p?: number) {
    setBusy(true);
    setErr(null);
    try {
      await api(`/plan/meals/${meal.id}/log`, { method: "POST", body: { status, portion: p } });
      toast(status === "planned" ? tr("Log cleared") : status === "skipped" ? tr("Marked as skipped. No worries.") : tr("Logged. Nutrition updated."));
      onDone();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  return (
    <Sheet title={tr("Log {slot}", { slot: tr(SLOT_LABEL[meal.slot]) })} onClose={onClose}>
      <div className="stack">
        <p className="muted">{meal.recipe?.title}. {tr("What actually happened? Your totals use what you log, not the plan.")}</p>
        <button className="btn block" disabled={busy} onClick={() => log("eaten", planned)}><Icon name="check" /> {tr("Ate the planned {n}", { n: servingsLabel(planned, tr) })}</button>
        <div className="card flat stack-sm">
          <span className="small">{tr("Ate part of it, or more")}</span>
          <div className="row between">
            <ServingStepper value={portion} onChange={setPortion} min={0.25} max={3} step={0.25} label="serving" />
            <button className="btn secondary" disabled={busy} onClick={() => log(portion >= planned ? "eaten" : "partial", portion)}>{tr("Log")} {portion}</button>
          </div>
        </div>
        <div className="row">
          <button className="btn secondary" disabled={busy} onClick={() => log("skipped")}>{tr("Skipped it")}</button>
          <button className="btn secondary" disabled={busy} onClick={onOther}><Icon name="swap" size={18} /> {tr("Ate something else")}</button>
          {meal.status !== "planned" && <button className="btn ghost" disabled={busy} onClick={() => log("planned")}>{tr("Clear log")}</button>}
        </div>
        {err && <Callout kind="danger">{err}</Callout>}
      </div>
    </Sheet>
  );
}

function OwnMealSheet({ meal, onClose, onDone }: { meal: Meal; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const tr = useT();
  const [label, setLabel] = useState("");
  const [plant, setPlant] = useState(true);
  const [kcal, setKcal] = useState("");
  const [protein, setProtein] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const nutrients: Nutrients = {};
    if (kcal) nutrients.energy = Number(kcal);
    if (protein) nutrients.protein = Number(protein);
    try {
      await api("/logs", { method: "POST", body: { date: meal.date, slot: meal.slot, label, plant, nutrients, portion: 1, mealId: meal.id } });
      toast(tr("Logged as your own entry"));
      onDone();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  return (
    <Sheet title={tr("Log what you ate")} onClose={onClose}>
      <form className="stack" onSubmit={save}>
        <label className="field"><span>{tr("What was it?")}</span><input className="input" required value={label} onChange={(e) => setLabel(e.target.value)} placeholder={tr("e.g. Idli sambar from the canteen")} maxLength={80} /></label>
        <label className="row"><input type="checkbox" checked={plant} onChange={(e) => setPlant(e.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--leaf)" }} /> {tr("It was plant-based")}</label>
        <div className="form-grid">
          <label className="field"><span>{tr("Energy (optional)")}</span><input className="input" inputMode="numeric" type="number" min={0} max={5000} value={kcal} onChange={(e) => setKcal(e.target.value)} placeholder={tr("kcal")} /></label>
          <label className="field"><span>{tr("Protein (optional)")}</span><input className="input" inputMode="decimal" type="number" min={0} max={300} step="0.1" value={protein} onChange={(e) => setProtein(e.target.value)} placeholder={tr("g")} /></label>
        </div>
        <p className="tiny muted">{tr("Saved as a “user entry”. Leave the numbers blank if you’re not sure; we won’t guess them.")}</p>
        {err && <Callout kind="danger">{err}</Callout>}
        <button className="btn" disabled={busy || !label.trim()}>{tr("Save")}</button>
      </form>
    </Sheet>
  );
}

type SwapOpt = { recipeId: string; title: string; art: DishArtT; hue: string; perServing: Nutrients; costPerServing: number; minutes: number; delta: { protein: number; energy: number; cost: number }; similarProtein: boolean };

const REASONS = ["Taste", "Short on time", "Missing ingredients", "Budget", "Eating out"];

function SwapSheet({ meal, onClose, onDone }: { meal: Meal; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const tr = useT();
  const { data, error, loading, reload } = useApi<SwapOpt[]>(`/plan/meals/${meal.id}/swaps`);
  const [reason, setReason] = useState("");
  const [err, setErr] = useState<string | null>(null);
  async function swap(recipeId: string | null) {
    try {
      await api(`/plan/meals/${meal.id}/swap`, { method: "POST", body: { recipeId, reason } });
      toast(recipeId ? tr("Meal swapped. Grocery list updated.") : tr("Slot set to your own meal"));
      onDone();
    } catch (e) { setErr((e as Error).message); }
  }
  const sign = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");
  return (
    <Sheet title={meal.recipe ? tr("Swap this meal") : tr("Plan a plant-based meal")} onClose={onClose}>
      <div className="stack">
        {meal.recipe && <p className="muted small">{tr("Closest in protein and energy to {title} come first, so your goals stay roughly on track.", { title: meal.recipe.title })}</p>}
        <div className="chips wrap" role="group" aria-label={tr("Reason (optional)")}>
          {REASONS.map((r) => <button key={r} className="chip" aria-pressed={reason === r} onClick={() => setReason(reason === r ? "" : r)}>{tr(r)}</button>)}
        </div>
        {loading && !data && <LoadingBlock rows={2} />}
        {error && <ErrorState error={error} onRetry={reload} />}
        {data && data.length === 0 && <p className="muted">{tr("No other recipes fit your allergies and preferences for this slot yet.")}</p>}
        {data?.map((o) => (
          <button key={o.recipeId} className="opt" onClick={() => swap(o.recipeId)}>
            <DishArt id={o.recipeId} art={o.art} hue={o.hue} title={o.title} sizes="56px" />
            <span className="stack-sm" style={{ gap: 2 }}>
              <b>{o.title}</b>
              <span className="tiny muted tnum">{fmtNum(o.perServing.protein, 1)} {tr("g protein")} · {fmtNum(o.perServing.energy)} {tr("kcal")} · {o.minutes} {tr("min")} · {rupees(o.costPerServing)}</span>
              {meal.recipe && (
                <span className="tiny" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                  {o.similarProtein && <span className="badge green">{tr("Similar protein")}</span>}
                  <span className="tnum muted">{sign(o.delta.protein)} {tr("g protein")}, {sign(o.delta.energy)} {tr("kcal")}, {o.delta.cost >= 0 ? "+" : "−"}₹{Math.abs(Math.round(o.delta.cost))}</span>
                </span>
              )}
            </span>
          </button>
        ))}
        {meal.recipe && <button className="btn ghost" onClick={() => swap(null)}>{tr("I’ll have my own meal instead")}</button>}
        {err && <Callout kind="danger">{err}</Callout>}
      </div>
    </Sheet>
  );
}
