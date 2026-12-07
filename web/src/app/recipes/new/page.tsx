"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { BackLink, Callout, LoadingBlock } from "@/components/ui";
import { api, isProRequired, useApi } from "@/lib/api";
import type { Ingredient, RecipeDetail } from "@/lib/types";

type Row = { id: string; amount: string; optional: boolean };

export default function NewRecipePage() {
  return <Suspense fallback={<LoadingBlock />}><Editor /></Suspense>;
}

function Editor() {
  const router = useRouter();
  const editId = useSearchParams().get("edit");
  const { data: ings } = useApi<Ingredient[]>("/catalog/ingredients");
  const { data: existing } = useApi<RecipeDetail>(editId ? `/recipes/${editId}` : null);
  const [title, setTitle] = useState("");
  const [cuisine, setCuisine] = useState("Home-style");
  const [slots, setSlots] = useState<string[]>(["dinner"]);
  const [servings, setServings] = useState(2);
  const [prep, setPrep] = useState(10);
  const [cook, setCook] = useState(20);
  const [rows, setRows] = useState<Row[]>([{ id: "", amount: "", optional: false }]);
  const [steps, setSteps] = useState("");
  const [url, setUrl] = useState("");
  const [urlMsg, setUrlMsg] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [paywall, setPaywall] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!existing) return;
    /* eslint-disable react-hooks/set-state-in-effect */
    setTitle(existing.title); setCuisine(existing.cuisine); setSlots(existing.slots); setServings(existing.baseServings);
    setPrep(existing.prepMin); setCook(existing.cookMin);
    setRows(existing.ingredients.map((i) => ({ id: i.substitutedFrom ?? i.id, amount: String(Math.round(i.amount * existing.baseServings / existing.servings)), optional: i.optional })));
    setSteps(existing.steps.map((s) => s.text).join("\n"));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [existing]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    const body = {
      title, cuisine, slots, servings, prepMin: prep, cookMin: cook,
      ingredients: rows.filter((r) => r.id && Number(r.amount) > 0).map((r) => ({ id: r.id, amount: Number(r.amount), optional: r.optional })),
      steps: steps.split("\n").map((s) => s.trim()).filter(Boolean),
      source: existing?.source ?? "Your recipe",
    };
    try {
      const res = editId
        ? await api<{ id: string }>(`/recipes/${editId}`, { method: "PUT", body })
        : await api<{ id: string }>("/recipes", { method: "POST", body });
      router.push(`/recipes/${res.id}`);
    } catch (e) { setErr((e as Error).message); setPaywall(isProRequired(e)); setBusy(false); }
  }

  const upd = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <div style={{ maxWidth: 760 }}>
      <BackLink href="/recipes">Recipes</BackLink>
      <h1 style={{ marginBottom: 16 }}>{editId ? "Edit your recipe" : "Add a recipe"}</h1>

      {!editId && (
        <div className="card flat stack-sm" style={{ marginBottom: 18 }}>
          <h3>Import from a link</h3>
          <div className="row" style={{ flexWrap: "nowrap" }}>
            <input className="input" type="url" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Recipe URL" />
            <button className="btn secondary" type="button" onClick={() => setUrlMsg(true)} disabled={!url}>Import</button>
          </div>
          {urlMsg && <Callout kind="info">Importing isn&apos;t switched on yet. We&apos;ll only import from sites where it&apos;s technically and legally allowed, always show attribution, and let you correct what we read. For now, add it by hand below.</Callout>}
        </div>
      )}

      <form className="stack" onSubmit={save}>
        <div className="form-grid">
          <label className="field" style={{ gridColumn: "1 / -1" }}><span>Recipe name</span><input className="input" required minLength={2} maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label className="field"><span>Cuisine</span><input className="input" value={cuisine} onChange={(e) => setCuisine(e.target.value)} /></label>
          <label className="field"><span>Servings this makes</span><input className="input" type="number" min={1} max={20} value={servings} onChange={(e) => setServings(Number(e.target.value))} /></label>
          <label className="field"><span>Prep (min)</span><input className="input" type="number" min={0} value={prep} onChange={(e) => setPrep(Number(e.target.value))} /></label>
          <label className="field"><span>Cook (min)</span><input className="input" type="number" min={0} value={cook} onChange={(e) => setCook(Number(e.target.value))} /></label>
        </div>
        <div className="field"><span>Good for</span>
          <div className="chips wrap">{["breakfast", "lunch", "snack", "dinner"].map((s) => <button type="button" key={s} className="chip" aria-pressed={slots.includes(s)} onClick={() => setSlots(slots.includes(s) ? slots.filter((x) => x !== s) : [...slots, s])}>{s[0].toUpperCase() + s.slice(1)}</button>)}</div>
        </div>

        <fieldset className="card flat stack-sm" style={{ margin: 0 }}>
          <legend className="small" style={{ fontWeight: 600 }}>Ingredients (grams or ml, for the full recipe)</legend>
          {!ings && <LoadingBlock rows={1} />}
          {ings && rows.map((r, i) => (
            <div key={i} className="row" style={{ flexWrap: "nowrap", gap: 8 }}>
              <select className="input" value={r.id} onChange={(e) => upd(i, { id: e.target.value })} aria-label={`Ingredient ${i + 1}`} style={{ flex: 2 }}>
                <option value="">Choose ingredient</option>
                {ings.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
              <input className="input" type="number" min={1} inputMode="decimal" placeholder={ings.find((g) => g.id === r.id)?.unit ?? "g"} value={r.amount} onChange={(e) => upd(i, { amount: e.target.value })} aria-label="Amount" style={{ flex: 1 }} />
              <button type="button" className="iconbtn" aria-label="Remove ingredient" onClick={() => setRows(rows.filter((_, j) => j !== i))}><Icon name="trash" size={18} /></button>
            </div>
          ))}
          <button type="button" className="btn ghost sm" style={{ justifySelf: "start" }} onClick={() => setRows([...rows, { id: "", amount: "", optional: false }])}><Icon name="plus" size={16} /> Add ingredient</button>
          <p className="tiny muted">Nutrition and cost are calculated from our ingredient database, so you never have to type them.</p>
        </fieldset>

        <label className="field"><span>Steps, one per line</span><textarea className="input" required value={steps} onChange={(e) => setSteps(e.target.value)} /></label>
        {err && (paywall
          ? <Callout kind="info" title="You've reached the Free recipe limit">{err} <Link href="/pricing" className="link">See PlantPath Pro</Link></Callout>
          : <Callout kind="danger">{err}</Callout>)}
        <button className="btn" disabled={busy || !title || slots.length === 0}>{busy ? "Saving…" : "Save recipe"}</button>
      </form>
    </div>
  );
}
