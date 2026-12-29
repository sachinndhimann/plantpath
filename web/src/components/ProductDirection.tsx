"use client";
import { useState } from "react";
import { DirBadge } from "./DirectionCard";
import LogChoiceSheet from "./LogChoiceSheet";
import { useApi } from "@/lib/api";
import type { Direction } from "@/lib/direction";
import { localISO } from "@/lib/format";
import type { Nutrients, Product } from "@/lib/types";

// Capsules and starter cultures aren't something you eat as a meal choice.
const NOT_A_CHOICE = ["Supplements", "Kits & cultures"];

/** What choosing this product means for the person, against their own usual rather than a pass or fail. */
export default function ProductDirection({ p }: { p: Product }) {
  const { data, reload } = useApi<Direction>(`/direction?end=${localISO()}`);
  const [open, setOpen] = useState(false);
  if (NOT_A_CHOICE.includes(p.category) || !data) return null;
  const dir = p.veganLabelChecked ? data.ifPlant : null;
  const text = !p.veganLabelChecked ? "We haven't confirmed this is vegan, so we can't say which way it moves you. Check the pack, then log it as you find it."
    : dir === "forward" ? "More plant-based than your usual choice. A step forward from where you are."
    : dir ? "In line with your usual. It keeps your direction going."
    : "Set a starting point on Progress, or log a few meals, and we'll show which way this moves you.";
  const nutrients: Nutrients = {};
  if (p.servingSize) for (const k of ["energy", "protein"] as const) if (p.per100[k] != null) nutrients[k] = Math.round(p.per100[k]! * p.servingSize) / 100;
  return (
    <section className="card stack-sm" aria-labelledby="pdir">
      <div className="row between"><h2 id="pdir">For you</h2>{dir && <DirBadge dir={dir} />}</div>
      <p className="small">{text}</p>
      <button className="btn sm secondary" style={{ alignSelf: "flex-start" }} onClick={() => setOpen(true)}>I had this</button>
      {open && <LogChoiceSheet preset={{ label: `${p.brand} ${p.name}`.slice(0, 80), level: p.veganLabelChecked ? "all" : undefined, nutrients }}
        onClose={() => setOpen(false)} onDone={() => { setOpen(false); void reload(); }} />}
    </section>
  );
}
