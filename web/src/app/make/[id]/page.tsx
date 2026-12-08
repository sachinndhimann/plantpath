"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import CityPicker from "@/components/CityPicker";
import DishArt from "@/components/DishArt";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import { BackLink, Callout, ErrorState, LoadingBlock, ReviewNote } from "@/components/ui";
import { useApi } from "@/lib/api";
import type { Staple } from "@/lib/types";

const ALLERGEN: Record<string, string> = { soy: "Soy", peanut: "Peanuts", gluten: "Wheat / gluten", "tree-nut": "Tree nuts" };

export default function GuidePage() {
  const { id } = useParams<{ id: string }>();
  const { data: g, error, loading, reload } = useApi<Staple>(`/staples/${id}`);
  if (error && !g) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !g) return <LoadingBlock rows={3} />;
  if (!g) return null;
  return (
    <div style={{ maxWidth: 900 }}>
      <BackLink href="/make">Make it yourself</BackLink>
      <div className="stack" style={{ gap: 18 }}>
        <div className="stack-sm">
          <h1>{g.title}</h1>
          <p className="muted" style={{ margin: 0 }}>{g.tagline}</p>
          <div className="row" style={{ gap: 6 }}>
            <span className="badge">{g.yields}</span>
            <span className="badge outline">{g.activeMin} min hands-on</span>
            <span className="badge outline">{g.waitNote}</span>
            <span className="badge outline">{g.difficulty}</span>
            {g.allergens.map((a) => <span key={a} className="badge mustard"><Icon name="alert" size={13} /> {ALLERGEN[a] ?? a}</span>)}
          </div>
        </div>

        <Callout kind="safety" title="Before you start">
          <ul className="claims" style={{ margin: "6px 0 0" }}>{g.safety.map((x) => <li key={x}>{x}</li>)}</ul>
        </Callout>

        <div className="stack" style={{ gap: 18 }}>
          <section className="card stack-sm" aria-labelledby="ing">
            <h2 id="ing">What you need</h2>
            <ul className="gings">
              {g.ingredients.map((i) => (
                <li key={i.name}><span><b>{i.name}</b> <span className="muted">· {i.amount}</span></span>{i.note && <span className="tiny muted">{i.note}</span>}</li>
              ))}
            </ul>
            <p className="small"><b>Equipment:</b> {g.equipment.join(", ")}.</p>
          </section>
          <section className="card stack-sm" aria-labelledby="stp">
            <h2 id="stp">Method</h2>
            <ol className="gsteps">{g.steps.map((s) => <li key={s}><span>{s}</span></li>)}</ol>
          </section>
        </div>

        <section className="card stack-sm" aria-labelledby="keep">
          <h2 id="keep">Storing it</h2>
          <p style={{ margin: 0 }}>{g.storage}</p>
          {g.tips.length > 0 && <ul className="claims">{g.tips.map((t) => <li key={t}>{t}</li>)}</ul>}
        </section>

        {g.troubleshooting.length > 0 && (
          <section className="card stack-sm" aria-labelledby="trb">
            <h2 id="trb">If something goes wrong</h2>
            <ul className="trbl">{g.troubleshooting.map((t) => <li key={t.problem}><b>{t.problem}.</b> {t.fix}</li>)}</ul>
          </section>
        )}

        {g.buy.length > 0 && (
          <section className="stack-sm" aria-labelledby="buy">
            <div className="row between"><h2 id="buy">Or buy it</h2><CityPicker /></div>
            {g.buy.map((b) => (
              <div key={b.label} className="stack-sm">
                <h3 style={{ fontSize: 15 }}>{b.label}</h3>
                <div className="cards">{b.products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
              </div>
            ))}
          </section>
        )}

        {g.recipes.length > 0 && (
          <section className="stack-sm">
            <h2>Recipes that use it</h2>
            <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
              {g.recipes.map((r) => <Link key={r.id} href={`/recipes/${r.id}`} className="rcard"><DishArt id={r.id} art={r.art} hue={r.hue} title={r.title} /><div className="body"><h3 style={{ fontSize: 14 }}>{r.title}</h3></div></Link>)}
            </div>
          </section>
        )}

        {g.relatedGuides.length > 0 && (
          <p className="small">Related: {g.relatedGuides.map((r, i) => <span key={r.id}>{i > 0 && ", "}<Link href={`/make/${r.id}`}>{r.title}</Link></span>)}.</p>
        )}

        <section className="card flat stack-sm">
          <h3>Where this method comes from</h3>
          <p className="small muted" style={{ margin: 0 }}>Written by PlantPath from standard home methods. Quantities are starting points; beans, water and weather vary. No nutrition numbers are shown for homemade versions because they vary too much to estimate honestly.</p>
          {g.sources.length > 0 && <ul className="where">{g.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title} <Icon name="arrow" size={14} /></a></li>)}</ul>}
        </section>
        <ReviewNote />
      </div>
    </div>
  );
}
