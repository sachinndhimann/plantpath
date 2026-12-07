import Link from "next/link";
import Icon from "./Icon";
import { rupees } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductImage({ p, big }: { p: Product; big?: boolean }) {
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

export default function ProductCard({ p, compared, onCompare }: { p: Product; compared: boolean; onCompare: () => void }) {
  return (
    <article className="pcard">
      <Link href={`/products/${p.id}`} style={{ textDecoration: "none" }} aria-label={`${p.brand} ${p.name}`}>
        <ProductImage p={p} />
      </Link>
      <div className="row between" style={{ flexWrap: "nowrap" }}>
        <span className="tiny muted">{p.brand}</span>
        {p.sponsored && <span className="badge mustard">Sponsored</span>}
      </div>
      <Link href={`/products/${p.id}`} style={{ textDecoration: "none" }}><h3>{p.name}</h3></Link>
      <div className="row" style={{ gap: 6 }}>
        <span className="badge outline">{p.category}</span>
        {p.veganLabelChecked ? <span className="badge green"><Icon name="check" size={13} /> Vegan label checked</span> : <span className="badge mustard"><Icon name="alert" size={13} /> Vegan status unverified</span>}
      </div>
      <div className="kv">
        <div><span className="tiny muted">Price</span><b className="num">{rupees(p.price)}</b><span className="tiny muted">{p.packSize} {p.packUnit}</span></div>
        {p.proteinPerServing != null ? (
          <div><span className="tiny muted">Protein</span><b className="num">{p.proteinPerServing} g</b><span className="tiny muted">per serving · {p.proteinPer100Rs} g/₹100</span></div>
        ) : (
          <div><span className="tiny muted">Per {p.packUnit === "tablets" ? "tablet" : "serving"}</span><b className="num">{rupees(p.price / (p.packUnit === "tablets" ? p.packSize : p.packSize / p.servingSize))}</b></div>
        )}
      </div>
      <button className="btn sm secondary" aria-pressed={compared} onClick={onCompare}>{compared ? <><Icon name="check" size={16} /> In comparison</> : <><Icon name="plus" size={16} /> Compare</>}</button>
    </article>
  );
}
