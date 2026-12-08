"use client";
import Link from "next/link";
import Icon from "@/components/Icon";
import { Callout, ErrorState, LoadingBlock, ReviewNote } from "@/components/ui";
import { useApi } from "@/lib/api";
import type { NutrientInfo } from "@/lib/types";


export default function NutrientsPage() {
  const { data, error, reload } = useApi<NutrientInfo>("/nutrients");
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <LoadingBlock rows={4} />;
  return (
    <div>
      <div className="page-head"><div><h1>Nutrient guide</h1><p className="muted">Nutrients that may need attention when eating plant-based. They&apos;re worth knowing about, not guaranteed gaps.</p></div></div>
      <div className="stack" style={{ marginBottom: 18 }}>
        <Callout kind="safety" title="When to talk to a professional">{data.safetyNote}</Callout>
        <Callout kind="danger" title="Feeling unwell?">
          Symptoms such as unusual tiredness, breathlessness, numbness or tingling, or a sore tongue deserve a proper check-up. Please see a doctor rather than adjusting your diet or supplements on your own. In an emergency, call 112.
        </Callout>
      </div>
      <Link href="/mens-health" className="card warm row" style={{ textDecoration: "none", flexWrap: "nowrap", marginBottom: 18, padding: 14 }}>
        <Icon name="heart" size={22} />
        <span style={{ minWidth: 0, flex: 1 }}><b>Men&apos;s health</b><br /><span className="small muted">Zinc, healthy fats, vitamin D, B12 and protein for healthy testosterone on a plant-based diet.</span></span>
        <Icon name="chev" size={18} />
      </Link>
      <Link href="/myths" className="card row" style={{ textDecoration: "none", flexWrap: "nowrap", marginTop: -8, marginBottom: 18, padding: 14 }}>
        <Icon name="chat" size={22} />
        <span style={{ minWidth: 0, flex: 1 }}><b>Myths &amp; FAQ</b><br /><span className="small muted">Calm answers when people ask about protein, B12, milk, soy and more.</span></span>
        <Icon name="chev" size={18} />
      </Link>
      <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
        {data.education.map((e) => (
          <Link key={e.code} href={`/nutrients/${e.code}`} className="card stack-sm" style={{ textDecoration: "none" }}>
            <div className="row between" style={{ flexWrap: "nowrap" }}>
              <h2 style={{ fontSize: 18 }}>{e.label}</h2>
              <Icon name="chev" size={18} />
            </div>
            <div className="row" style={{ gap: 6 }}>
              {e.priority && <span className="badge mustard">Priority</span>}
              <span className={`badge ${e.tracked ? "green" : "outline"}`}>{e.tracked ? "Tracked from your logs" : "Education only for now"}</span>
            </div>
            <p className="small muted">{e.why}</p>
          </Link>
        ))}
      </div>
      <section className="section">
        <h2>References</h2>
        <ul className="small" style={{ paddingLeft: 18 }}>{data.references.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer">{r.title}</a></li>)}</ul>
        <ReviewNote />
      </section>
    </div>
  );
}
