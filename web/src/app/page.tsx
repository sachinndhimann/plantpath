"use client";
import Link from "next/link";
import { useMe } from "@/components/AppShell";
import DishArt from "@/components/DishArt";
import Icon from "@/components/Icon";
import { MealRow } from "@/components/MealCard";
import { Empty, ErrorState, LoadingBlock, NutrientBar, ReviewNote } from "@/components/ui";
import { useApi } from "@/lib/api";
import { dayLabel, fmtNum, localISO, parseLocal } from "@/lib/format";
import type { Meal, Nutrients, Targets } from "@/lib/types";

type Today = {
  date: string; meals: Meal[]; consumed: Nutrients; planned: Nutrients; targets: Targets; nextMealId: number | null;
  recap: { logged: number; planned: number; text: string }; suggestion: { nutrient: string | null; text: string };
  b12SourceSet: boolean; logs: { id: number; label: string; slot: string; source: string }[];
};
type Week = {
  loggedDays: number; days: number; consistency: { logged: number; planned: number };
  plantMeals: number; plannedPlantMeals: number; b12SourceSet: boolean;
};

const KEY_NUTRIENTS = [["iron", "Iron"], ["calcium", "Calcium"], ["b12", "Vitamin B12"]] as const;
const PACE: Record<string, string> = {
  explore: "Exploring plant meals", replace: "Replacing some meals", gradual: "Gradual transition",
  full: "Fully plant-based", maintain: "Keeping my pattern",
};

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Ring({ pct }: { pct: number }) {
  const r = 54, c = 2 * Math.PI * r;
  const shown = Math.max(0, Math.min(1, pct));
  return (
    <div className="ring">
      <svg width="128" height="128" viewBox="0 0 128 128" aria-hidden>
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6aa56f" /><stop offset="1" stopColor="#3e5c46" />
          </linearGradient>
        </defs>
        <circle className="track" cx="64" cy="64" r={r} fill="none" strokeWidth="12" />
        <circle className="val" cx="64" cy="64" r={r} fill="none" strokeWidth="12" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - shown)} />
      </svg>
      <div className="lab"><b className="tnum">{Math.round(pct * 100)}%</b><span>of energy<br />estimate</span></div>
    </div>
  );
}

export default function Home() {
  const { me } = useMe();
  const today = localISO();
  const { data, error, loading, reload } = useApi<Today>(`/today?date=${today}`);
  const { data: week, reload: reloadWeek } = useApi<Week>(`/progress?end=${today}&days=7`);

  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <LoadingBlock rows={4} />;
  if (!data) return null;

  const refresh = () => { void reload(); void reloadWeek(); };
  const c = data.consumed, p = data.planned, t = data.targets;
  const evening = new Date().getHours() >= 19;
  const allLogged = data.meals.length > 0 && data.recap.logged === data.meals.length;
  const showRecap = allLogged || (evening && data.recap.logged > 0);
  const name = me?.profile?.name || me?.account?.name?.split(" ")[0];
  const planDay = me?.planStart ? Math.floor((parseLocal(today).getTime() - parseLocal(me.planStart).getTime()) / 86400000) + 1 : null;
  const promo = data.meals.find((m) => m.recipe)?.recipe;
  const energyPct = t.energy.value ? (c.energy ?? 0) / t.energy.value : 0;

  const weekRows = week ? [
    { icon: "plan", label: "Days with something logged", v: week.loggedDays, of: week.days },
    { icon: "check", label: "Planned meals logged", v: week.consistency.logged, of: week.consistency.planned },
    { icon: "sprout", label: "Plant-based meals logged", v: week.plantMeals, of: week.plannedPlantMeals },
  ] : [];

  return (
    <div className="fade-in">
      <div className="dash-head">
        <div>
          <p className="muted small">{dayLabel(today, { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1>{greeting()}{name ? `, ${name}` : ""}</h1>
          {planDay && planDay >= 1 && planDay <= 7 && <p className="sub">Day {planDay} of your 7-day plant-based plan</p>}
        </div>
        <Link href="/plan" className="pill"><Icon name="leaf" size={16} /> {PACE[me?.profile?.pace ?? ""] ?? "My plan"} <Icon name="chev" size={14} /></Link>
      </div>

      <div className="dash">
        <section className="card ringcard" aria-labelledby="ring-h">
          <h2 id="ring-h" className="sr-only">Today at a glance</h2>
          <Ring pct={energyPct} />
          <div className="stack-sm" style={{ gap: 12 }}>
            <div className="stat"><span className="ic m"><Icon name="flame" size={18} /></span><span className="tnum"><b>{fmtNum(c.energy ?? 0)}</b> <span className="muted small">/ {fmtNum(t.energy.value)} kcal</span></span></div>
            <div className="stat"><span className="ic"><Icon name="leaf" size={18} /></span><span className="tnum"><b>{fmtNum(c.protein ?? 0, 1)}</b> <span className="muted small">/ {fmtNum(t.protein.value)} g protein</span></span></div>
            <div className="stat"><span className="ic"><Icon name="sprout" size={18} /></span><span className="tnum"><b>{fmtNum(c.fibre ?? 0, 1)}</b> <span className="muted small">/ {fmtNum(t.fibre.value)} g fibre</span></span></div>
            <p className="tiny muted">From what you logged today. Targets are estimates.</p>
          </div>
        </section>

        <section className="card stack-sm" aria-labelledby="focus-h" style={{ gap: 12 }}>
          <div className="card-head" style={{ marginBottom: 0 }}><h2 id="focus-h">Nutrition focus today</h2><Link href="/nutrients">Guide <Icon name="chev" size={14} /></Link></div>
          <div className="focus-chips">
            {KEY_NUTRIENTS.map(([code, label]) => {
              const pct = t[code].value ? (c[code] ?? 0) / t[code].value : 0;
              return (
                <Link key={code} href={`/nutrients/${code}`} className={`nchip ${pct >= 0.9 ? "ok" : "mid"}`} title={t[code].source}>
                  <span className="dotc" /> {label} <span className="tnum">{Math.min(999, Math.round(pct * 100))}%</span>
                </Link>
              );
            })}
          </div>
          <p className="small">{data.suggestion.text}</p>
          {!data.b12SourceSet && (
            <Link href="/nutrients/b12" className="btn sm mustard" style={{ justifySelf: "start" }}><Icon name="pill" size={16} /> Set up a B12 source</Link>
          )}
          <p className="tiny muted">Share of today&apos;s estimate logged so far. Worth noticing over a week, not a single day.</p>
        </section>

        <Link href="/cook" className="card row between" style={{ alignItems: "center", gap: 12, flexWrap: "nowrap" }} aria-label="What should I eat or cook right now?">
          <span className="row" style={{ gap: 12, flexWrap: "nowrap" }}>
            <Icon name="pot" size={28} stroke="var(--leaf-dark)" />
            <span><b>What should I eat now?</b><br /><span className="small muted">Pick what&apos;s in your kitchen and see what you can make.</span></span>
          </span>
          <Icon name="chev" size={16} />
        </Link>

        <Link href="/recipes" className="promo" aria-label="Explore plant-based recipes">
          <DishArt art={promo?.art ?? "bowl"} hue={promo?.hue ?? "#d99b28"} title="Plant-based recipes" />
          <div className="in">
            <span className="badge mustard">Indian home cooking</span>
            <h3>Explore new plant-based recipes</h3>
            <span className="go">Browse recipes <Icon name="arrow" size={16} /></span>
          </div>
        </Link>

        <section className="card span-2" aria-labelledby="today-meals">
          <div className="card-head">
            <div><h2 id="today-meals">Today&apos;s meals <span className="muted tnum" style={{ fontWeight: 500 }}>({data.recap.logged}/{data.meals.length})</span></h2></div>
            <Link href="/plan">View plan <Icon name="chev" size={14} /></Link>
          </div>
          {data.meals.length === 0 ? (
            <Empty icon="plan" title="Nothing planned for today" action={<Link className="btn" href="/plan">Open my plan</Link>}>
              Your plan may have ended. Generate a fresh week from My Plan.
            </Empty>
          ) : (
            <div className="mlist">
              {data.meals.map((m) => <MealRow key={m.id} meal={m} isNext={m.id === data.nextMealId} onChanged={refresh} />)}
            </div>
          )}
          {showRecap && (
            <div className="card warm stack-sm" style={{ marginTop: 14, boxShadow: "none" }} aria-live="polite">
              <h3>Today, in short</h3>
              <p className="small">{data.recap.text} {allLogged ? "That’s a complete picture of your day." : "Thanks for keeping track."}</p>
            </div>
          )}
        </section>

        <section className="card" aria-labelledby="week-h">
          <div className="card-head"><div><h2 id="week-h">Your week</h2><p className="tiny muted">Last 7 days</p></div><Link href="/progress">Weekly recap <Icon name="chev" size={14} /></Link></div>
          {!week ? <LoadingBlock rows={2} /> : (
            <div>
              {weekRows.map((r) => (
                <div className="prow" key={r.label}>
                  <span className="ic"><Icon name={r.icon} size={18} /></span>
                  <div>
                    <span className="small">{r.label}</span>
                    <div className="ptrack"><i style={{ width: `${r.of ? Math.min(100, (r.v / r.of) * 100) : 0}%` }} /></div>
                  </div>
                  <span className="small tnum muted"><b style={{ color: "var(--charcoal)" }}>{r.v}</b>/{r.of}</span>
                </div>
              ))}
              <div className="prow">
                <span className="ic"><Icon name="pill" size={18} /></span>
                <span className="small">B12 source</span>
                <span className={`badge ${week.b12SourceSet ? "green" : "mustard"}`}>{week.b12SourceSet ? "Set up" : "Not set"}</span>
              </div>
            </div>
          )}
        </section>

        <section className="card stack span-2" aria-labelledby="nutrition-head">
          <div className="card-head" style={{ marginBottom: 0 }}><h2 id="nutrition-head">Nutrition today</h2><span className="badge outline">Logged vs your estimate</span></div>
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="stack" style={{ gap: 14 }}>
              <NutrientBar label="Energy" value={c.energy ?? 0} planned={p.energy} target={t.energy.value} unit="kcal" source={t.energy.source} tone="mustard" />
              <NutrientBar label="Protein" value={c.protein ?? 0} planned={p.protein} target={t.protein.value} unit="g" source={t.protein.source} />
            </div>
            <div className="stack" style={{ gap: 14 }}>
              {KEY_NUTRIENTS.map(([code, label]) => (
                <NutrientBar key={code} label={label} value={c[code] ?? 0} planned={p[code]} target={t[code].value} unit={t[code].unit} source={t[code].source} />
              ))}
            </div>
          </div>
          <p className="tiny muted">Solid bar = what you logged. Striped = what&apos;s planned. Targets are configurable estimates, not prescriptions. <Link href="/progress">See all nutrients</Link></p>
        </section>

        <section className="stack" aria-label="Shortcuts">
          <div className="journey" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
            <Link href="/grocery"><span className="ic"><Icon name="cart" size={20} /></span><b className="small">Grocery list</b></Link>
            <Link href="/products"><span className="ic"><Icon name="products" size={20} /></span><b className="small">Food &amp; products</b></Link>
            <Link href="/nutrients"><span className="ic"><Icon name="shield" size={20} /></span><b className="small">Nutrient guide</b></Link>
            <Link href="/recipes/new"><span className="ic"><Icon name="plus" size={20} /></span><b className="small">Add a recipe</b></Link>
          </div>
          <ReviewNote />
        </section>
      </div>
    </div>
  );
}
