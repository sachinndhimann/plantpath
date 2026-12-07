"use client";
import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/Icon";
import { Callout, Empty, ErrorState, LoadingBlock, useToast } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { qty, rupees } from "@/lib/format";

type Item = { ingredientId: string; name: string; unit: string; amount: number; category: string; recipes: string[]; cost: number; pieces?: { count: number; label: string } | null; state: "have" | "need" | "purchased" | "optional" };
type Grocery = { groups: { category: string; items: Item[] }[]; custom: { id: number; name: string; qty: string; done: boolean }[]; estimatedCostToBuy: number };

const STATES = [["need", "Need to buy"], ["have", "Have at home"], ["purchased", "Purchased"], ["optional", "Optional"]] as const;

export default function GroceryPage() {
  const toast = useToast();
  const { data, error, loading, reload, setData } = useApi<Grocery>("/grocery");
  const [name, setName] = useState("");
  const [q, setQ] = useState("");
  const [hideDone, setHideDone] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <LoadingBlock rows={4} />;
  if (!data) return null;

  async function setState(it: Item, state: Item["state"]) {
    setData({ ...data!, groups: data!.groups.map((g) => ({ ...g, items: g.items.map((x) => (x.ingredientId === it.ingredientId ? { ...x, state } : x)) })) });
    try { await api(`/pantry/${it.ingredientId}`, { method: "PUT", body: { state } }); } catch (e) { toast((e as Error).message); }
    reload();
  }
  async function addCustom(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await api("/grocery/custom", { method: "POST", body: { name, qty: q } });
    setName(""); setQ("");
    reload();
  }
  async function share() {
    const { text } = await api<{ text: string }>("/grocery/text");
    try {
      if (navigator.share) { await navigator.share({ title: "Grocery list", text }); return; }
      await navigator.clipboard.writeText(text);
      toast("Grocery list copied");
    } catch {
      setCopied(text);
    }
  }

  const all = data.groups.flatMap((g) => g.items);
  const total = all.length + data.custom.length;
  const done = all.filter((i) => i.state === "have" || i.state === "purchased").length + data.custom.filter((c) => c.done).length;

  return (
    <div style={{ maxWidth: 820 }}>
      <div className="page-head">
        <div><h1>Grocery &amp; pantry</h1><p className="muted">From the rest of this week&apos;s plan, combined across recipes.</p></div>
        <div className="row">
          <button className="btn sm secondary" onClick={() => setHideDone(!hideDone)} aria-pressed={hideDone}>{hideDone ? "Show all" : "Hide done"}</button>
          <button className="btn sm" onClick={share} disabled={total === 0}><Icon name="copy" size={18} /> Share list</button>
        </div>
      </div>
      {copied && <div style={{ marginBottom: 12 }}><Callout kind="info" title="Copy your list"><textarea className="input" readOnly value={copied} rows={8} onFocus={(e) => e.currentTarget.select()} /></Callout></div>}

      {total === 0 ? (
        <Empty icon="cart" title="Your list is empty" action={<Link href="/plan" className="btn">Open my plan</Link>}>Plan some meals or add a recipe&apos;s missing ingredients and they&apos;ll show up here.</Empty>
      ) : (
        <>
          <div className="card flat row between" style={{ marginBottom: 16 }}>
            <span><b className="num">{done} of {total}</b> sorted</span>
            <span className="small muted">Still to buy: <b className="num" style={{ color: "var(--charcoal)" }}>{rupees(data.estimatedCostToBuy)}</b> (estimate)</span>
          </div>
          <div className="stack">
            {data.groups.map((g) => {
              const items = g.items.filter((i) => !hideDone || i.state === "need" || i.state === "optional");
              if (!items.length) return null;
              return (
                <section key={g.category} className="card" aria-label={g.category}>
                  <h2 style={{ fontSize: 16, marginBottom: 4 }}>{g.category}</h2>
                  {items.map((it) => {
                    const isDone = it.state === "have" || it.state === "purchased";
                    return (
                      <div key={it.ingredientId} className={`gitem ${isDone ? "done" : ""}`}>
                        <input type="checkbox" checked={isDone} aria-label={`${it.name} bought`} onChange={(e) => setState(it, e.target.checked ? "purchased" : "need")} />
                        <span>
                          <span className="name">{it.name}</span> <b className="num">{it.pieces ? `about ${it.pieces.count} ${it.pieces.label}` : qty(it.amount, it.unit)}</b>
                          <span className="tiny muted" style={{ display: "block" }}>For {it.recipes.slice(0, 3).join(", ")}{it.recipes.length > 3 ? ` +${it.recipes.length - 3} more` : ""}</span>
                        </span>
                        <select value={it.state} onChange={(e) => setState(it, e.target.value as Item["state"])} aria-label={`Status of ${it.name}`}>
                          {STATES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                        </select>
                      </div>
                    );
                  })}
                </section>
              );
            })}
            {data.custom.length > 0 && (
              <section className="card" aria-label="Your items">
                <h2 style={{ fontSize: 16, marginBottom: 4 }}>Your items</h2>
                {data.custom.filter((c) => !hideDone || !c.done).map((c) => (
                  <div key={c.id} className={`gitem ${c.done ? "done" : ""}`}>
                    <input type="checkbox" checked={c.done} aria-label={`${c.name} bought`} onChange={async (e) => { await api(`/grocery/custom/${c.id}`, { method: "PATCH", body: { done: e.target.checked } }); reload(); }} />
                    <span><span className="name">{c.name}</span> {c.qty && <b className="num">{c.qty}</b>}</span>
                    <button className="iconbtn" aria-label={`Remove ${c.name}`} onClick={async () => { await api(`/grocery/custom/${c.id}`, { method: "DELETE" }); reload(); }}><Icon name="trash" size={18} /></button>
                  </div>
                ))}
              </section>
            )}
          </div>
        </>
      )}

      <form className="card flat row" style={{ marginTop: 16, flexWrap: "nowrap" }} onSubmit={addCustom}>
        <input className="input" placeholder="Add an item, e.g. banana leaves" value={name} onChange={(e) => setName(e.target.value)} aria-label="Item name" maxLength={60} />
        <input className="input" placeholder="Qty" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Quantity" style={{ maxWidth: 100 }} maxLength={30} />
        <button className="btn" disabled={!name.trim()} aria-label="Add item"><Icon name="plus" /></button>
      </form>
      <p className="tiny muted" style={{ marginTop: 10 }}>Marking something &quot;Have at home&quot; remembers it in your pantry for future lists. Quantities are combined across recipes; spices are grouped as one estimate.</p>
    </div>
  );
}
