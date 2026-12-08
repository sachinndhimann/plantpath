"use client";
import Link from "next/link";
import Icon from "@/components/Icon";
import { Callout, ErrorState, LoadingBlock, ReviewNote } from "@/components/ui";
import { useApi } from "@/lib/api";
import { localISO } from "@/lib/format";
import { useT } from "@/lib/i18n";

type Item = { code: string; label: string; detail: string; status: string; action?: string | null };
type Nutrient = { code: string; label: string; tracked: boolean; why: string; foods: string[]; tip: string };
type Res = {
  loggedDays: number; enoughData: boolean; isMan: boolean; headline: string; checklist: Item[];
  summary: string; nutrients: Nutrient[]; lifestyle: string[]; symptoms: string;
  bloodTests: { name: string; note: string }[]; bloodTestNote: string;
  references: { title: string; url: string }[]; note: string;
};

const STATUS_STYLE: Record<string, string> = {
  "on track": "green", "getting there": "outline", "may need attention": "mustard",
  "no data": "outline", "too early to tell": "outline", "check with a test": "outline",
};
const STATUS_ICON: Record<string, string> = { "on track": "check", "may need attention": "info", "check with a test": "pill" };

export default function MensHealthPage() {
  const tr = useT();
  const { data, error, loading, reload } = useApi<Res>(`/mens-health?end=${localISO()}`);
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <LoadingBlock rows={4} />;
  if (!data) return null;
  const hasData = data.loggedDays > 0;
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{tr("Men's health")}</h1>
          <p className="muted">{tr("Eating plant-based and keeping your hormones healthy: what matters, what doesn't, and how your week looks.")}</p>
        </div>
      </div>

      <div className="grid-2">
        <section className="card tint stack-sm" aria-labelledby="mh-short">
          <h2 id="mh-short" style={{ fontSize: 18 }}>{tr("Does a vegan diet lower testosterone?")}</h2>
          <p style={{ margin: 0 }}><b>{tr("Not if it's well planned.")}</b> {data.summary}</p>
        </section>

        <section className="card stack-sm" aria-labelledby="mh-check">
          <div className="row between" style={{ flexWrap: "nowrap" }}>
            <h2 id="mh-check" style={{ fontSize: 18 }}>{tr("Your 7-day checklist")}</h2>
            <span className="badge outline">{tr("{n} of 7 days logged", { n: data.loggedDays })}</span>
          </div>
          <p className="small muted" style={{ margin: 0 }}>{data.headline}</p>
          <ul className="mh-list">
            {data.checklist.map((i) => (
              <li key={i.code}>
                <span className={`mh-dot ${STATUS_STYLE[i.status] || "outline"}`} aria-hidden="true">
                  <Icon name={STATUS_ICON[i.status] || "dots"} size={14} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <b className="small">{tr(i.label)}</b>
                  {(hasData || i.code === "b12" || i.code === "vitd") && <div className="tiny muted">{i.detail}</div>}
                  {i.action === "b12" && <Link href="/nutrients/b12" className="tiny">{tr("Set up a B12 source")}</Link>}
                </div>
                <span className={`badge ${STATUS_STYLE[i.status] || "outline"}`}>{tr(i.status)}</span>
              </li>
            ))}
          </ul>
          {!hasData && <Link href="/plan" className="btn sm" style={{ justifySelf: "start" }}>{tr("Open my plan")}</Link>}
          <p className="tiny muted" style={{ margin: 0 }}>{data.note}</p>
        </section>
      </div>

      <section className="section" aria-labelledby="mh-nutrients">
        <h2 id="mh-nutrients">{tr("Nutrients to watch")}</h2>
        <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {data.nutrients.map((n) => (
            <article key={n.code} className="card stack-sm">
              <div className="row between" style={{ flexWrap: "nowrap", gap: 8 }}>
                <h3 style={{ fontSize: 17, margin: 0 }}>{n.label}</h3>
                <span className={`badge ${n.tracked ? "green" : "outline"}`}>{tr(n.tracked ? "Tracked from your logs" : "Education only for now")}</span>
              </div>
              <p className="small" style={{ margin: 0 }}>{n.why}</p>
              <div>
                <b className="tiny muted">{tr("Plant sources")}</b>
                <ul className="small" style={{ paddingLeft: 18, margin: "4px 0 0" }}>{n.foods.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>
              <p className="small muted" style={{ margin: 0 }}><Icon name="leaf" size={14} /> {n.tip}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="mh-life">
        <h2 id="mh-life">{tr("Beyond food")}</h2>
        <div className="card">
          <ul className="small" style={{ paddingLeft: 18, margin: 0, display: "grid", gap: 6 }}>{data.lifestyle.map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      </section>

      <section className="section stack" aria-labelledby="mh-tests">
        <h2 id="mh-tests">{tr("When to get a blood test")}</h2>
        <Callout kind="safety" title={tr("Worried about your testosterone?")}>
          {data.symptoms}: {tr("please see a doctor. PlantPath can't tell your testosterone level; only a blood test can. These are the tests worth asking about:")}
        </Callout>
        <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
          {data.bloodTests.map((b) => (
            <div key={b.name} className="card flat stack-sm">
              <b><Icon name="pill" size={16} /> {b.name}</b>
              <p className="small muted" style={{ margin: 0 }}>{b.note}</p>
            </div>
          ))}
        </div>
        <Callout kind="warn">{data.bloodTestNote}</Callout>
      </section>

      <section className="section">
        <h2>{tr("References")}</h2>
        <ul className="small" style={{ paddingLeft: 18 }}>{data.references.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer">{r.title}</a></li>)}</ul>
        <p className="small">{tr("Getting questions about soy or testosterone?")} <Link href="/myths#soy">{tr("See calm answers in Myths & FAQ")}</Link></p>
        <p className="small muted">{tr("General information, not medical advice.")}</p>
        <ReviewNote />
      </section>
    </div>
  );
}
