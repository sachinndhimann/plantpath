"use client";
import Link from "next/link";
import { useState } from "react";
import { useMe } from "@/components/AppShell";
import DirectionCard from "@/components/DirectionCard";
import WeekRecap from "@/components/WeekRecap";
import Icon from "@/components/Icon";
import { Callout, ErrorState, LoadingBlock, ReviewNote, useToast } from "@/components/ui";
import { api, isProRequired, useApi } from "@/lib/api";
import type { Direction } from "@/lib/direction";
import { dayLabel, localISO } from "@/lib/format";

type Progress = {
  series: { date: string; energy: number; protein: number; logged: boolean }[];
  targets: { energy: { value: number }; protein: { value: number } };
  coverage: { code: string; label: string; avg: number; target: number; unit: string; status: string; targetSource: string }[];
  loggedDays: number; days: number; consistency: { logged: number; planned: number };
  plantMeals: number; plannedPlantMeals: number; b12SourceSet: boolean; weights: { id: number; date: string; kg: number }[];
};

const STATUS_STYLE: Record<string, string> = { "on track": "green", "getting there": "outline", "may need attention": "mustard", "no data": "outline", "too early to tell": "outline" };

function Bars({ series, k, target, unit }: { series: Progress["series"]; k: "energy" | "protein"; target: number; unit: string }) {
  const max = Math.max(target * 1.25, ...series.map((s) => s[k]));
  const dense = series.length > 14;
  return (
    <div className={`bars${dense ? " dense" : ""}`} style={{ gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))` }} role="img" aria-label={`${k} logged per day for the last ${series.length} days against an estimate of ${target} ${unit}`}>
      <div className="target" style={{ bottom: `calc(22px + (100% - 22px) * ${target / max})` }}><span>{target} {unit}</span></div>
      {series.map((s, i) => (
        <div key={s.date} className="col">
          <div className="area">{s.logged ? <div className="b" style={{ height: `${(s[k] / max) * 100}%`, background: k === "energy" ? "var(--mustard)" : "var(--leaf)" }} title={`${s[k]} ${unit}`} /> : <div className="b empty" title="Not logged" />}</div>
          <span className="tiny muted">{dense ? (i % 7 === 0 ? dayLabel(s.date, { day: "numeric" }) : "") : dayLabel(s.date, { weekday: "narrow" })}</span>
        </div>
      ))}
    </div>
  );
}

export default function ProgressPage() {
  const { me, reload: reloadMe } = useMe();
  const toast = useToast();
  const [days, setDays] = useState(7);
  const pro = me?.plan === "pro";
  const { data, error, loading, reload } = useApi<Progress>(`/progress?end=${localISO()}&days=${pro ? days : 7}`);
  const { data: dir, reload: reloadDir } = useApi<Direction>(`/direction?end=${localISO()}`);
  const [kg, setKg] = useState("");
  const [rev, setRev] = useState(0); // refreshes the recap after a choice is logged or removed
  if (error && !data && !isProRequired(error)) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <LoadingBlock rows={4} />;
  if (!data) return null;

  const weightOn = !!me?.settings.weightTracking;
  async function addWeight(e: React.FormEvent) {
    e.preventDefault();
    try { await api("/weights", { method: "POST", body: { date: localISO(), kg: Number(kg) } }); setKg(""); reload(); } catch (e) { toast((e as Error).message); }
  }

  return (
    <div>
      {dir && <div style={{ marginBottom: 18 }}><DirectionCard data={dir} detail onChanged={() => { void reloadDir(); void reload(); setRev((n) => n + 1); }} /></div>}
      <div style={{ marginBottom: 18 }}><WeekRecap key={rev} /></div>
      <div className="page-head">
        <div><h1>Progress</h1><p className="muted">The last {data.days} days, from what you logged. Planned meals don&apos;t count until you log them.</p></div>
        <div className="seg" role="group" aria-label="Time range">
          {[7, 30, 90].map((d) => (
            <button key={d} aria-pressed={d === (pro ? days : 7)} onClick={() => setDays(d)}>
              {d} days{d > 7 && !pro ? <Icon name="sprout" size={14} /> : null}
            </button>
          ))}
        </div>
      </div>
      {!pro && days > 7 && (
        <div style={{ marginBottom: 16 }}>
          <Callout kind="info" title={`${days}-day trends are part of PlantPath Pro`}>
            Free shows your last 7 days, including every nutrient note. <Link href="/pricing" className="link">See what Pro includes</Link>.
          </Callout>
        </div>
      )}

      <div className="cards odd-wide" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", marginBottom: 18 }}>
        <div className="card flat"><span className="small muted">Consistency</span><b style={{ display: "block", fontSize: 22 }} className="num">{data.consistency.logged} of {data.consistency.planned}</b><span className="tiny muted">planned meals logged</span></div>
        <div className="card flat"><span className="small muted">Days with a log</span><b style={{ display: "block", fontSize: 22 }} className="num">{data.loggedDays} of {data.days}</b><span className="tiny muted">any amount counts</span></div>
        <div className="card flat"><span className="small muted">Plant-based meals eaten</span><b style={{ display: "block", fontSize: 22 }} className="num">{data.plantMeals}</b><span className="tiny muted">at your own pace</span></div>
      </div>

      {data.loggedDays === 0 && <div style={{ marginBottom: 16 }}><Callout kind="info" title="Nothing logged yet">Log a meal from Home and your trends will start to appear here.</Callout></div>}

      <div className="grid-2">
        <div className="stack">
          <section className="card stack-sm"><h2>Protein</h2><Bars series={data.series} k="protein" target={data.targets.protein.value} unit="g" /></section>
          <section className="card stack-sm"><h2>Energy</h2><Bars series={data.series} k="energy" target={data.targets.energy.value} unit="kcal" /></section>
          <p className="tiny muted">Dashed line = your estimate. Dashed boxes = days without a log. These are trends, not grades.</p>
        </div>
        <div className="stack">
          <section className="card stack">
            <div className="row between"><h2>Nutrient coverage</h2><span className="badge outline">{data.days}-day average of logged days</span></div>
            <table className="ntable">
              <thead><tr><th scope="col">Nutrient</th><th scope="col">Status</th><th scope="col">Avg / reference</th></tr></thead>
              <tbody>{data.coverage.map((c) => (
                <tr key={c.code}>
                  <td><Link href={`/nutrients/${c.code}`}>{c.label}</Link></td>
                  <td><span className={`badge ${STATUS_STYLE[c.status]}`}>{c.status === "may need attention" && <Icon name="info" size={12} />}{c.status}</span></td>
                  <td className="num" title={c.targetSource}>{c.avg ?? 0} / {c.target} {c.unit}</td>
                </tr>
              ))}</tbody>
            </table>
            {data.loggedDays < 3 && data.loggedDays > 0 && <p className="small muted">Log on at least 3 days and we&apos;ll start showing how each nutrient is trending.</p>}
            <p className="tiny muted">&quot;May need attention&quot; means estimated intake is below the selected reference value. It is not a diagnosis. Supplements you log are tracked separately and not added to food totals.</p>
            {!data.b12SourceSet && <Callout kind="warn">B12 source not set up yet. <Link href="/nutrients/b12">Set it up</Link></Callout>}
          </section>

          <section className="card stack-sm">
            <div className="row between"><h2>Weight trend</h2><span className="badge outline">Optional</span></div>
            {!weightOn ? (
              <>
                <p className="small muted">Off by default. Turn it on only if it&apos;s helpful for your goals.</p>
                <button className="btn sm secondary" onClick={async () => { await api("/me/settings", { method: "PUT", body: { weightTracking: true } }); reloadMe(); }}>Turn on weight tracking</button>
              </>
            ) : (
              <>
                {data.weights.length === 0 ? <p className="small muted">No entries yet.</p> : (
                  <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{data.weights.slice(-6).map((w) => <li key={w.id} className="num">{dayLabel(w.date)}: {w.kg} kg</li>)}</ul>
                )}
                <form className="row" onSubmit={addWeight} style={{ flexWrap: "nowrap" }}>
                  <input className="input" type="number" step="0.1" min={30} max={250} inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value)} placeholder="kg today" aria-label="Weight in kg" />
                  <button className="btn" disabled={!kg}>Add</button>
                </form>
              </>
            )}
          </section>
          <ReviewNote />
        </div>
      </div>
    </div>
  );
}
