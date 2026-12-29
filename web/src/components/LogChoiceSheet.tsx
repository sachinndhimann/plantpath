"use client";
import { useState } from "react";
import { Callout, Sheet, useToast } from "./ui";
import { api } from "@/lib/api";
import { LEVELS, LOGGED, type Dir, type PlantLevel } from "@/lib/direction";
import { SLOT_LABEL, localISO } from "@/lib/format";
import { useT } from "@/lib/i18n";
import type { Meal, Nutrients, Slot } from "@/lib/types";

function slotNow(): Slot {
  const h = new Date().getHours();
  return h < 11 ? "breakfast" : h < 16 ? "lunch" : h < 19 ? "snack" : "dinner";
}

export function LevelPicker({ value, onChange, start = false }: { value: PlantLevel | null; onChange: (l: PlantLevel) => void; start?: boolean }) {
  const tr = useT();
  return (
    <fieldset className="choice levels">
      <legend>{tr(start ? "Before you began, your meals in a typical week were" : "How plant-based was it?")}</legend>
      {LEVELS.map((l) => (
        <label key={l.value}>
          <input type="radio" name="plant-level" required checked={value === l.value} onChange={() => onChange(l.value)} />
          <span><b>{tr(start ? l.start : l.label)}</b>{!start && <><br /><span className="tiny muted">{tr(l.hint)}</span></>}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Log anything that was eaten, honestly. With `meal` it replaces that planned meal; without, it's a quick check-in for today. */
export default function LogChoiceSheet({ meal, preset, onClose, onDone }: {
  meal?: Meal; preset?: { label: string; level?: PlantLevel; nutrients?: Nutrients }; onClose: () => void; onDone: () => void;
}) {
  const toast = useToast();
  const tr = useT();
  const [label, setLabel] = useState(preset?.label ?? "");
  // No default level: a pre-ticked "plant-based" box would quietly answer for the person.
  const [level, setLevel] = useState<PlantLevel | null>(preset?.level ?? null);
  const [slot, setSlot] = useState<Slot>(meal?.slot ?? slotNow());
  const [kcal, setKcal] = useState(preset?.nutrients?.energy?.toString() ?? "");
  const [protein, setProtein] = useState(preset?.nutrients?.protein?.toString() ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const nutrients: Nutrients = {};
    if (kcal) nutrients.energy = Number(kcal);
    if (protein) nutrients.protein = Number(protein);
    try {
      const r = await api<{ direction: Dir | null }>("/logs", {
        method: "POST", body: { date: meal?.date ?? localISO(), slot, label, plantLevel: level, nutrients, portion: 1, mealId: meal?.id },
      });
      toast(tr(r.direction ? LOGGED[r.direction] : "Logged as your own entry"));
      onDone();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <Sheet title={tr("Log what you ate")} onClose={onClose}>
      <form className="stack" onSubmit={save}>
        <label className="field"><span>{tr("What was it?")}</span><input className="input" required value={label} onChange={(e) => setLabel(e.target.value)} placeholder={tr("e.g. Idli sambar from the canteen")} maxLength={80} /></label>
        {!meal && (
          <div className="chips wrap" role="group" aria-label={tr("Which meal?")}>
            {(Object.keys(SLOT_LABEL) as Slot[]).map((s) => <button type="button" key={s} className="chip" aria-pressed={slot === s} onClick={() => setSlot(s)}>{tr(SLOT_LABEL[s])}</button>)}
          </div>
        )}
        <LevelPicker value={level} onChange={setLevel} />
        <div className="form-grid">
          <label className="field"><span>{tr("Energy (optional)")}</span><input className="input" inputMode="numeric" type="number" min={0} max={5000} step="any" value={kcal} onChange={(e) => setKcal(e.target.value)} placeholder={tr("kcal")} /></label>
          <label className="field"><span>{tr("Protein (optional)")}</span><input className="input" inputMode="decimal" type="number" min={0} max={300} step="any" value={protein} onChange={(e) => setProtein(e.target.value)} placeholder={tr("g")} /></label>
        </div>
        <p className="tiny muted">{tr("Saved as a “user entry”. Leave the numbers blank if you’re not sure; we won’t guess them.")}</p>
        {err && <Callout kind="danger">{err}</Callout>}
        <button className="btn" disabled={busy || !label.trim() || !level}>{tr("Save")}</button>
      </form>
    </Sheet>
  );
}
