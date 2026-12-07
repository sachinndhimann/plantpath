"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ProductImage, packLabel } from "@/components/ProductCard";
import { BackLink, ErrorState, LoadingBlock } from "@/components/ui";
import { useApi } from "@/lib/api";
import { fmtNum, rupees } from "@/lib/format";
import type { Product } from "@/lib/types";

const KEY_OF: Record<string, string> = { "Protein / 100": "protein", "Carbs / 100": "carbs", "Fat / 100": "fat", "Fibre / 100": "fibre", "Energy / 100": "energy", "Calcium / 100": "calcium", "B12 / 100": "b12" };

export default function ComparePage() {
  return <Suspense fallback={<LoadingBlock />}><Compare /></Suspense>;
}

function Compare() {
  const ids = (useSearchParams().get("ids") ?? "").split(",").filter(Boolean).slice(0, 3);
  const { data, error, reload } = useApi<{ products: Product[] }>("/products");
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <LoadingBlock rows={2} />;
  const ps = ids.map((id) => data.products.find((p) => p.id === id)).filter(Boolean) as Product[];
  const best = (f: (p: Product) => number | null | undefined, high = true) => {
    const vals = ps.map(f).filter((v): v is number => v != null);
    return vals.length ? (high ? Math.max(...vals) : Math.min(...vals)) : null;
  };
  const rows: [string, (p: Product) => React.ReactNode, ((p: Product) => number | null | undefined)?, boolean?][] = [
    ["Price", (p) => `${rupees(p.price)} / ${packLabel(p)}`],
    ["Protein / 100", (p) => (p.per100.protein != null ? `${p.per100.protein} g` : "Not on listing"), (p) => p.per100.protein],
    ["Protein per ₹100", (p) => (p.proteinPer100Rs != null ? `${p.proteinPer100Rs} g` : "–"), (p) => p.proteinPer100Rs],
    ["Energy / 100", (p) => (p.per100.energy != null ? `${fmtNum(p.per100.energy)} kcal` : "–")],
    ["Carbs / 100", (p) => (p.per100.carbs != null ? `${fmtNum(p.per100.carbs)} g` : "–")],
    ["Fat / 100", (p) => (p.per100.fat != null ? `${fmtNum(p.per100.fat)} g` : "–")],
    ["Fibre / 100", (p) => (p.per100.fibre != null ? `${fmtNum(p.per100.fibre)} g` : "–")],
    ["Calcium / 100", (p) => (p.per100.calcium != null ? `${fmtNum(p.per100.calcium)} mg` : "–"), (p) => p.per100.calcium],
    ["B12 / 100", (p) => (p.per100.b12 != null ? `${p.per100.b12} µg` : "–")],
    ["Vegan status", (p) => (p.veganLabelChecked ? "Listed as vegan" : "Unverified")],
    ["Allergens", (p) => p.allergens],
    ["Storage", (p) => p.storage],
    ["Buy", (p) => <a href={p.url} target="_blank" rel="noopener noreferrer">{p.retailer}</a>],
  ];
  return (
    <div>
      <BackLink href="/products">Food &amp; Products</BackLink>
      <h1 style={{ marginBottom: 16 }}>Compare products</h1>
      {ps.length < 2 ? <p className="muted">Pick at least two products to compare. <Link href="/products">Back to products</Link></p> : (
        <div className="card scroll-x">
          <table className="compare">
            <thead><tr><th scope="col"><span className="sr-only">Attribute</span></th>{ps.map((p) => (
              <th key={p.id} scope="col" style={{ minWidth: 170 }}><ProductImage p={p} /><Link href={`/products/${p.id}`}>{p.name}</Link><div className="tiny muted">{p.brand}</div></th>
            ))}</tr></thead>
            <tbody>{rows.map(([label, render, score, high = true]) => {
              const b = score ? best(score, high) : null;
              return (
                <tr key={label}><th scope="row">{label}</th>{ps.map((p) => {
                  const isBest = b != null && score && score(p) === b && ps.length > 1;
                  return <td key={p.id} className="num" style={{ whiteSpace: "normal" }}>{render(p)}{p.per100Source && Object.values(p.per100Source).includes("pack-label-image") && label.endsWith("/ 100") && p.per100Source[KEY_OF[label]] === "pack-label-image" && " *"}{isBest && <span className="badge green" style={{ marginLeft: 6 }}>Best</span>}</td>;
                })}</tr>
              );
            })}</tbody>
          </table>
          <p className="tiny muted" style={{ marginTop: 10 }}>&quot;Best&quot; marks the highest value (lowest for price) among these products only, using values the sellers list. Values marked * were read from a pack photo by software and can be wrong; check the pack. Prices checked {ps[0]?.checkedAt}.</p>
        </div>
      )}
    </div>
  );
}
