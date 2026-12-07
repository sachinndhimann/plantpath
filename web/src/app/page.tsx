"use client";
import Link from "next/link";
import { useMe } from "@/components/AppShell";
import Icon from "@/components/Icon";
import { MealCard } from "@/components/MealCard";
import { Callout, Empty, ErrorState, LoadingBlock, NutrientBar, ReviewNote } from "@/components/ui";
import { useApi } from "@/lib/api";
import { dayLabel, localISO } from "@/lib/format";
import type { Meal, Nutrients, Targets } from "@/lib/types";

type Today = {
  date: string; meals: Meal[]; consumed: Nutrients; planned: Nutrients; targets: Targets; nextMealId: number | null;
  recap: { logged: number; planned: number; text: string }; suggestion: { nutrient: string | null; text: string };
  b12SourceSet: boolean; logs: { id: number; label: string; slot: string; source: string }[];
};

const KEY_NUTRIENTS = [["iron", "Iron"], ["calcium", "Calcium"], ["b12", "Vitamin B12"]] as const;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Home() {
  const { me } = useMe();
  const today = localISO();
  const { data, error, loading, reload } = useApi<Today>(`/today?date=${today}`);

  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <LoadingBlock rows={4} />;
  if (!data) return null;

  const c = data.consumed, p = data.planned, t = data.targets;
  const evening = new Date().getHours() >= 19;
  const allLogged = data.meals.length > 0 && data.recap.logged === data.meals.length;
  const showRecap = allLogged || (evening && data.recap.logged > 0);

  return (
    <div>
      <div className="page-head">
        <div>
          <p className="muted small">{dayLabel(today, { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1>{greeting()}{me?.profile?.name ? `, ${me.profile.name}` : ""}</h1>
        </div>
        <Link href="/plan" className="btn secondary sm"><Icon name="plan" size={18} /> This week</Link>
      </div>

      <div className="grid-2">
        <section className="stack" aria-labelledby="today-meals">
          <div className="row between"><h2 id="today-meals">Today&apos;s meals</h2><span className="small muted">{data.recap.text}</span></div>
          {data.meals.length === 0 ? (
            <Empty icon="plan" title="Nothing planned for today" action={<Link className="btn" href="/plan">Open my plan</Link>}>
              Your plan may have ended. Generate a fresh week from My Plan.
            </Empty>
          ) : data.meals.map((m) => <MealCard key={m.id} meal={m} isNext={m.id === data.nextMealId} onChanged={reload} />)}

          {showRecap && (
            <div className="card warm stack-sm" aria-live="polite">
              <h3>Today, in short</h3>
              <p>{data.recap.text} {allLogged ? "That’s a complete picture of your day." : "Thanks for keeping track."}</p>
              <p className="small"><b>One idea for tomorrow:</b> {data.suggestion.text}</p>
            </div>
          )}
        </section>

        <aside className="stack" aria-labelledby="nutrition-head">
          <div className="card stack">
            <div className="row between"><h2 id="nutrition-head">Nutrition today</h2><span className="badge outline">Logged vs your estimate</span></div>
            <NutrientBar label="Energy" value={c.energy ?? 0} planned={p.energy} target={t.energy.value} unit="kcal" source={t.energy.source} tone="mustard" />
            <NutrientBar label="Protein" value={c.protein ?? 0} planned={p.protein} target={t.protein.value} unit="g" source={t.protein.source} />
            {KEY_NUTRIENTS.map(([code, label]) => (
              <NutrientBar key={code} label={label} value={c[code] ?? 0} planned={p[code]} target={t[code].value} unit={t[code].unit} source={t[code].source} />
            ))}
            <p className="tiny muted">Solid bar = what you logged. Striped = what&apos;s planned. Targets are configurable estimates, not prescriptions. <Link href="/progress">See all nutrients</Link></p>
          </div>

          {!data.b12SourceSet && (
            <Callout kind="warn" title="Set up your B12 source">
              Vitamin B12 isn&apos;t reliably found in unfortified plant foods. Log fortified foods or a supplement you already take. <Link href="/nutrients/b12">Set it up</Link>
            </Callout>
          )}

          {!showRecap && (
            <div className="card tint stack-sm">
              <h3 className="row" style={{ gap: 8 }}><Icon name="leaf" size={18} stroke="var(--leaf)" /> A practical tip</h3>
              <p className="small">{data.suggestion.text}</p>
            </div>
          )}

          <div className="card flat stack-sm">
            <h3>Quick links</h3>
            <div className="row">
              <Link href="/grocery" className="btn sm secondary"><Icon name="cart" size={18} /> Grocery list</Link>
              <Link href="/recipes" className="btn sm secondary"><Icon name="recipes" size={18} /> Find a recipe</Link>
            </div>
          </div>
          <ReviewNote />
        </aside>
      </div>
    </div>
  );
}
