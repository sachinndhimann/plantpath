"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/Icon";
import { BackLink, Callout, ErrorState, LoadingBlock, ReviewNote, Sheet, useToast } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { localISO } from "@/lib/format";
import type { NutrientInfo } from "@/lib/types";

type Sup = { id: number; product: string; nutrient: string; amount: number; unit: string; schedule: string; startDate: string; stopDate: string | null; labelVerified: boolean; reminder: boolean; clinicianNote: string | null; scoops?: number | null };

const SUPP_NUTRIENTS = ["protein", "b12", "vitd", "ala", "iron", "calcium", "zinc", "iodine"];

export default function NutrientPage() {
  const { code } = useParams<{ code: string }>();
  const { data, error, reload } = useApi<NutrientInfo>("/nutrients");
  const { data: sups, reload: reloadSups } = useApi<Sup[]>("/supplements");
  const [edit, setEdit] = useState<Sup | "new" | null>(null);
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <LoadingBlock rows={3} />;
  const e = data.education.find((x) => x.code === code);
  if (!e) return <ErrorState error={new Error("We don't have a guide for that nutrient yet.")} />;
  const mine = (sups ?? []).filter((s) => s.nutrient === code);
  const canLog = SUPP_NUTRIENTS.includes(code);

  return (
    <div style={{ maxWidth: 820 }}>
      <BackLink href="/nutrients">Nutrient guide</BackLink>
      <h1>{e.label}</h1>
      <div className="row" style={{ gap: 6, margin: "8px 0 18px" }}>{e.priority && <span className="badge mustard">Priority for plant-based eating</span>}<span className={`badge ${e.tracked ? "green" : "outline"}`}>{e.tracked ? "Tracked from your logs" : "Education only for now"}</span></div>
      <div className="stack">
        <section className="card stack-sm"><h2>Why it matters</h2><p>{e.why}</p></section>
        <section className="card stack-sm"><h2>Food strategies</h2><ul style={{ margin: 0, paddingLeft: 20 }}>{e.foods.map((f) => <li key={f}>{f}</li>)}</ul></section>
        <section className="card stack-sm"><h2>How PlantPath helps</h2><p>{e.app}</p></section>
        <Callout kind="safety" title="Keep in mind">{e.caution}</Callout>

        {canLog && (
          <section className="card stack" aria-labelledby="sup">
            <div className="row between"><h2 id="sup">{code === "protein" ? "Your protein powder" : `Your ${e.label} sources`}</h2><button className="btn sm" onClick={() => setEdit("new")}><Icon name="plus" size={16} /> {code === "protein" ? "Add protein powder" : "Log a supplement"}</button></div>
            {code === "protein"
              ? <p className="small muted">If a protein powder is part of your routine, add it here with the grams of protein per scoop from the label. It counts toward your daily protein (protein only, no calories are added), and new plans size meal portions around it. PlantPath doesn&apos;t suggest how much to take.</p>
              : <p className="small muted">Logging is not prescribing. Record what you already take, as it&apos;s written on your label or as your clinician advised.</p>}
            {mine.length === 0 ? <p className="small muted">Nothing logged yet.{code === "b12" ? " Fortified foods you log in meals count too." : ""}</p> : mine.map((s) => (
              <div key={s.id} className="row between card flat">
                <div>
                  <b>{s.product}</b>
                  <div className="small muted num">{code === "protein"
                    ? `${s.amount} g protein per scoop × ${s.scoops ?? 1} a day = ${Math.round(s.amount * (s.scoops ?? 1) * 10) / 10} g · since ${s.startDate}${s.stopDate ? ` until ${s.stopDate}` : ""}`
                    : `${s.amount} ${s.unit} · ${s.schedule} · since ${s.startDate}${s.stopDate ? ` until ${s.stopDate}` : ""}`}</div>
                  <div className="row" style={{ gap: 6, marginTop: 4 }}>
                    {s.labelVerified ? <span className="badge green">Vegan label checked by you</span> : <span className="badge mustard">Label not checked</span>}
                    {s.reminder && <span className="badge outline">Reminder on</span>}
                  </div>
                </div>
                <button className="btn sm secondary" onClick={() => setEdit(s)}>Edit</button>
              </div>
            ))}
          </section>
        )}
        <ReviewNote />
      </div>
      {edit && (code === "protein"
        ? <PowderSheet sup={edit === "new" ? null : edit} onClose={() => { setEdit(null); reloadSups(); }} />
        : <SupplementSheet code={code} sup={edit === "new" ? null : edit} onClose={() => { setEdit(null); reloadSups(); }} />)}
    </div>
  );
}

function SupplementSheet({ code, sup, onClose }: { code: string; sup: Sup | null; onClose: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({
    product: sup?.product ?? "", amount: sup ? String(sup.amount) : "", unit: sup?.unit ?? "µg", schedule: sup?.schedule ?? "Daily",
    startDate: sup?.startDate ?? localISO(), stopDate: sup?.stopDate ?? "", labelVerified: sup?.labelVerified ?? false,
    reminder: sup?.reminder ?? false, clinicianNote: sup?.clinicianNote ?? "",
  });
  const [err, setErr] = useState<string | null>(null);
  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const body = { ...f, nutrient: code, amount: Number(f.amount), stopDate: f.stopDate || null, clinicianNote: f.clinicianNote || null };
    try {
      if (f.reminder && "Notification" in window && Notification.permission === "default") await Notification.requestPermission().catch(() => {});
      await api(sup ? `/supplements/${sup.id}` : "/supplements", { method: sup ? "PUT" : "POST", body });
      toast("Saved");
      onClose();
    } catch (e) { setErr((e as Error).message); }
  }
  async function remove() {
    if (!sup) return;
    await api(`/supplements/${sup.id}`, { method: "DELETE" });
    toast("Removed");
    onClose();
  }
  return (
    <Sheet title={sup ? "Edit supplement" : "Log a supplement"} onClose={onClose}>
      <form className="stack" onSubmit={save}>
        <label className="field"><span>Product name</span><input className="input" required value={f.product} onChange={(e) => set("product", e.target.value)} maxLength={80} /></label>
        <div className="form-grid">
          <label className="field"><span>Amount per dose (from label)</span><input className="input" required type="number" min={0} step="any" value={f.amount} onChange={(e) => set("amount", e.target.value)} /></label>
          <label className="field"><span>Unit</span><select className="input" value={f.unit} onChange={(e) => set("unit", e.target.value)}>{["µg", "mg", "IU", "g", "tablet", "capsule", "ml"].map((u) => <option key={u}>{u}</option>)}</select></label>
          <label className="field"><span>How often</span><input className="input" value={f.schedule} onChange={(e) => set("schedule", e.target.value)} placeholder="e.g. Daily, Weekly on Sunday" maxLength={40} /></label>
          <label className="field"><span>Started</span><input className="input" type="date" value={f.startDate} onChange={(e) => set("startDate", e.target.value)} /></label>
          <label className="field"><span>Stopped (optional)</span><input className="input" type="date" value={f.stopDate} onChange={(e) => set("stopDate", e.target.value)} /></label>
          <label className="field"><span>Clinician note (optional)</span><input className="input" value={f.clinicianNote} onChange={(e) => set("clinicianNote", e.target.value)} maxLength={200} /></label>
        </div>
        <label className="row"><input type="checkbox" checked={f.labelVerified} onChange={(e) => set("labelVerified", e.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--leaf)" }} /> I checked the label for animal-derived capsule or excipients</label>
        <label className="row"><input type="checkbox" checked={f.reminder} onChange={(e) => set("reminder", e.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--leaf)" }} /> Remind me (optional)</label>
        <p className="tiny muted">PlantPath doesn&apos;t suggest amounts. If you&apos;re unsure what&apos;s right for you, ask a doctor or registered dietitian.</p>
        {err && <Callout kind="danger">{err}</Callout>}
        <div className="row"><button className="btn">Save</button>{sup && <button type="button" className="btn ghost" onClick={remove}><Icon name="trash" size={16} /> Remove</button>}</div>
      </form>
    </Sheet>
  );
}

function PowderSheet({ sup, onClose }: { sup: Sup | null; onClose: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({
    product: sup?.product ?? "", perScoop: sup ? String(sup.amount) : "", scoops: String(sup?.scoops ?? 1),
    startDate: sup?.startDate ?? localISO(), stopDate: sup?.stopDate ?? "", labelVerified: sup?.labelVerified ?? false,
  });
  const [err, setErr] = useState<string | null>(null);
  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));
  const total = Math.round(Number(f.perScoop) * Number(f.scoops) * 10) / 10;
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const body = { product: f.product, nutrient: "protein", amount: Number(f.perScoop), unit: "g", scoops: Number(f.scoops),
      schedule: "Daily", startDate: f.startDate, stopDate: f.stopDate || null, labelVerified: f.labelVerified, reminder: false, clinicianNote: null };
    try {
      await api(sup ? `/supplements/${sup.id}` : "/supplements", { method: sup ? "PUT" : "POST", body });
      toast("Saved. Make a new plan from My Plan to size portions around it.");
      onClose();
    } catch (e) { setErr((e as Error).message); }
  }
  async function remove() {
    if (!sup) return;
    await api(`/supplements/${sup.id}`, { method: "DELETE" });
    toast("Removed");
    onClose();
  }
  return (
    <Sheet title={sup ? "Edit protein powder" : "Add protein powder"} onClose={onClose}>
      <form className="stack" onSubmit={save}>
        <label className="field"><span>Product name</span><input className="input" required value={f.product} onChange={(e) => set("product", e.target.value)} maxLength={80} /></label>
        <div className="form-grid">
          <label className="field"><span>Protein per scoop, in grams (from the label)</span><input className="input" required type="number" min={1} max={60} step="any" inputMode="decimal" value={f.perScoop} onChange={(e) => set("perScoop", e.target.value)} /></label>
          <label className="field"><span>Scoops per day</span><input className="input" required type="number" min={0.5} max={6} step="0.5" inputMode="decimal" value={f.scoops} onChange={(e) => set("scoops", e.target.value)} /></label>
          <label className="field"><span>Started</span><input className="input" type="date" value={f.startDate} onChange={(e) => set("startDate", e.target.value)} /></label>
          <label className="field"><span>Stopped (optional)</span><input className="input" type="date" value={f.stopDate} onChange={(e) => set("stopDate", e.target.value)} /></label>
        </div>
        {total > 0 && <p className="small"><b>About {total} g of protein a day</b> from this powder. That is added to your daily protein on days you use it.</p>}
        <label className="row"><input type="checkbox" checked={f.labelVerified} onChange={(e) => set("labelVerified", e.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--leaf)" }} /> I checked the label for milk (whey, casein) or other animal-derived ingredients</label>
        <p className="tiny muted">Use the grams per scoop printed on your pack, not the grams of powder in a scoop. PlantPath doesn&apos;t suggest how much to take. If you have a health condition, or you&apos;re unsure, ask a doctor or registered dietitian.</p>
        {err && <Callout kind="danger">{err}</Callout>}
        <div className="row"><button className="btn">Save</button>{sup && <button type="button" className="btn ghost" onClick={remove}><Icon name="trash" size={16} /> Remove</button>}</div>
      </form>
    </Sheet>
  );
}
