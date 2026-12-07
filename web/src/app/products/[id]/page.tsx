"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import DishArt from "@/components/DishArt";
import Icon from "@/components/Icon";
import { ProductImage } from "@/components/ProductCard";
import ReportSheet from "@/components/ReportSheet";
import { BackLink, Callout, ErrorState, LoadingBlock, useToast } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { dayLabel, fmtNum, rupees } from "@/lib/format";
import type { Product } from "@/lib/types";

const ROWS = [["energy", "Energy", "kcal"], ["protein", "Protein", "g"], ["carbs", "Carbohydrate", "g"], ["fat", "Fat", "g"], ["fibre", "Fibre", "g"],
  ["calcium", "Calcium", "mg"], ["iron", "Iron", "mg"], ["b12", "Vitamin B12", "µg"], ["vitd", "Vitamin D", "µg"]] as const;

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const { data: p, error, loading, reload, setData } = useApi<Product>(`/products/${id}`);
  const [report, setReport] = useState(false);
  if (error && !p) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !p) return <LoadingBlock rows={3} />;
  if (!p) return null;

  async function save() {
    const r = await api<{ saved: boolean }>(`/products/${id}/save`, { method: "PUT", body: { saved: !p!.saved } });
    setData({ ...p!, saved: r.saved });
    toast(r.saved ? "Saved" : "Removed");
  }
  const per = p.per100 as Record<string, number>;
  const hasPanel = Object.keys(per).length > 0;
  const unit = p.packUnit === "ml" ? "ml" : "g";

  return (
    <div>
      <BackLink href="/products">Food &amp; Products</BackLink>
      <div className="grid-2">
        <div className="stack">
          <ProductImage p={p} big />
          <div className="stack-sm">
            <div className="row" style={{ gap: 6 }}><span className="small muted">{p.brand}</span>{p.sponsored && <span className="badge mustard">Sponsored placement</span>}</div>
            <h1>{p.name}</h1>
            <div className="row" style={{ gap: 6 }}>
              <span className="badge outline">{p.category}</span>
              {p.veganLabelChecked ? <span className="badge green"><Icon name="check" size={13} /> Vegan label checked</span> : <span className="badge mustard"><Icon name="alert" size={13} /> Vegan status unverified</span>}
              <span className="badge outline">Label verified {dayLabel(p.verifiedAt, { day: "numeric", month: "short", year: "numeric" })}</span>
            </div>
          </div>
          {p.allergyConflicts && p.allergyConflicts.length > 0 && (
            <Callout kind="danger" title={`May contain ${p.allergyConflicts.join(", ")}`}>Based on the ingredient and allergen statement. Always check the pack you buy.</Callout>
          )}
          {!p.veganLabelChecked && <Callout kind="warn">We haven&apos;t confirmed this SKU is vegan. Capsule shells, excipients and processing aids can be animal-derived; check the current label.</Callout>}
          {p.supplementNote && <Callout kind="safety">{p.supplementNote}</Callout>}
          <section className="card stack-sm">
            <h2>Ingredients</h2>
            <p>{p.ingredients}</p>
            <p className="small"><b>Allergen statement:</b> {p.allergens}</p>
          </section>
          {p.recipes && p.recipes.length > 0 && (
            <section className="stack-sm">
              <h2>Recipes using this</h2>
              <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
                {p.recipes.map((r) => <Link key={r.id} href={`/recipes/${r.id}`} className="rcard"><DishArt art={r.art} hue={r.hue} title={r.title} /><div className="body"><h3 style={{ fontSize: 14 }}>{r.title}</h3></div></Link>)}
              </div>
            </section>
          )}
        </div>
        <aside className="stack">
          <section className="card stack-sm">
            <div className="kv">
              <div><span className="tiny muted">Price</span><b className="num">{rupees(p.price)}</b><span className="tiny muted">{p.packSize} {p.packUnit} · {p.retailer}</span></div>
              {p.proteinPer100Rs != null && <div><span className="tiny muted">Protein per ₹100</span><b className="num">{p.proteinPer100Rs} g</b></div>}
            </div>
            {p.priceHistory.length > 1 && <p className="tiny muted">Price history: {p.priceHistory.map((h) => `${rupees(h.price)} (${dayLabel(h.date, { month: "short", year: "2-digit" })})`).join(" → ")}</p>}
            <div className="row"><button className="btn sm secondary" onClick={save}><Icon name="heart" size={16} stroke={p.saved ? "var(--danger)" : "currentColor"} /> {p.saved ? "Saved" : "Save"}</button>
              <button className="btn sm ghost" onClick={() => setReport(true)}><Icon name="alert" size={16} /> Report label issue</button></div>
          </section>
          {hasPanel ? (
            <section className="card stack-sm">
              <h2>Nutrition panel</h2>
              <table className="ntable">
                <thead><tr><th scope="col">Per</th><th scope="col">100 {unit}</th><th scope="col">Serving ({p.servingSize} {unit})</th></tr></thead>
                <tbody>{ROWS.filter(([c]) => per[c] != null).map(([c, l, u]) => (
                  <tr key={c}><td>{l}</td><td className="num">{fmtNum(per[c], 2)} {u}</td><td className="num">{fmtNum(per[c] * p.servingSize / 100, 2)} {u}</td></tr>
                ))}</tbody>
              </table>
              <p className="tiny muted">Source: package label (sample). Verified {p.verifiedAt}.</p>
            </section>
          ) : <Callout kind="info">Strength per unit is printed on the label. PlantPath shows supplements for comparison only and does not suggest doses.</Callout>}
          <section className="card flat stack-sm">
            <h3>User notes</h3>
            <p className="tiny muted">Opinions from users, kept separate from verified label data.</p>
            {p.notes.length === 0 ? <p className="small muted">No notes yet.</p> : p.notes.map((n, i) => <p key={i} className="small">&ldquo;{n.text}&rdquo; <span className="muted">· {n.author}</span></p>)}
          </section>
        </aside>
      </div>
      {report && <ReportSheet kind="product" targetId={p.id} onClose={() => setReport(false)} />}
    </div>
  );
}
