"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Icon from "@/components/Icon";
import { Callout, Empty, ReviewNote, useToast } from "@/components/ui";
import { useLang, useT } from "@/lib/i18n";
import { CALM_TIPS, CATEGORIES, CONFIDENCE, MYTHS, SOURCES, VERDICTS, pick, type Category, type Myth } from "@/lib/myths";

/** Lower-case text for search, across every language a card is written in. */
function haystack(m: Myth) {
  return [m.q.en, m.q.hi, m.q.pa, m.short.en, m.short.hi, m.short.pa, m.detail, m.tip].filter(Boolean).join(" ").toLowerCase();
}

function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
function readHash() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  return MYTHS.some((m) => m.id === id) ? id : "";
}

export default function MythsPage() {
  const tr = useT();
  const [lang] = useLang();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "">("");
  // The open card lives in the URL hash (/myths#b12), so answers can be linked and shared.
  const open = useSyncExternalStore(subscribeHash, readHash, () => "");

  // Bring a linked card into view on first load.
  useEffect(() => {
    if (open) document.getElementById(`myth-${open}`)?.scrollIntoView({ block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const index = useMemo(() => new Map(MYTHS.map((m) => [m.id, haystack(m)])), []);
  const shown = MYTHS.filter((m) => {
    if (cat && m.cat !== cat) return false;
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return words.every((w) => index.get(m.id)!.includes(w));
  });

  const answerText = (m: Myth) => `${pick(m.q, lang)}\n\n${pick(m.short, lang)}\n\n${tr("Tip")}: ${m.tip}\n\n${tr("From PlantPath. General information, not medical advice.")}`;
  const copy = async (m: Myth) => {
    try { await navigator.clipboard.writeText(answerText(m)); toast(tr("Answer copied")); }
    catch { toast(tr("Couldn't copy. Select the text instead.")); }
  };
  const toggle = (id: string) => {
    history.replaceState(null, "", open === id ? location.pathname : `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{tr("Myths & FAQ")}</h1>
          <p className="muted">{tr("Calm, honest answers to the questions people ask when you eat plant-based. Where a worry has a real point, we say so.")}</p>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 18 }}>
        <section className="card tint stack-sm" aria-labelledby="calm-h">
          <h2 id="calm-h" style={{ fontSize: 18 }}><Icon name="chat" size={20} /> {tr("When the questions come")}</h2>
          <ul className="small" style={{ paddingLeft: 18, margin: 0, display: "grid", gap: 6 }}>
            {CALM_TIPS.map((t) => <li key={t}>{tr(t)}</li>)}
          </ul>
        </section>
        <section className="card stack-sm" aria-labelledby="key-h">
          <h2 id="key-h" style={{ fontSize: 18 }}>{tr("How to read the answers")}</h2>
          <ul className="myth-key">
            {Object.entries(VERDICTS).map(([k, v]) => (
              <li key={k}><span className={`badge ${v.tone}`}>{tr(v.label)}</span><span className="small muted">{tr(v.hint)}</span></li>
            ))}
          </ul>
          <p className="tiny muted" style={{ margin: 0 }}>{tr("Each answer also shows how strong the evidence is and where it comes from. Nothing here is a diagnosis or a dose: for anything personal, ask a doctor or dietitian.")}</p>
        </section>
      </div>

      <div className="stack-sm" style={{ marginBottom: 14 }}>
        <label className="search"><span className="sr-only">{tr("Search questions")}</span><Icon name="search" size={20} stroke="var(--ink-2)" />
          <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("Search protein, B12, soy, milk…")} />
        </label>
        <div className="chips" role="group" aria-label={tr("Topics")}>
          <button className="chip" aria-pressed={cat === ""} onClick={() => setCat("")}>{tr("All")}</button>
          {CATEGORIES.map((c) => (
            <button key={c.id} className="chip" aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? "" : c.id)}>{tr(c.label)}</button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <Empty icon="search" title={tr("No questions match")} action={<button className="btn secondary" onClick={() => { setQ(""); setCat(""); }}>{tr("Clear filters")}</button>}>
          {tr("Try a simpler word, like protein or milk.")}
        </Empty>
      ) : (
        <div className="myth-list">
          {shown.map((m) => {
            const v = VERDICTS[m.verdict];
            const isOpen = open === m.id;
            return (
              <article key={m.id} id={`myth-${m.id}`} className={`card myth${isOpen ? " open" : ""}`}>
                <button className="myth-q" aria-expanded={isOpen} aria-controls={`myth-body-${m.id}`} onClick={() => toggle(m.id)}>
                  <span className="myth-title">
                    <span className={`badge ${v.tone}`}>{tr(v.label)}</span>
                    <b>{pick(m.q, lang)}</b>
                  </span>
                  <span className="myth-chev" aria-hidden="true"><Icon name="chev" size={18} /></span>
                </button>
                <p className="myth-short">{pick(m.short, lang)}</p>
                <div className="myth-next">
                  <span className="myth-next-ic" aria-hidden="true"><Icon name="arrow" size={16} /></span>
                  <p className="small"><b>{tr("Your next step")}:</b> {m.next.text}</p>
                  {m.next.href && <Link href={m.next.href} className="btn sm">{tr(m.next.label || "Go")}</Link>}
                </div>
                {isOpen && (
                  <div id={`myth-body-${m.id}`} className="stack-sm">
                    <div>
                      <b className="tiny muted">{tr("A bit more detail")}</b>
                      <p className="small" style={{ margin: "4px 0 0" }}>{m.detail}</p>
                    </div>
                    <div className="myth-tip">
                      <Icon name="leaf" size={16} />
                      <p className="small" style={{ margin: 0 }}><b>{tr("Indian kitchen tip")}:</b> {m.tip}</p>
                    </div>
                    {m.links && (
                      <div className="row" style={{ gap: 8 }}>
                        {m.links.map((l) => <Link key={l.href} href={l.href} className="btn sm secondary">{tr(l.label)}</Link>)}
                      </div>
                    )}
                    <div>
                      <div className="row" style={{ gap: 8, alignItems: "center" }}>
                        <b className="tiny muted">{tr("Sources")}</b>
                        <span className="badge outline">{tr(CONFIDENCE[m.confidence])}</span>
                      </div>
                      <ul className="tiny" style={{ paddingLeft: 18, margin: "4px 0 0" }}>
                        {m.sources.map((s) => <li key={s}><a href={SOURCES[s].url} target="_blank" rel="noreferrer">{SOURCES[s].title}</a></li>)}
                      </ul>
                    </div>
                    <div className="row" style={{ gap: 8 }}>
                      <button className="btn sm ghost" onClick={() => copy(m)}><Icon name="copy" size={16} /> {tr("Copy answer")}</button>
                      <a className="btn sm ghost" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(answerText(m))}`}>
                        <Icon name="chat" size={16} /> {tr("Send on WhatsApp")}
                      </a>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <section className="section stack-sm">
        <Callout kind="safety" title={tr("General information, not medical advice.")}>
          {tr("If you're pregnant, breastfeeding, feeding a child, managing a health condition or feeling unwell, please talk to a doctor or registered dietitian before changing your diet or taking supplements.")}
        </Callout>
        {lang !== "en" && <p className="tiny muted" style={{ margin: 0 }}>{tr("Questions and short answers are translated; details are in English for now. Translations are pending review.")}</p>}
        <ReviewNote />
      </section>
    </div>
  );
}
