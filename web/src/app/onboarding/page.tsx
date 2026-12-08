"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMe } from "@/components/AppShell";
import Icon from "@/components/Icon";
import { Callout } from "@/components/ui";
import { api } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { localISO } from "@/lib/format";
import type { Profile } from "@/lib/types";

const DIETS = [
  ["omnivore", "I eat everything", "Including meat, fish and eggs"],
  ["vegetarian", "Vegetarian", "Dairy, no meat or eggs"],
  ["eggetarian", "Eggetarian", "Vegetarian plus eggs"],
  ["flexitarian", "Flexitarian", "Mostly vegetarian, sometimes meat"],
  ["vegan", "Fully plant-based", "No animal products"],
  ["custom", "Something else", "We’ll keep things flexible"],
] as const;
const PACES = [
  ["explore", "Explore plant meals", "About one plant-based meal a day, no pressure"],
  ["replace", "Replace some meals", "Two plant-based meals a day"],
  ["gradual", "Gradual transition", "Starts with one a day and builds over the week"],
  ["full", "Fully plant-based", "Every planned meal is plant-based"],
  ["maintain", "Keep my current pattern", "Just help me plan and track"],
] as const;
const GOALS = [
  ["nutrition", "General nutrition"], ["consistency", "Regular meals"], ["muscle", "Muscle gain"],
  ["fatloss", "Fat loss"], ["maintain", "Maintain weight"],
] as const;
const CUISINES = ["North Indian", "Punjabi", "South Indian", "Kerala", "Maharashtrian", "Hyderabadi", "Rajasthani", "Pan-Indian", "Street food", "Modern Indian"];
const ALLERGIES = [["peanut", "Peanuts"], ["soy", "Soy"], ["gluten", "Gluten"], ["tree-nut", "Tree nuts"], ["sesame", "Sesame"], ["mustard", "Mustard"]] as const;

type Form = Omit<Profile, "heightCm" | "weightKg" | "dislikes"> & { heightCm: string; weightKg: string; dislikes: string; consent: boolean; adult: boolean };

const DEFAULT: Form = {
  name: "", diet: "vegetarian", pace: "gradual", goals: ["nutrition"], ageRange: "30-44", refGroup: "woman",
  heightCm: "", weightKg: "", activity: "moderate", mealsPerDay: 3, cookTime: "normal", weeklyBudget: 1200,
  household: 2, cuisines: ["North Indian", "South Indian"], dislikes: "", allergies: [], iodizedSalt: "unsure", consent: false, adult: false,
};

export default function Onboarding() {
  const router = useRouter();
  const tr = useT();
  const { me, reload } = useMe();
  const existing = me?.profile;
  const [step, setStep] = useState(0);
  const [f, setF] = useState<Form>(() => existing ? {
    ...DEFAULT, ...existing, heightCm: existing.heightCm ? String(existing.heightCm) : "", weightKg: existing.weightKg ? String(existing.weightKg) : "",
    dislikes: existing.dislikes.join(", "), consent: true, adult: true,
  } : DEFAULT);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));
  const toggle = (k: "goals" | "cuisines" | "allergies", v: string) =>
    setF((p) => ({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }));

  const STEPS = ["How you eat", "Your pace", "Goals", "About you", "Food preferences"];
  const last = step === STEPS.length - 1;

  async function finish() {
    setBusy(true);
    setErr(null);
    try {
      await api("/me/profile", {
        method: "PUT",
        body: {
          ...f, heightCm: f.heightCm ? Number(f.heightCm) : null, weightKg: f.weightKg ? Number(f.weightKg) : null,
          dislikes: f.dislikes.split(",").map((s) => s.trim()).filter(Boolean), weeklyBudget: Number(f.weeklyBudget) || 0,
        },
      });
      await api("/plan/generate", { method: "POST", body: { start: localISO(), keepLogged: true } });
      await reload();
      router.push("/plan?new=1");
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  const radio = (name: string, opts: readonly (readonly [string, string, string])[], val: string, on: (v: string) => void) => (
    <div className="choice" role="radiogroup">
      {opts.map(([v, l, d]) => (
        <label key={v}><input type="radio" name={name} checked={val === v} onChange={() => on(v)} /><span><b>{tr(l)}</b><br /><span className="small muted">{tr(d)}</span></span></label>
      ))}
    </div>
  );

  return (
    <div className="onb">
      <div className="row" style={{ gap: 10 }}><img src="/icon.svg" alt="" width={32} height={32} /><b className="brand-word">PlantPath</b></div>
      <div className="steps-ind" aria-hidden>{STEPS.map((s, i) => <span key={s} className={i <= step ? "on" : ""} />)}</div>
      <p className="eyebrow">{tr("Step {a} of {b}", { a: String(step + 1), b: String(STEPS.length) })}</p>

      {step === 0 && (
        <section className="stack">
          <h1>{existing ? tr("Update your profile") : tr("Let’s build a routine that fits you")}</h1>
          <p className="muted">{tr("There’s no right answer. PlantPath meets you where you are.")}</p>
          {radio("diet", DIETS, f.diet, (v) => set("diet", v))}
        </section>
      )}
      {step === 1 && (
        <section className="stack">
          <h1>{tr("How fast would you like to go?")}</h1>
          <p className="muted">{tr("You can change this any time. Meals we don’t plan are simply left for you.")}</p>
          {radio("pace", PACES, f.pace, (v) => set("pace", v))}
        </section>
      )}
      {step === 2 && (
        <section className="stack">
          <h1>{tr("What would you like help with?")}</h1>
          <p className="muted">{tr("Pick any. Goals change how we estimate energy and protein, never what you “should” eat.")}</p>
          <div className="chips wrap">{GOALS.map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={f.goals.includes(v)} onClick={() => toggle("goals", v)}>{tr(l)}</button>)}</div>
        </section>
      )}
      {step === 3 && (
        <section className="stack">
          <h1>{tr("A little about you")}</h1>
          <p className="muted">{tr("Only what improves your estimates. Everything here is optional to change later, and you can delete it.")}</p>
          <div className="form-grid">
            <label className="field"><span>{tr("First name (optional)")}</span><input className="input" value={f.name} onChange={(e) => set("name", e.target.value)} maxLength={40} /></label>
            <label className="field"><span>{tr("Age range")}</span>
              <select className="input" value={f.ageRange} onChange={(e) => set("ageRange", e.target.value)}>{["18-29", "30-44", "45-59", "60+"].map((a) => <option key={a}>{a}</option>)}</select>
            </label>
            <label className="field"><span>{tr("Reference values")}</span>
              <select className="input" value={f.refGroup} onChange={(e) => set("refGroup", e.target.value as "woman" | "man")}><option value="woman">{tr("Adult woman")}</option><option value="man">{tr("Adult man")}</option></select>
              <small>{tr("Iron and zinc references differ (ICMR-NIN 2020).")}</small>
            </label>
            <label className="field"><span>{tr("Activity / training")}</span>
              <select className="input" value={f.activity} onChange={(e) => set("activity", e.target.value)}><option value="low">{tr("Mostly sitting")}</option><option value="moderate">{tr("Moderately active")}</option><option value="high">{tr("Very active / training hard")}</option></select>
            </label>
            <label className="field"><span>{tr("Height in cm (optional)")}</span><input className="input" type="number" inputMode="numeric" min={100} max={230} value={f.heightCm} onChange={(e) => set("heightCm", e.target.value)} /><small>{tr("With weight, gives a personal energy estimate.")}</small></label>
            <label className="field"><span>{tr("Weight in kg (optional)")}</span><input className="input" type="number" inputMode="decimal" min={30} max={250} value={f.weightKg} onChange={(e) => set("weightKg", e.target.value)} /><small>{tr("Used for protein per kg. Skip it and we use a reference weight.")}</small></label>
            <label className="field"><span>{tr("Meals a day")}</span>
              <select className="input" value={f.mealsPerDay} onChange={(e) => set("mealsPerDay", Number(e.target.value) as 3 | 4)}><option value={3}>{tr("3 meals")}</option><option value={4}>{tr("3 meals + a snack")}</option></select>
            </label>
            <label className="field"><span>{tr("Time to cook")}</span>
              <select className="input" value={f.cookTime} onChange={(e) => set("cookTime", e.target.value)}><option value="quick">{tr("Quick (30 min or less)")}</option><option value="normal">{tr("Normal")}</option><option value="relaxed">{tr("I enjoy cooking")}</option></select>
            </label>
            <label className="field"><span>{tr("Weekly food budget per person (₹)")}</span><input className="input" type="number" inputMode="numeric" min={0} step={100} value={f.weeklyBudget} onChange={(e) => set("weeklyBudget", Number(e.target.value))} /></label>
            <label className="field"><span>{tr("Cooking for how many people?")}</span><input className="input" type="number" inputMode="numeric" min={1} max={12} value={f.household} onChange={(e) => set("household", Math.max(1, Number(e.target.value)))} /><small>{tr("Scales recipe quantities and the grocery list.")}</small></label>
          </div>
        </section>
      )}
      {step === 4 && (
        <section className="stack">
          <h1>{tr("Your food preferences")}</h1>
          <div className="field"><span>{tr("Cuisines you enjoy")}</span>
            <div className="chips wrap">{CUISINES.map((c) => <button key={c} type="button" className="chip" aria-pressed={f.cuisines.includes(c)} onClick={() => toggle("cuisines", c)}>{c}</button>)}</div>
          </div>
          <div className="field"><span>{tr("Allergies or intolerances")}</span>
            <div className="chips wrap">{ALLERGIES.map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={f.allergies.includes(v)} onClick={() => toggle("allergies", v)}>{f.allergies.includes(v) && <Icon name="check" size={16} />}{tr(l)}</button>)}</div>
            <small>{tr("Recipes containing these are left out of your plan and flagged everywhere else. Always check labels for cross-contact.")}</small>
          </div>
          <label className="field"><span>{tr("Foods you’d rather avoid (optional)")}</span><input className="input" value={f.dislikes} onChange={(e) => set("dislikes", e.target.value)} placeholder={tr("e.g. mushroom, tempeh")} /></label>
          <div className="field"><span>{tr("Is your household salt iodised?")}</span>
            <div className="seg" role="group">{(["yes", "no", "unsure"] as const).map((v) => <button key={v} type="button" aria-pressed={f.iodizedSalt === v} onClick={() => set("iodizedSalt", v)}>{v === "unsure" ? tr("Not sure") : tr(v[0].toUpperCase() + v.slice(1))}</button>)}</div>
            <small>{tr("Iodised salt is a common iodine source in India.")}</small>
          </div>
          <Callout kind="safety" title="Before you start">
            PlantPath gives educational nutrition estimates, not medical advice. If you are pregnant or breastfeeding, planning for a child, managing a health condition or an eating disorder, or taking medicines, please plan with a doctor or registered dietitian.
          </Callout>
          <label className="row" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
            <input type="checkbox" checked={f.adult} onChange={(e) => set("adult", e.target.checked)} style={{ width: 22, height: 22, accentColor: "var(--leaf)", flex: "none" }} />
            <span className="small">I am 18 or older. PlantPath is for adults.</span>
          </label>
          <label className="row" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
            <input type="checkbox" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} style={{ width: 22, height: 22, accentColor: "var(--leaf)", flex: "none" }} />
            <span className="small">I agree that PlantPath stores my profile, meal and weight logs, supplements and city to personalise my plan, as described in the <a href="/privacy" target="_blank" rel="noreferrer">privacy notice</a>. Some of this is health-related. I can export my data, delete it, or withdraw this consent any time from Profile.</span>
          </label>
          {err && <Callout kind="danger">{err}</Callout>}
        </section>
      )}

      <div className="onb-foot"><div>
        {step > 0 ? <button className="btn secondary" onClick={() => setStep(step - 1)}>{tr("Back")}</button> : existing ? <button className="btn secondary" onClick={() => router.push("/profile")}>{tr("Cancel")}</button> : <span />}
        {!last && <button className="btn" onClick={() => setStep(step + 1)} disabled={step === 2 && f.goals.length === 0}>{tr("Continue")}</button>}
        {last && <button className="btn mustard" onClick={finish} disabled={!f.consent || !f.adult || busy}>{busy ? tr("Building your plan…") : existing ? tr("Save and refresh my plan") : tr("Create my 7-day plan")}</button>}
      </div></div>
    </div>
  );
}
