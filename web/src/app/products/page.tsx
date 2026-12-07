"use client";
import Link from "next/link";
import { useDeferredValue, useEffect, useState } from "react";
import CityPicker, { useCity } from "@/components/CityPicker";
import EatingOut from "@/components/EatingOut";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import { Callout, Empty, ErrorState, LoadingBlock } from "@/components/ui";
import { useApi } from "@/lib/api";
import { dayLabel } from "@/lib/format";
import { shortCity, storesUrl } from "@/lib/city";
import type { Product } from "@/lib/types";

type Res = { products: Product[]; categories: string[]; checkedAt: string; affiliateLinks: boolean; city: string | null; diy: Record<string, { id: string; title: string }[]> };
const SORTS = [["featured", "Featured"], ["protein-value", "Protein per ₹"], ["protein", "Protein per serving"], ["price", "Lowest price"]] as const;
const CMP_KEY = "plantpath.compare";

export default function Products() {
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q);
  const [sort, setSort] = useState("featured");
  const [cmp, setCmp] = useState<string[]>([]);
  const { city } = useCity();
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const { data, error, loading, reload } = useApi<Res>(`/products?${new URLSearchParams({ category: cat, q: dq, sort, city, available: onlyAvailable && city ? "true" : "false" })}`);
  const confirmed = (data?.products ?? []).filter((p) => p.delivery.fit === "ships" || p.delivery.fit === "local").length;
  const guides = cat ? data?.diy[cat] ?? [] : [];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { setCmp(JSON.parse(localStorage.getItem(CMP_KEY) ?? "[]")); } catch {}
  }, []);
  const toggle = (id: string) => {
    const next = cmp.includes(id) ? cmp.filter((x) => x !== id) : [...cmp, id].slice(-3);
    setCmp(next);
    try { localStorage.setItem(CMP_KEY, JSON.stringify(next)); } catch {}
  };

  return (
    <div>
      <div className="page-head">
        <div><h1>Food &amp; Products</h1><p className="muted">Vegan milk, curd, cheese, tofu, tempeh, seitan and mock meat you can buy in India, with links to the seller.</p></div>
        <div className="seg" role="group" aria-label="Buy or make">
          <button aria-pressed="true">Buy ready-made</button>
          <Link href="/make" className="segl">Make it yourself</Link>
        </div>
      </div>
      <div style={{ marginBottom: 16 }}>
        <Callout kind="info" title={`Real products, prices checked ${data ? dayLabel(data.checkedAt, { day: "numeric", month: "short", year: "numeric" }) : ""}`}>
          Prices and stock change, so the button takes you to the seller. Nutrition is shown only where the seller lists it; always read the pack, especially for allergens. {data?.affiliateLinks ? "Some buy links are affiliate links, so PlantPath may earn a commission at no extra cost to you. That never changes what we show or how products are sorted." : "Nothing here is sponsored."} Store availability varies by city.
        </Callout>
      </div>
      <div className="stack" style={{ gap: 12, marginBottom: 18 }}>
        <label className="search"><span className="sr-only">Search products</span><Icon name="search" size={20} stroke="var(--ink-2)" />
          <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tofu, oat milk, tempeh, seitan…" />
        </label>
        <div className="chips" role="group" aria-label="Category">
          <button className="chip" aria-pressed={cat === ""} onClick={() => setCat("")}>All</button>
          {(data?.categories ?? []).map((c) => <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <div className="row" style={{ gap: 8 }}>
          <CityPicker />
          <a className="chip" href="#eatout-h"><Icon name="arrow" size={14} /> Eat out nearby</a>
          {city && <button className="chip" aria-pressed={onlyAvailable} onClick={() => setOnlyAvailable(!onlyAvailable)}><Icon name="check" size={16} /> Hide not delivered here</button>}
          {city && <a className="chip" href={storesUrl(city)} target="_blank" rel="noopener noreferrer">Stores near {shortCity(city)} <Icon name="arrow" size={14} /></a>}
        </div>
        <label className="row small" style={{ gap: 8 }}>Sort by
          <select className="input" style={{ width: "auto", minHeight: 40 }} value={sort} onChange={(e) => setSort(e.target.value)}>{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
      </div>

      {data && city && cat && confirmed === 0 && data.products.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <Callout kind="info" title={`We can't confirm any ${cat.toLowerCase()} that delivers to ${shortCity(city)}`}>
            Seller pages don&apos;t list delivery to {shortCity(city)} for these, so check your pincode on the seller&apos;s page.{" "}
            {guides.length > 0 && <>You can also make it at home: {guides.map((g, i) => <span key={g.id}>{i > 0 && ", "}<Link href={`/make/${g.id}`}>{g.title}</Link></span>)}. </>}
            <Link href="/make">See all make-it-yourself guides</Link>.
          </Callout>
        </div>
      )}
      {error && !data && <ErrorState error={error} onRetry={reload} />}
      {loading && !data && <LoadingBlock rows={2} />}
      {data && data.products.length === 0 && <Empty icon="search" title="No products match">Try another category or search word.</Empty>}
      {data && data.products.length > 0 && (
        <div className="cards" style={{ paddingBottom: cmp.length ? 80 : 0 }}>
          {data.products.map((p) => <ProductCard key={p.id} p={p} compared={cmp.includes(p.id)} onCompare={() => toggle(p.id)} />)}
        </div>
      )}
      {cmp.length > 0 && (
        <div className="tray" role="region" aria-label="Comparison">
          <span className="small">{cmp.length} of 3 selected</span>
          <div className="row" style={{ gap: 6 }}>
            <button className="btn sm ghost" style={{ color: "var(--cream)" }} onClick={() => { setCmp([]); try { localStorage.removeItem(CMP_KEY); } catch {} }}>Clear</button>
            <Link className="btn sm mustard" href={`/products/compare?ids=${cmp.join(",")}`} aria-disabled={cmp.length < 2} onClick={(e) => cmp.length < 2 && e.preventDefault()}>{cmp.length < 2 ? "Pick one more" : "Compare"}</Link>
          </div>
        </div>
      )}
      <div style={{ marginTop: 24 }}><EatingOut /></div>
    </div>
  );
}
