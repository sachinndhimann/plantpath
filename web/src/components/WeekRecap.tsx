"use client";
import Link from "next/link";
import Icon from "./Icon";
import { LoadingBlock } from "./ui";
import { useApi } from "@/lib/api";
import { localISO } from "@/lib/format";
import { useT } from "@/lib/i18n";

type Recap = {
  headline: string; wins: string[]; watch: { code: string; label: string; pct: number }[];
  suggestion: { nutrient: string | null; text: string }; loggedDays: number; enoughData: boolean; note: string;
};

/** The last seven days in plain words. Supportive, not scored. */
export default function WeekRecap() {
  const tr = useT();
  const { data } = useApi<Recap>(`/recap/week?end=${localISO()}`);
  if (!data) return <section className="card"><LoadingBlock rows={2} /></section>;
  return (
    <section className="card stack-sm" aria-labelledby="recap-h">
      <div><span className="badge mustard">{tr("Your week in words")}</span><h2 id="recap-h" style={{ marginTop: 8 }}>{data.headline}</h2></div>
      {data.wins.length > 0 && (
        <ul className="stack-sm" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {data.wins.map((w) => <li key={w} className="row" style={{ gap: 8, flexWrap: "nowrap", alignItems: "flex-start" }}><Icon name="check" size={16} stroke="var(--leaf)" /><span className="small">{w}</span></li>)}
        </ul>
      )}
      {data.watch.length > 0 && (
        <p className="small"><b>{tr("May need attention:")}</b>{" "}
          {data.watch.map((w, i) => <span key={w.code}>{i > 0 && ", "}<Link href={`/nutrients/${w.code}`}>{w.label}</Link> (about {w.pct}% of your estimate)</span>)}.
        </p>
      )}
      <div className="card warm" style={{ boxShadow: "none" }}>
        <p className="small" style={{ margin: 0 }}><b>{tr("One thing to try:")}</b> {data.suggestion.text}{data.suggestion.nutrient && data.suggestion.nutrient !== "b12" ? <> <Link href={`/nutrients/${data.suggestion.nutrient}`}>Read more</Link></> : null}</p>
      </div>
      <p className="tiny muted">{data.note}</p>
    </section>
  );
}
