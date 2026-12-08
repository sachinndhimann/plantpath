"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import Icon from "@/components/Icon";
import { LANGS, useLang, useT } from "@/lib/i18n";
import { FIRST_STEPS, GROUND, HELPS, PATHS, SOURCES, WHAT_IS, pick, type Path, type SourceId } from "@/lib/whyVegan";

/**
 * Standalone "Why plant-based?" page. Public (no sign-in), outside the app's tabs and menus,
 * reached from the app through a single link. The chosen path lives in the URL hash
 * (/why-vegan#heart) so a path can be shared directly.
 */

function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
function readHash() {
  const id = window.location.hash.slice(1);
  return PATHS.some((p) => p.id === id) ? id : "";
}
function setHash(id: string) {
  history.replaceState(null, "", id ? `#${id}` : location.pathname);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

function Cite({ ids }: { ids: SourceId[] }) {
  const tr = useT();
  if (!ids.length) return null;
  return (
    <p className="tiny muted wv-cite">
      {tr("Source")}:{" "}
      {ids.map((id, i) => (
        <span key={id}>{i > 0 && "; "}<a href={SOURCES[id].url} target="_blank" rel="noopener noreferrer">{SOURCES[id].title}</a> ({SOURCES[id].date})</span>
      ))}
    </p>
  );
}

function Journey({ path, onClose, onPick }: { path: Path; onClose: () => void; onPick: (id: string) => void }) {
  const tr = useT();
  const [lang] = useLang();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const head = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const total = path.steps.length;
  const done = step >= total;

  // Move focus to the new step's heading so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    head.current?.focus({ preventScroll: true });
    head.current?.closest("section")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [step]);

  const s = path.steps[step];
  const chosen = answers[step];
  const others = PATHS.filter((p) => p.id !== path.id);

  return (
    <section id="journey" className={`card wv-journey ${path.tone === "plain" ? "" : path.tone}`} aria-labelledby="wv-step-h">
      <div className="row between wv-jtop">
        <span className="row" style={{ gap: 8 }}>
          <span className="wv-ic"><Icon name={path.icon} size={18} /></span>
          <b className="small">{pick(path.title, lang)}</b>
        </span>
        <button type="button" className="btn ghost sm" onClick={onClose}><Icon name="x" size={16} /> {tr("Close path")}</button>
      </div>

      <div className="wv-progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(step, total)} aria-label={tr("Progress through this path")}>
        {path.steps.map((_, i) => <i key={i} className={i < step ? "done" : i === step ? "on" : ""} />)}
      </div>

      {!done && s ? (
        <div className="stack wv-step" key={step}>
          <p className="tiny muted">{tr("Step {n} of {t}", { n: step + 1, t: total })}</p>
          <h2 id="wv-step-h" ref={head} tabIndex={-1}>{pick(s.title, lang)}</h2>
          {step === 0 && path.note && <p className="small wv-note"><Icon name="info" size={16} /> {path.note}</p>}
          {s.body.map((p) => <p key={p}>{p}</p>)}
          {s.fact && (
            <figure className="wv-fact">
              <b>{s.fact.value}</b>
              <figcaption>{s.fact.label}</figcaption>
            </figure>
          )}
          {s.quote && (
            <blockquote className="wv-quote">
              <p>“{s.quote.text}”</p>
              <cite className="tiny muted">{s.quote.cite}</cite>
            </blockquote>
          )}
          <Cite ids={[...(s.fact ? [s.fact.source] : []), ...(s.quote?.source ? [s.quote.source] : []), ...(s.sources ?? [])]} />

          {s.ask && (
            <fieldset className="wv-ask">
              <legend>{pick(s.ask.q, lang)}</legend>
              <div className="wv-choices">
                {s.ask.choices.map((c, i) => (
                  <button key={c.label} type="button" className="wv-choice" aria-pressed={chosen === i}
                    onClick={() => setAnswers((a) => ({ ...a, [step]: i }))}>{c.label}</button>
                ))}
              </div>
              <p className="tiny muted" style={{ margin: 0 }}>{tr("Any answer is fine. Nothing is saved or sent.")}</p>
              <div aria-live="polite">
                {chosen !== undefined && <p className="wv-reply"><Icon name="chat" size={16} /> {s.ask.choices[chosen]!.reply}</p>}
              </div>
            </fieldset>
          )}

          <div className="row between wv-nav">
            <button type="button" className="btn secondary" onClick={() => setStep(step - 1)} disabled={step === 0}><Icon name="back" size={18} /> {tr("Back")}</button>
            <button type="button" className="btn" onClick={() => setStep(step + 1)}>
              {step === total - 1 ? tr("Finish") : tr("Next")} <Icon name="arrow" size={18} />
            </button>
          </div>
        </div>
      ) : (
        <div className="stack wv-step">
          <h2 id="wv-step-h" ref={head} tabIndex={-1}>{tr("Where this leaves you")}</h2>
          <p>{path.closing}</p>
          {Object.keys(answers).length > 0 && (
            <div className="stack-sm">
              <h3>{tr("Your reflections")}</h3>
              <ul className="wv-recap">
                {path.steps.map((st, i) => st.ask && answers[i] !== undefined && (
                  <li key={i}><span className="tiny muted">{pick(st.ask.q, lang)}</span><b className="small">{st.ask.choices[answers[i]!]!.label}</b></li>
                ))}
              </ul>
              <p className="tiny muted" style={{ margin: 0 }}>{tr("Only you can see this. It disappears when you leave the page.")}</p>
            </div>
          )}
          <h3>{tr("A small next step with PlantPath")}</h3>
          <div className="wv-links">
            {path.next.map((n) => (
              <Link key={n.href + n.label} href={n.href} className="wv-link">
                <span className="wv-ic"><Icon name={n.icon} size={18} /></span>
                <span><b className="small">{tr(n.label)}</b><br /><span className="tiny muted">{n.hint}</span></span>
                <Icon name="chev" size={16} />
              </Link>
            ))}
          </div>
          <div className="stack-sm">
            <h3>{tr("Or walk another path")}</h3>
            <div className="chips wrap">
              {others.map((p) => <button key={p.id} type="button" className="chip" onClick={() => onPick(p.id)}><Icon name={p.icon} size={16} /> {pick(p.title, lang)}</button>)}
            </div>
          </div>
          <div className="row">
            <button type="button" className="btn ghost sm" onClick={() => { setStep(0); setAnswers({}); }}><Icon name="refresh" size={16} /> {tr("Start this path again")}</button>
          </div>
        </div>
      )}
    </section>
  );
}

export default function WhyVeganPage() {
  const tr = useT();
  const [lang, setLang] = useLang();
  const open = useSyncExternalStore(subscribeHash, readHash, () => "");
  const [scope, setScope] = useState<"world" | "india">("india");
  const path = PATHS.find((p) => p.id === open);

  // Bring a linked path (/why-vegan#heart) into view once, after the hash is read on the client.
  const linked = useRef(false);
  useEffect(() => {
    if (linked.current || !open) return;
    linked.current = true;
    document.getElementById("journey")?.scrollIntoView({ block: "start" });
  }, [open]);

  const choose = (id: string) => {
    linked.current = true;
    setHash(id);
    requestAnimationFrame(() => {
      const el = document.getElementById("journey");
      el?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      el?.querySelector<HTMLElement>("#wv-step-h")?.focus({ preventScroll: true });
    });
  };
  // In-page links scroll without touching the hash, which holds the open path.
  const jump = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const facts = GROUND.filter((f) => f.scope === scope);
  const usedSources = Object.keys(SOURCES) as SourceId[];

  return (
    <div className="wv">
      <header className="wv-bar">
        <Link href="/" className="brand"><img src="/icon.svg" alt="" /> PlantPath</Link>
        <div className="seg" role="group" aria-label={tr("Language")}>
          {LANGS.map((l) => (
            <button key={l.code} type="button" aria-pressed={lang === l.code} lang={l.code} onClick={() => setLang(l.code)}>{l.native}</button>
          ))}
        </div>
      </header>

      <main className="wv-main" id="main">
        <section className="wv-hero">
          <p className="badge green"><Icon name="sprout" size={14} /> {tr("No sign-up. About 3 minutes a path.")}</p>
          <h1>{tr("Why plant-based? Find your own way in.")}</h1>
          <p className="wv-lead muted">{tr("People come to plant-based eating for different reasons. Here’s what veganism is, what is happening on the ground, and four gentle paths to explore it. No pressure and no judgement: take what’s useful.")}</p>
          <div className="row">
            <a href="#paths" className="btn" onClick={jump("paths")}>{tr("Choose a path")} <Icon name="arrow" size={18} /></a>
            <a href="#what" className="btn secondary" onClick={jump("what")}>{tr("What is veganism?")}</a>
          </div>
        </section>

        <section id="what" className="wv-sec grid-2" aria-labelledby="what-h">
          <div className="stack">
            <h2 id="what-h">{tr("What is veganism?")}</h2>
            <blockquote className="wv-quote">
              <p>“{WHAT_IS.quote}”</p>
              <cite className="tiny muted"><a href={SOURCES[WHAT_IS.source].url} target="_blank" rel="noopener noreferrer">{SOURCES[WHAT_IS.source].title}</a></cite>
            </blockquote>
          </div>
          <ul className="card flat wv-points">
            {WHAT_IS.points.map((p) => <li key={p}><Icon name="check" size={18} /> <span>{p}</span></li>)}
          </ul>
        </section>

        <section className="wv-sec" aria-labelledby="ground-h">
          <div className="row between" style={{ marginBottom: 14 }}>
            <div>
              <h2 id="ground-h">{tr("What’s happening on the ground")}</h2>
              <p className="small muted" style={{ marginTop: 4 }}>{tr("A few numbers, each with its source and date. Tap a source to check it yourself.")}</p>
            </div>
            <div className="seg" role="group" aria-label={tr("Show figures for")}>
              <button type="button" aria-pressed={scope === "india"} onClick={() => setScope("india")}>{tr("India")}</button>
              <button type="button" aria-pressed={scope === "world"} onClick={() => setScope("world")}>{tr("World")}</button>
            </div>
          </div>
          <div className="wv-facts" aria-live="polite">
            {facts.map((f) => (
              <figure key={f.value + f.source} className="card wv-factcard">
                <b>{f.value}</b>
                <figcaption className="small">{f.label}</figcaption>
                <a className="tiny muted" href={SOURCES[f.source].url} target="_blank" rel="noopener noreferrer">{SOURCES[f.source].title} · {SOURCES[f.source].date}</a>
              </figure>
            ))}
          </div>
        </section>

        <section id="paths" className="wv-sec" aria-labelledby="paths-h">
          <h2 id="paths-h">{tr("Four paths in")}</h2>
          <p className="small muted" style={{ margin: "4px 0 14px" }}>{tr("Pick the one that speaks to you. Each is a few short steps with a question or two along the way.")}</p>
          <div className="wv-paths">
            {PATHS.map((p, i) => (
              <button key={p.id} type="button" className={`wv-path ${p.tone}`} aria-pressed={open === p.id} onClick={() => choose(p.id)}>
                <span className="row between" style={{ width: "100%" }}>
                  <span className="wv-ic"><Icon name={p.icon} size={20} /></span>
                  <span className="tiny muted">{i + 1} · {tr("{n} steps", { n: p.steps.length })}</span>
                </span>
                <b>{pick(p.title, lang)}</b>
                <span className="small muted">{pick(p.tagline, lang)}</span>
                <span className="wv-go small">{open === p.id ? tr("You’re on this path") : tr("Start")} <Icon name="arrow" size={16} /></span>
              </button>
            ))}
          </div>
          {path && <Journey key={path.id} path={path} onClose={() => setHash("")} onPick={choose} />}
        </section>

        <section className="wv-sec" aria-labelledby="help-h">
          <h2 id="help-h">{tr("How PlantPath can help")}</h2>
          <p className="small muted" style={{ margin: "4px 0 14px" }}>{tr("PlantPath is a practical companion for plant-based Indian cooking. When you’re ready to try, it takes the guesswork out.")}</p>
          <div className="wv-links grid">
            {HELPS.map((h) => (
              <Link key={h.href} href={h.href} className="wv-link">
                <span className="wv-ic"><Icon name={h.icon} size={18} /></span>
                <span><b className="small">{tr(h.label)}</b><br /><span className="tiny muted">{h.hint}</span></span>
                <Icon name="chev" size={16} />
              </Link>
            ))}
          </div>
          <div className="card warm stack-sm" style={{ marginTop: 18 }}>
            <h3>{tr("Pick one small first step")}</h3>
            <ul className="wv-points">
              {FIRST_STEPS.map((s) => <li key={s}><Icon name="leaf" size={18} /> <span>{s}</span></li>)}
            </ul>
            <div className="row"><Link href="/" className="btn">{tr("Start with PlantPath")} <Icon name="arrow" size={18} /></Link></div>
          </div>
        </section>

        <section className="wv-sec" aria-labelledby="src-h">
          <details className="wv-sources">
            <summary><h2 id="src-h" style={{ display: "inline", fontSize: 16 }}>{tr("All sources")}</h2></summary>
            <ol className="small">
              {usedSources.map((id) => <li key={id}><a href={SOURCES[id].url} target="_blank" rel="noopener noreferrer">{SOURCES[id].title}</a> <span className="muted">({SOURCES[id].date})</span></li>)}
            </ol>
          </details>
          <p className="review-banner" style={{ marginTop: 12 }}>{tr("This page is pending review. Figures are the latest we could verify as of December 2026; check the sources for updates. Explanations and answer choices are in English for now.")}</p>
          <p className="tiny muted" style={{ marginTop: 10 }}>{tr("Educational information, not medical advice. For anything personal, ask a doctor or dietitian.")}</p>
        </section>
      </main>
    </div>
  );
}
