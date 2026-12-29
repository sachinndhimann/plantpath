"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import DishArt from "@/components/DishArt";
import Icon from "@/components/Icon";
import CityPicker, { useCity } from "@/components/CityPicker";
import { DeliveryBadge, Price, ProductImage, packLabel } from "@/components/ProductCard";
import ProductDirection from "@/components/ProductDirection";
import ReportSheet from "@/components/ReportSheet";
import { BackLink, Callout, ErrorState, LoadingBlock, useToast } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { dayLabel, fmtNum, rupees } from "@/lib/format";
import { storesUrl } from "@/lib/city";
import type { Product } from "@/lib/types";

const ROWS = [["energy", "Energy", "kcal"], ["protein", "Protein", "g"], ["carbs", "Carbohydrate", "g"], ["fat", "Fat", "g"], ["fibre", "Fibre", "g"],
  ["calcium", "Calcium", "mg"], ["iron", "Iron", "mg"], ["b12", "Vitamin B12", "µg"], ["vitd", "Vitamin D", "µg"]] as const;

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const { data: p, error, loading, reload, setData } = useApi<Product>(`/products/${id}`);
  const [report, setReport] = useState(false);
  const { city } = useCity();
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
              {p.veganLabelChecked ? <span className="badge green"><Icon name="check" size={13} /> Listed as vegan by the seller</span> : <span className="badge mustard"><Icon name="alert" size={13} /> Vegan status unverified</span>}
              {p.storage && <span className="badge">{p.storage}</span>}
              <span className="badge outline">Listing checked {dayLabel(p.checkedAt, { day: "numeric", month: "short", year: "numeric" })}</span>
            </div>
          </div>
          {p.allergyConflicts && p.allergyConflicts.length > 0 && (
            <Callout kind="danger" title={`May contain ${p.allergyConflicts.join(", ")}`}>Based on the ingredient and allergen statement. Always check the pack you buy.</Callout>
          )}
          {!p.veganLabelChecked && <Callout kind="warn">We haven&apos;t confirmed this SKU is vegan. Capsule shells, excipients and processing aids can be animal-derived; check the current label.</Callout>}
          {p.supplementNote && <Callout kind="safety">{p.supplementNote}</Callout>}
          {p.claims.length > 0 && (
            <section className="card stack-sm">
              <h2>What the seller says</h2>
              <ul className="claims">{p.claims.map((c) => <li key={c}>{c}</li>)}</ul>
              <p className="tiny muted">The seller&apos;s own claims, not checked by PlantPath.</p>
            </section>
          )}
          <section className="card stack-sm">
            <h2>Ingredients</h2>
            <p>{p.ingredients ?? "Not on the listing. Read the pack."}</p>
            <p className="small"><b>Allergen statement:</b> {p.allergens}</p>
          </section>
          {p.recipes && p.recipes.length > 0 && (
            <section className="stack-sm">
              <h2>Recipes using this</h2>
              <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
                {p.recipes.map((r) => <Link key={r.id} href={`/recipes/${r.id}`} className="rcard"><DishArt id={r.id} art={r.art} hue={r.hue} title={r.title} /><div className="body"><h3 style={{ fontSize: 14 }}>{r.title}</h3></div></Link>)}
              </div>
            </section>
          )}
        </div>
        <aside className="stack">
          <section className="card stack-sm">
            <div className="kv">
              <div><span className="tiny muted">Price</span><Price p={p} /><span className="tiny muted">{packLabel(p)} · {p.retailer}</span></div>
              {p.proteinPer100Rs != null && <div><span className="tiny muted">Protein per ₹100</span><b className="num">{p.proteinPer100Rs} g</b></div>}
            </div>
            <a className="btn block buy" href={p.url} target="_blank" rel={p.affiliate ? "noopener noreferrer sponsored" : "noopener noreferrer"}>Buy on {p.retailer.replace(" website", "")} <Icon name="arrow" size={16} /></a>
            <p className="tiny muted">Price as shown on the listing on {dayLabel(p.checkedAt, { day: "numeric", month: "short" })}. It may have changed.{p.affiliate && " This is an affiliate link: PlantPath may earn a commission at no extra cost to you. It doesn't affect what we show or how products are sorted."}</p>
            <div className="row"><button className="btn sm secondary" onClick={save}><Icon name="heart" size={16} stroke={p.saved ? "var(--danger)" : "currentColor"} /> {p.saved ? "Saved" : "Save"}</button>
              <button className="btn sm ghost" onClick={() => setReport(true)}><Icon name="alert" size={16} /> Report label issue</button></div>
          </section>
          <ProductDirection p={p} />
          <section className="card stack-sm" aria-labelledby="deliv">
            <div className="row between"><h2 id="deliv">Delivery</h2><CityPicker /></div>
            <p><DeliveryBadge p={p} /></p>
            {p.delivery.note && <p className="small">{p.delivery.note}</p>}
            {p.delivery.fit === "elsewhere" && (
              <p className="small">Try a shop near you instead:{" "}
                <a href={storesUrl(city || "me")} target="_blank" rel="noopener noreferrer">vegan stores on Google Maps <Icon name="arrow" size={14} /></a>
                {p.guides && p.guides.length > 0 && <>, or <Link href={`/make/${p.guides[0].id}`}>make it yourself</Link>.</>}
              </p>
            )}
            {p.delivery.source && <p className="tiny muted">Delivery areas as stated on <a href={p.delivery.source} target="_blank" rel="noopener noreferrer">the seller&apos;s page</a>, read {dayLabel(p.checkedAt, { day: "numeric", month: "short" })}. They can change.</p>}
            {!p.delivery.source && <p className="tiny muted">We don&apos;t state delivery areas for marketplace or store listings. Enter your pincode on the seller&apos;s page to confirm.</p>}
          </section>
          <section className="card stack-sm">
            <h2>Where to buy</h2>
            <ul className="where">{p.where.map((w) => (
              <li key={w.name}>{w.url ? <a href={w.url} target="_blank" rel={w.affiliate ? "noopener noreferrer sponsored" : "noopener noreferrer"}>{w.name} <Icon name="arrow" size={14} /></a> : <span>{w.name}</span>}{w.affiliate && <span className="tiny muted"> (affiliate link)</span>}</li>
            ))}</ul>
            <p className="tiny muted">Places where we saw this product listed. Shelves in local stores vary by city.</p>
          </section>
          {hasPanel ? (
            <section className="card stack-sm">
              <h2>Nutrition panel</h2>
              <table className="ntable">
                <thead><tr><th scope="col">Per</th><th scope="col">100 {unit}</th>{p.servingSize && <th scope="col">Serving ({p.servingSize} {unit})</th>}</tr></thead>
                <tbody>{ROWS.filter(([c]) => per[c] != null).map(([c, l, u]) => (
                  <tr key={c}><td>{l}</td><td className="num">{fmtNum(per[c], 2)} {u}</td>{p.servingSize && <td className="num">{fmtNum(per[c] * p.servingSize / 100, 2)} {u}</td>}</tr>
                ))}</tbody>
              </table>
              <p className="tiny muted">Source: the seller&apos;s listing, read {p.checkedAt}. Only values printed by the seller are shown; we never estimate.</p>
              {p.per100Source && Object.values(p.per100Source).includes("pack-label-image") && (
                <Callout kind="info" title="Some values were read from the pack photo">
                  {ROWS.filter(([c]) => p.per100Source?.[c] === "pack-label-image").map(([, l]) => l).join(", ")} {Object.values(p.per100Source).filter((v) => v === "pack-label-image").length > 1 ? "were" : "was"} read from the label image by software on {p.labelReadAt}. It can misread, so check the pack you buy.
                </Callout>
              )}
              {p.per100Source && !Object.values(p.per100Source).includes("pack-label-image") && (
                <p className="tiny muted">Values not in the first listing were read from the seller&apos;s page text on {p.labelReadAt}.</p>
              )}
            </section>
          ) : (
            <Callout kind="info" title="No nutrition panel on the listing">
              {p.category === "Supplements" ? "Strength per unit is printed on the label. PlantPath shows supplements for comparison only and does not suggest doses." : "The seller doesn't list nutrition values online, so we don't estimate them. Check the panel on the pack."}
            </Callout>
          )}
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
