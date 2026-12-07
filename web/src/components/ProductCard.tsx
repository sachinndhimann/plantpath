"use client";
import Link from "next/link";
import { useState } from "react";
import Icon from "./Icon";
import { rupees } from "@/lib/format";
import type { Product } from "@/lib/types";

/** Seller's product photo, falling back to a drawn pack if the image can't load. */
export function ProductImage({ p, big }: { p: Product; big?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (p.imageUrl && !failed) {
    return (
      <div className={`pimg photo ${big ? "big" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.imageUrl} alt={`${p.brand} ${p.name}`} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      </div>
    );
  }
  return (
    <div className="pimg" style={{ background: p.hue }} role="img" aria-label={`${p.name} pack (illustration)`}>
      <svg viewBox="0 0 80 60" width={big ? 200 : 110} aria-hidden>
        <rect x="22" y="6" width="36" height="48" rx="6" fill="#fffdf8" stroke="#25292322" />
        <rect x="22" y="18" width="36" height="14" fill="#52765B" opacity=".85" />
        <rect x="27" y="38" width="26" height="3" rx="1.5" fill="#25292333" />
        <rect x="27" y="44" width="18" height="3" rx="1.5" fill="#25292322" />
        <circle cx="40" cy="25" r="4" fill="#D99B28" />
      </svg>
    </div>
  );
}

const FIT_STYLE: Record<string, string> = { ships: "green", local: "green", check: "outline", elsewhere: "mustard" };

/** Where this listing delivers, and (once a city is chosen) whether it reaches that city. */
export function DeliveryBadge({ p }: { p: Product }) {
  const d = p.delivery;
  const tone = d.fit ? FIT_STYLE[d.fit] : "outline";
  const icon = d.fit === "elsewhere" ? "alert" : d.fit === "check" || !d.fit ? "pin" : "check";
  return <span className={`badge ${tone}`}><Icon name={icon} size={13} /> {d.label}</span>;
}

export const packLabel = (p: Product) => (p.packSize ? `${p.packSize} ${p.packUnit}` : "Pack size on listing");

export function Price({ p }: { p: Product }) {
  return (
    <span className="price">
      <b className="num">{rupees(p.price)}</b>
      {p.mrp && p.mrp > p.price && <s className="tiny muted num" aria-label={`list price ${rupees(p.mrp)}`}>{rupees(p.mrp)}</s>}
    </span>
  );
}

export default function ProductCard({ p, compared = false, onCompare }: { p: Product; compared?: boolean; onCompare?: () => void }) {
  return (
    <article className="pcard">
      <Link href={`/products/${p.id}`} style={{ textDecoration: "none" }} aria-label={`${p.brand} ${p.name}`}>
        <ProductImage p={p} />
      </Link>
      <div className="row between" style={{ flexWrap: "nowrap" }}>
        <span className="tiny muted">{p.brand}</span>
        <span className="badge outline">{p.category}</span>
      </div>
      <Link href={`/products/${p.id}`} style={{ textDecoration: "none", display: "block", padding: "4px 0" }}><h3>{p.name}</h3></Link>
      <div className="row" style={{ gap: 6 }}>
        {p.veganLabelChecked ? <span className="badge green"><Icon name="check" size={13} /> Listed as vegan</span> : <span className="badge mustard"><Icon name="alert" size={13} /> Vegan status unverified</span>}
        {p.storage && <span className="badge">{p.storage}</span>}
      </div>
      <div className="stack-sm" style={{ gap: 4 }}>
        <div className="row" style={{ gap: 6 }}><DeliveryBadge p={p} /></div>
        {p.delivery.fit === "elsewhere" && <span className="tiny muted">The seller delivers in {p.delivery.cities.join(", ")}.</span>}
      </div>
      <div className="kv">
        <div><span className="tiny muted">Price</span><Price p={p} /><span className="tiny muted">{packLabel(p)}</span></div>
        {p.per100.protein != null ? (
          <div><span className="tiny muted">Protein</span><b className="num">{p.per100.protein} g</b><span className="tiny muted">per 100 {p.packUnit === "ml" ? "ml" : "g"}{p.proteinPer100Rs != null ? ` · ${p.proteinPer100Rs} g/₹100` : ""}</span></div>
        ) : (
          <div><span className="tiny muted">Protein</span><b className="small">Not on listing</b><span className="tiny muted">Check the pack</span></div>
        )}
      </div>
      <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
        <a className="btn sm buy" href={p.url} target="_blank" rel={p.affiliate ? "noopener noreferrer sponsored" : "noopener noreferrer"} style={{ flex: "1 1 150px", minWidth: 0 }}>
          Buy on {p.retailer.replace(" website", "")} <Icon name="arrow" size={15} />
        </a>
        {onCompare && (
          <button className="btn sm secondary" aria-pressed={compared} onClick={onCompare} aria-label={compared ? `Remove ${p.name} from comparison` : `Compare ${p.name}`}>
            {compared ? <Icon name="check" size={16} /> : <Icon name="plus" size={16} />} Compare
          </button>
        )}
      </div>
      {p.affiliate && <span className="tiny muted">Affiliate link: PlantPath may earn a commission.</span>}
    </article>
  );
}
