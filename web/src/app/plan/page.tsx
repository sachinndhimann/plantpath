"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Icon from "@/components/Icon";
import { MealCard } from "@/components/MealCard";
import { Callout, Empty, ErrorState, LoadingBlock, ServingStepper, Sheet, useToast } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { LOCALE, useLang, useT } from "@/lib/i18n";
import { dayLabel, fmtNum, localISO, rupees } from "@/lib/format";
import type { Meal, Nutrients } from "@/lib/types";

type Plan = {
  start: string | null; acceptedAt: string | null; meals: Meal[]; days: { date: string; planned: Nutrients; cost: number; powderProtein?: number }[];
  weekCost: number; weeklyBudget: number; household: number; slots: string[];
};
type T = Record<string, { value: number }>;

export default function PlanPage() {
  return <Suspense fallback={<LoadingBlock />}><PlanInner /></Suspense>;
}

function PlanInner() {
  const isNew = useSearchParams().get("new") === "1";
  const toast = useToast();
  const tr = useT();
  const [lang] = useLang();
  const loc = LOCALE[lang];
  const { data, error, loading, reload } = useApi<Plan>("/plan");
  const { data: targets } = useApi<T>("/me/targets");
  const today = localISO();
  const [sel, setSel] = useState(today);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <LoadingBlock rows={4} />;
  if (!data) return null;

  async function regenerate() {
    setBusy(true);
    try {
      await api("/plan/generate", { method: "POST", body: { start: today, keepLogged: true } });
      toast(tr("New week planned. Logged meals were kept."));
      setConfirm(false);
      setSel(today);
      await reload();
    } catch (e) { toast((e as Error).message); } finally { setBusy(false); }
  }
  async function accept() {
    await api("/plan/accept", { method: "POST" });
    toast("Plan accepted. Your grocery list is ready.");
    reload();
  }
  async function setServings(m: Meal, n: number) {
    await api(`/plan/meals/${m.id}`, { method: "PATCH", body: { servings: n } });
    reload();
  }

  if (!data.start || data.meals.length === 0) {
    return (
      <Empty icon="plan" title={tr("No plan yet")} action={<button className="btn" onClick={regenerate} disabled={busy}>{tr("Plan my week")}</button>}>
        {tr("We’ll build seven days around your pace, goals, allergies and budget.")}
      </Empty>
    );
  }

  const days = data.days.map((d) => d.date);
  const selDay = days.includes(sel) ? sel : days[0];
  const overBudget = data.weeklyBudget > 0 && data.weekCost > data.weeklyBudget;
  const powder = Math.round(data.days[0]?.powderProtein ?? 0);
  const avg = (code: string) => data.days.reduce((s, d) => s + ((d.planned as Record<string, number>)[code] ?? 0), 0) / data.days.length;
  const plantCount = data.meals.filter((m) => m.recipeId).length;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{tr("Your week")}</h1>
          <p className="muted">{dayLabel(days[0], { day: "numeric", month: "short" }, loc)} {tr("to")} {dayLabel(days[days.length - 1], { day: "numeric", month: "short" }, loc)} · {tr("cooking for {n}", { n: String(data.household) })}</p>
          {data.meals.some((m) => (m.planPortion ?? 1) > 1) && <p className="small muted">{tr("Your portions are sized so each day’s plan reaches your protein and energy estimates.")}{data.household > 1 ? ` ${tr("Cook amounts add one serving for everyone else.")}` : ""}</p>}
        </div>
        <div className="row">
          <Link href="/grocery" className="btn secondary sm"><Icon name="cart" size={18} /> {tr("Grocery list")}</Link>
          <button className="btn secondary sm" onClick={() => setConfirm(true)}><Icon name="refresh" size={18} /> {tr("New plan")}</button>
          {!data.acceptedAt && <button className="btn sm mustard" onClick={accept}><Icon name="check" size={18} /> {tr("Accept plan")}</button>}
        </div>
      </div>

      {isNew && !data.acceptedAt && (
        <div className="section" style={{ marginTop: 0, marginBottom: 18 }}>
          <Callout kind="safety" title={tr("Your starter plan is ready")}>
            {tr("Have a look, swap anything you don’t fancy, then accept it to lock in your grocery list. Nutrition and cost are estimates from our ingredient database.")}
          </Callout>
        </div>
      )}

      <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", marginBottom: 18 }}>
        <div className="card flat"><span className="small muted">{tr("Estimated cost")}</span><b className="num" style={{ display: "block", fontSize: 22 }}>{rupees(data.weekCost)}</b>
          <span className={`tiny ${overBudget ? "" : "muted"}`}>{data.weeklyBudget ? (overBudget ? tr("Above your {n} budget", { n: rupees(data.weeklyBudget) }) : tr("Within your {n} budget", { n: rupees(data.weeklyBudget) })) : tr("No budget set")}</span></div>
        <div className="card flat"><span className="small muted">{tr("Avg energy / day")}</span><b className="num" style={{ display: "block", fontSize: 22 }}>{fmtNum(avg("energy"))} {tr("kcal")}</b>
          <span className="tiny muted">{`${plantCount < data.meals.length ? tr("Planned recipes only") : tr("From planned meals")}${targets ? ` · ${tr("estimate")} ${targets.energy.value}` : ""}`}</span></div>
        <div className="card flat"><span className="small muted">{tr("Avg protein / day")}</span><b className="num" style={{ display: "block", fontSize: 22 }}>{fmtNum(avg("protein"))} g</b>
          <span className="tiny muted">{`${plantCount < data.meals.length ? tr("Planned recipes only") : tr("From planned meals")}${targets ? ` · ${tr("estimate")} ${targets.protein.value} g` : ""}${powder ? ` · ${tr("plus {n} g from your protein powder", { n: powder })}` : ""}`}</span></div>
        <div className="card flat"><span className="small muted">{tr("Plant-based meals")}</span><b className="num" style={{ display: "block", fontSize: 22 }}>{tr("{a} of {b}", { a: String(plantCount), b: String(data.meals.length) })}</b>
          <span className="tiny muted">{tr("At your chosen pace")}</span></div>
      </div>
      {overBudget && <div style={{ marginBottom: 16 }}><Callout kind="warn">{tr("This week is a little over budget. Swapping in dal, chana or poha meals usually brings the cost down.")}</Callout></div>}

      <div className="chips daychips" role="tablist" aria-label={tr("Choose a day")} style={{ marginBottom: 12 }}>
        {days.map((d) => (
          <button key={d} role="tab" aria-selected={d === selDay} className="chip" aria-pressed={d === selDay} onClick={() => setSel(d)}>
            {d === today ? tr("Today") : dayLabel(d, { weekday: "short", day: "numeric" }, loc)}
          </button>
        ))}
      </div>

      <div className="week">
        {data.days.map((d) => {
          const meals = data.meals.filter((m) => m.date === d.date);
          return (
            <section key={d.date} className={`daycol ${d.date === selDay ? "sel" : ""} ${d.date === today ? "today" : ""}`} aria-label={dayLabel(d.date, { weekday: "long", day: "numeric", month: "long" }, loc)}>
              <div className="dayhead"><h3>{d.date === today ? tr("Today") : dayLabel(d.date, { weekday: "long", day: "numeric", month: "short" }, loc)}</h3><span className="muted num small">{fmtNum(d.planned.energy)} {tr("kcal")} · {fmtNum(d.planned.protein)} {tr("g protein")} · {rupees(d.cost)}</span></div>
              <div className="daymeals">
              {meals.map((m) => (
                <MealCard key={m.id} meal={m} compact onChanged={reload} future={m.date > today}>
                  {m.recipe && m.status === "planned" && (
                    <ServingStepper value={m.servings} onChange={(n) => setServings(m, n)} min={1} max={12} label="servings" />
                  )}
                </MealCard>
              ))}
              </div>
            </section>
          );
        })}
      </div>

      {confirm && (
        <Sheet title={tr("Plan a new week?")} onClose={() => setConfirm(false)}>
          <div className="stack">
            <p>{tr("We’ll plan seven days from today. Meals you’ve already logged stay as they are; other swaps will be replaced.")}</p>
            <div className="row"><button className="btn" onClick={regenerate} disabled={busy}>{busy ? tr("Planning…") : tr("Plan a new week")}</button><button className="btn secondary" onClick={() => setConfirm(false)}>{tr("Keep this plan")}</button></div>
          </div>
        </Sheet>
      )}
    </div>
  );
}
