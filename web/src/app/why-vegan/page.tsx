"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import Icon from "@/components/Icon";
import { LANGS, LOCALE, useLang, useT } from "@/lib/i18n";
import {
  DAIRY_CHAIN, FIRST_STEPS, GROUND, HELPS, HERO_QUESTIONS, HOOK, PATHS, PER_SECOND, PROMISES, SINGER, SOURCES, SWAPS, TRIAL, WHAT_IS,
  pick, type GroundFact, type Path, type SourceId,
} from "@/lib/whyVegan";

/**
 * Standalone "Why plant-based?" page. Public (no sign-in), outside the app's tabs and menus,
 * reached from the app through a single link. The chosen path lives in the URL hash
 * (/why-vegan#heart) so a path can be shared directly.
 */

const reduced = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollTo = (el: Element | null | undefined) => el?.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });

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

/** Fade sections in as they scroll into view. */
function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".rv:not(.in)"));
    if (reduced() || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  });
}

function useVisible<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!("IntersectionObserver" in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

function CountUp({ f }: { f: GroundFact }) {
  const [ref, seen] = useVisible<HTMLElement>();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!seen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (reduced()) { setV(f.n); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 1200);
      setV(f.n * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, f.n]);
  return <b ref={ref} className="wv-num">{f.prefix}{v.toFixed(f.decimals ?? 0)}{f.suffix}</b>;
}

/** Animals slaughtered worldwide since the page opened, at the 2022 per-second rate. */
function LiveCounter() {
  const tr = useT();
  const [lang] = useLang();
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    const t0 = Date.now();
    const id = setInterval(() => setSecs((Date.now() - t0) / 1000), reduced() ? 1000 : 100);
    return () => clearInterval(id);
  }, []);
  const fmt = (n: number) => Math.floor(n).toLocaleString(LOCALE[lang]);
  const rows: [string, number][] = [["Chickens", PER_SECOND.chickens], ["Pigs", PER_SECOND.pigs], ["Cows", PER_SECOND.cows]];
  return (
    <div className="wv-live rv">
      <p className="wv-eyebrow light">{tr("Since you opened this page")}</p>
      <div className="wv-live-grid" aria-live="off">
        {rows.map(([k, r]) => (
          <div key={k}><b className="wv-num">{fmt(secs * r)}</b><span>{tr(k)}</span></div>
        ))}
      </div>
      <p className="tiny" style={{ opacity: .8 }}>
        {tr("Land animals slaughtered for meat worldwide in that time, at the 2022 rate.")}{" "}
        <a href={SOURCES[PER_SECOND.source].url} target="_blank" rel="noopener noreferrer">{SOURCES[PER_SECOND.source].title} ({SOURCES[PER_SECOND.source].date})</a>
      </p>
    </div>
  );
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

function Hook() {
  const tr = useT();
  const [lang] = useLang();
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<(boolean | undefined)[]>([]);
  const done = i >= HOOK.length;
  const cur = HOOK[i];
  const said = ans[i];
  const answer = (yes: boolean) => setAns((a) => { const n = [...a]; n[i] = yes; return n; });
  return (
    <section id="hook" className="wv-sec rv" aria-labelledby="hook-h">
      <div className="wv-hook">
        <p className="wv-eyebrow">{tr("Pause for 30 seconds")}</p>
        <h2 id="hook-h" className="sr-only">{tr("Three honest questions")}</h2>
        {!done && cur ? (
          <div key={i} className="wv-hook-q">
            <div className="wv-dots" aria-hidden="true">{HOOK.map((_, k) => <i key={k} className={k < i ? "done" : k === i ? "on" : ""} />)}</div>
            <p className="tiny muted">{tr("Question {n} of {t}", { n: i + 1, t: HOOK.length })}</p>
            <p className="wv-big">{pick(cur.q, lang)}</p>
            <div className="row wv-yesno">
              <button type="button" className="wv-yn" aria-pressed={said === true} onClick={() => answer(true)}>{tr("Yes")}</button>
              <button type="button" className="wv-yn" aria-pressed={said === false} onClick={() => answer(false)}>{tr("No")}</button>
            </div>
            <div aria-live="polite">
              {said !== undefined && (
                <div className="wv-hook-reply">
                  <p>{said ? cur.yes : cur.no}</p>
                  <button type="button" className="btn" onClick={() => setI(i + 1)}>{i === HOOK.length - 1 ? tr("See where this leads") : tr("Next question")} <Icon name="arrow" size={18} /></button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="wv-hook-q" key="end">
            <p className="wv-big">{ans[2] === false ? tr("Then let’s look at the reasons together. You decide.") : tr("You already care. This page is only about letting the plate catch up.")}</p>
            <div className="row">
              <button type="button" className="btn" onClick={() => scrollTo(document.getElementById("paths"))}>{tr("Choose a path")} <Icon name="arrow" size={18} /></button>
              <button type="button" className="btn ghost" onClick={() => { setI(0); setAns([]); }}><Icon name="refresh" size={16} /> {tr("Ask me again")}</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Journey({ path, onClose, onPick }: { path: Path; onClose: () => void; onPick: (id: string) => void }) {
  const tr = useT();
  const [lang] = useLang();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const head = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const total = path.steps.length;
  const done = step >= total;

  // Move focus to the new step's heading so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    head.current?.focus({ preventScroll: true });
    scrollTo(head.current?.closest("section"));
  }, [step]);

  const go = (n: number) => { setDir(n > step ? "fwd" : "back"); setStep(n); };
  const s = path.steps[step];
  const chosen = answers[step];
  const others = PATHS.filter((p) => p.id !== path.id);

  return (
    <section id="journey" className={`wv-journey th-${path.id}`} aria-labelledby="wv-step-h">
      <div className="wv-jhead">
        <div className="row between" style={{ flexWrap: "nowrap" }}>
          <span className="row" style={{ gap: 10, flexWrap: "nowrap" }}>
            <span className="wv-ic big"><Icon name={path.icon} size={20} /></span>
            <span><span className="tiny" style={{ opacity: .8 }}>{tr("Your path")}</span><br /><b>{pick(path.title, lang)}</b></span>
          </span>
          <button type="button" className="wv-close" onClick={onClose} aria-label={tr("Close path")}><Icon name="x" size={18} /></button>
        </div>
        <div className="wv-progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(step, total)} aria-label={tr("Progress through this path")}>
          {path.steps.map((_, i) => <i key={i} className={i < step ? "done" : i === step ? "on" : ""} />)}
        </div>
      </div>

      <div className="wv-jbody">
        {!done && s ? (
          <div className={`stack wv-step ${dir}`} key={step}>
            <p className="wv-eyebrow">{tr("Step {n} of {t}", { n: step + 1, t: total })}</p>
            <h2 id="wv-step-h" ref={head} tabIndex={-1}>{pick(s.title, lang)}</h2>
            {step === 0 && path.note && <p className="small wv-note"><Icon name="info" size={16} /> {path.note}</p>}
            {s.body.map((p) => <p key={p} className="wv-p">{p}</p>)}
            {s.insight && <p className="wv-insight">{pick(s.insight, lang)}</p>}
            {s.fact && (
              <figure className="wv-fact">
                <b className="wv-num">{s.fact.value}</b>
                <figcaption>{s.fact.label}</figcaption>
              </figure>
            )}
            {s.quote && (
              <blockquote className="wv-quote">
                <p>“{s.quote.text}”</p>
                <cite className="tiny muted">{s.quote.cite}</cite>
              </blockquote>
            )}
            <Cite ids={[...(s.fact ? [s.fact.source] : []), ...(s.sources ?? [])]} />

            {s.ask && (
              <fieldset className="wv-ask">
                <legend>{pick(s.ask.q, lang)}</legend>
                <div className="wv-choices">
                  {s.ask.choices.map((c, i) => (
                    <button key={c.label} type="button" className="wv-choice" aria-pressed={chosen === i}
                      onClick={() => setAnswers((a) => ({ ...a, [step]: i }))}>{c.label}</button>
                  ))}
                </div>
                <div aria-live="polite">
                  {chosen !== undefined && <p className="wv-reply"><Icon name="chat" size={16} /> {s.ask.choices[chosen]!.reply}</p>}
                </div>
              </fieldset>
            )}

            <div className="row between wv-nav">
              <button type="button" className="btn secondary" onClick={() => go(step - 1)} disabled={step === 0}><Icon name="back" size={18} /> {tr("Back")}</button>
              <button type="button" className="btn" onClick={() => go(step + 1)}>
                {step === total - 1 ? tr("Finish") : tr("Next")} <Icon name="arrow" size={18} />
              </button>
            </div>
          </div>
        ) : (
          <div className="stack wv-step fwd wv-end">
            <p className="wv-eyebrow">{tr("Path complete")}</p>
            <h2 id="wv-step-h" ref={head} tabIndex={-1} className="wv-closing">{pick(path.closing, lang)}</h2>
            {Object.keys(answers).length > 0 && (
              <div className="stack-sm">
                <h3>{tr("Your reflections")}</h3>
                <ul className="wv-recap">
                  {path.steps.map((st, i) => st.ask && answers[i] !== undefined && (
                    <li key={i}><span className="tiny muted">{pick(st.ask.q, lang)}</span><b className="small">{st.ask.choices[answers[i]!]!.label}</b></li>
                  ))}
                </ul>
                <p className="tiny muted" style={{ margin: 0 }}>{tr("Only you can see this. Nothing is saved or sent.")}</p>
              </div>
            )}
            <div className="wv-endcta">
              <b>{tr("Make it real. Choose one small first step.")}</b>
              <button type="button" className="btn mustard" onClick={() => scrollTo(document.getElementById("commit"))}>{tr("Choose my first step")} <Icon name="arrow" size={18} /></button>
            </div>
            <h3>{tr("Or go straight to")}</h3>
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
              <h3>{tr("Walk another path")}</h3>
              <div className="chips wrap">
                {others.map((p) => <button key={p.id} type="button" className="chip" onClick={() => onPick(p.id)}><Icon name={p.icon} size={16} /> {pick(p.title, lang)}</button>)}
              </div>
            </div>
            <div className="row">
              <button type="button" className="btn ghost sm" onClick={() => { setDir("back"); setStep(0); setAnswers({}); }}><Icon name="refresh" size={16} /> {tr("Start this path again")}</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function SwapCard() {
  const tr = useT();
  const [lang] = useLang();
  const [id, setId] = useState(SWAPS[0]!.id);
  const sw = SWAPS.find((x) => x.id === id) ?? SWAPS[0]!;
  return (
    <section id="swap" className="wv-panel warm" aria-labelledby="swap-h">
      <h2 id="swap-h" className="wv-h2">{tr("Find your first food swap")}</h2>
      <p className="small muted">{tr("Pick something you consume often, and we’ll suggest a simple first step.")}</p>
      <div className="wv-swaps" role="radiogroup" aria-label={tr("Something you consume often")}>
        {SWAPS.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={id === x.id} className="wv-swap" onClick={() => setId(x.id)}>
            <span className="wv-radio" aria-hidden="true" />{pick(x.label, lang)}
          </button>
        ))}
      </div>
      <div className="wv-swap-out" aria-live="polite" key={sw.id}>
        <span className="wv-swap-ic" aria-hidden="true"><Icon name={sw.id === "chai" ? "cup" : sw.id === "paneer" || sw.id === "sweets" ? "recipes" : "pot"} size={34} /></span>
        <span><b>{sw.title}</b><br /><span className="small muted">{sw.hint}</span></span>
      </div>
      <div className="row">
        <Link href="/plan" className="btn wv-dark">{tr("Build my 7-day plan")} <Icon name="arrow" size={18} /></Link>
        <Link href={sw.href} className="btn ghost">{tr("Show me how")}</Link>
      </div>
    </section>
  );
}

/** Peter Singer's case for animal liberation, in our own words, with the main objections. */
function Singer({ onThink }: { onThink: () => void }) {
  const tr = useT();
  const [lang] = useLang();
  const [chosen, setChosen] = useState<number>();
  return (
    <section id="singer" className="wv-sec rv" aria-labelledby="singer-h">
      <div className="wv-singer">
        <div className="wv-singer-top">
          <div className="stack-sm">
            <p className="wv-eyebrow">{pick(SINGER.eyebrow, lang)}</p>
            <h2 id="singer-h" className="wv-h2">{pick(SINGER.title, lang)}</h2>
            <p className="wv-p">{SINGER.lead}</p>
            <p className="wv-p small muted">{SINGER.origin}</p>
          </div>
          <blockquote className="wv-quote wv-singer-q">
            <p>“{SINGER.quote.text}”</p>
            <cite className="tiny muted">{SINGER.quote.cite}</cite>
          </blockquote>
        </div>

        <h3 className="wv-h3">{tr("The argument in six ideas")}</h3>
        <ol className="wv-ideas">
          {SINGER.ideas.map((x, i) => (
            <li key={x.icon}>
              <span className="wv-ic"><Icon name={x.icon} size={18} /></span>
              <span className="tiny muted wv-idea-n">0{i + 1}</span>
              <b>{pick(x.title, lang)}</b>
              <span className="small">{x.text}</span>
            </li>
          ))}
        </ol>

        <ol className="wv-years" aria-label={tr("Timeline")}>
          {SINGER.timeline.map((t) => <li key={t.year}><b className="wv-num">{t.year}</b><span className="small muted">{t.text}</span></li>)}
        </ol>

        <fieldset className="wv-ask">
          <legend>{tr("Try his test")}: {pick(SINGER.test.q, lang)}</legend>
          <div className="wv-choices">
            {SINGER.test.choices.map((c, i) => (
              <button key={c.label} type="button" className="wv-choice" aria-pressed={chosen === i} onClick={() => setChosen(i)}>{c.label}</button>
            ))}
          </div>
          <div aria-live="polite">
            {chosen !== undefined && <p className="wv-reply"><Icon name="chat" size={16} /> {SINGER.test.choices[chosen]!.reply}</p>}
          </div>
        </fieldset>

        <div className="card flat wv-push">
          <h3 className="wv-h3">{tr("Where others disagree")}</h3>
          <p className="small muted">{tr("Singer is influential, not unquestioned. Here are the main objections, so you can weigh them yourself.")}</p>
          <ul className="wv-push-list">
            {SINGER.pushback.map((x) => <li key={x.who}><b className="small">{x.who}</b><span className="small">{x.text}</span></li>)}
          </ul>
        </div>

        <p className="wv-insight">{SINGER.india}</p>

        <div className="row">
          <button type="button" className="btn wv-dark" onClick={onThink}>{tr("Walk the critical-thinking path")} <Icon name="arrow" size={18} /></button>
          <Link href="/myths" className="btn ghost">{tr("Read common objections")}</Link>
        </div>
        <Cite ids={SINGER.sources} />
      </div>
    </section>
  );
}

const STEP_KEY = "pp_wv_first_step";

function Commit() {
  const tr = useT();
  const [lang] = useLang();
  const [id, setId] = useState("");
  const [since, setSince] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STEP_KEY) || "null") as { id: string; at: string } | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved && FIRST_STEPS.some((s) => s.id === saved.id)) { setId(saved.id); setSince(saved.at); }
    } catch {}
  }, []);
  const chosen = FIRST_STEPS.find((s) => s.id === id);
  const choose = (sid: string) => {
    const at = new Date().toISOString();
    setId(sid); setSince(at); setCopied(false);
    try { localStorage.setItem(STEP_KEY, JSON.stringify({ id: sid, at })); } catch {}
  };
  const date = since ? new Date(since).toLocaleDateString(LOCALE[lang], { day: "numeric", month: "long" }) : "";
  const share = async () => {
    if (!chosen) return;
    const text = `${tr("My first plant-based step")}: ${pick(chosen.text, lang)}`;
    const url = `${location.origin}/why-vegan`;
    try {
      if (navigator.share) { await navigator.share({ title: "PlantPath", text, url }); return; }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setCopied(true);
    } catch {}
  };
  return (
    <section id="commit" className="wv-sec rv" aria-labelledby="commit-h">
      <div className="wv-commit">
        <div className="stack-sm">
          <p className="wv-eyebrow">{tr("Is it worth a shot?")}</p>
          <h2 id="commit-h" className="wv-h2">{tr("Try it for 7 days. Then decide.")}</h2>
        </div>
        <div className="wv-trial">
          <div className="card flat">
            <h3>{tr("What it costs you")}</h3>
            <ul className="wv-points">{TRIAL.costs.map((c) => <li key={c}><Icon name="minus" size={18} /> <span>{c}</span></li>)}</ul>
          </div>
          <div className="card tint">
            <h3>{tr("What you might find")}</h3>
            <ul className="wv-points">{TRIAL.gains.map((c) => <li key={c}><Icon name="plus" size={18} /> <span>{c}</span></li>)}</ul>
          </div>
        </div>

        <h3 style={{ marginTop: 8 }}>{tr("Choose your first step")}</h3>
        <div className="wv-steps-pick" role="radiogroup" aria-label={tr("Choose your first step")}>
          {FIRST_STEPS.map((s) => (
            <button key={s.id} type="button" role="radio" aria-checked={id === s.id} className="wv-pick" onClick={() => choose(s.id)}>
              <span className="wv-radio" aria-hidden="true">{id === s.id && <Icon name="check" size={14} />}</span>
              {pick(s.text, lang)}
            </button>
          ))}
        </div>

        <div aria-live="polite">
          {chosen && (
            <div className="wv-pledge" key={chosen.id}>
              <div className="wv-pledge-card">
                <span className="wv-pledge-mark"><img src="/icon.svg" alt="" /> PlantPath</span>
                <p className="wv-eyebrow light">{tr("My first step")}</p>
                <p className="wv-pledge-text">{pick(chosen.text, lang)}</p>
                {date && <p className="tiny" style={{ opacity: .85 }}>{tr("Starting {date}", { date })}</p>}
              </div>
              <div className="row">
                <Link href={chosen.href} className="btn">{tr("Start now in PlantPath")} <Icon name="arrow" size={18} /></Link>
                <button type="button" className="btn secondary" onClick={share}><Icon name="copy" size={16} /> {copied ? tr("Copied") : tr("Share")}</button>
              </div>
              <p className="tiny muted">{tr("Saved on this device only, so it’s here when you come back.")}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function WhyVeganPage() {
  const tr = useT();
  const [lang, setLang] = useLang();
  const open = useSyncExternalStore(subscribeHash, readHash, () => "");
  const [scope, setScope] = useState<"world" | "india">("india");
  const [qi, setQi] = useState(0);
  const path = PATHS.find((p) => p.id === open);
  useReveal();

  // Cycle the hero question.
  useEffect(() => {
    if (reduced()) return;
    const id = setInterval(() => setQi((i) => (i + 1) % HERO_QUESTIONS.length), 2800);
    return () => clearInterval(id);
  }, []);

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
      scrollTo(el);
      el?.querySelector<HTMLElement>("#wv-step-h")?.focus({ preventScroll: true });
    });
  };
  // In-page links scroll without touching the hash, which holds the open path.
  const jump = (id: string) => (e: MouseEvent) => { e.preventDefault(); scrollTo(document.getElementById(id)); };
  const facts = GROUND.filter((f) => f.scope === scope);

  return (
    <div className="wv">
      <header className="wv-bar">
        <Link href="/" className="wv-brand" aria-label={tr("Open PlantPath")}><img src="/icon.svg" alt="" /> <span>{tr("Why plant-based?")}</span></Link>
        <nav className="wv-nav-links" aria-label={tr("On this page")}>
          <a href="#what" onClick={jump("what")}>{tr("Overview")}</a>
          <a href="#ground" onClick={jump("ground")}>{tr("Facts")}</a>
          <a href="#paths" onClick={jump("paths")}>{tr("Explore the paths")}</a>
          <a href="#singer" onClick={jump("singer")}>{tr("Peter Singer")}</a>
          <a href="#commit" onClick={jump("commit")}>{tr("Get started")}</a>
        </nav>
        <div className="seg" role="group" aria-label={tr("Language")}>
          {LANGS.map((l) => (
            <button key={l.code} type="button" aria-pressed={lang === l.code} lang={l.code} onClick={() => setLang(l.code)}>{l.native}</button>
          ))}
        </div>
      </header>

      <section className="wv-hero" aria-labelledby="hero-h">
        <div className="wv-hero-img" aria-hidden="true"><img src="/why-vegan/hero.jpg" alt="" /></div>
        <div className="wv-hero-in">
          <h1 id="hero-h">{tr("Plant-based living, the Indian way")}</h1>
          <p className="wv-lead">{tr("You don’t have to change everything. Start with one honest question and one small step: a meal, an ingredient, or a habit. Then see how it feels.")}</p>
          <p className="wv-ask-rot">{tr("Ask yourself:")} <span key={qi} className="wv-rot">{pick(HERO_QUESTIONS[qi]!, lang)}</span></p>
          <div className="row">
            <a href="#swap" className="btn wv-dark" onClick={jump("swap")}>{tr("Find my first food swap")} <Icon name="arrow" size={18} /></a>
            <a href="#paths" className="btn secondary wv-outline" onClick={jump("paths")}>{tr("Explore the paths")}</a>
          </div>
        </div>
      </section>

      <ul className="wv-promises" aria-label={tr("What to expect")}>
        {PROMISES.map((p) => (
          <li key={p.icon}><span className="wv-pic"><Icon name={p.icon} size={30} /></span><span><b>{pick(p.title, lang)}</b><span className="small muted">{pick(p.hint, lang)}</span></span></li>
        ))}
      </ul>

      <main className="wv-main" id="main">
        <div id="what" className="wv-duo rv">
          <section className="wv-panel green" aria-labelledby="what-h">
            <h2 id="what-h" className="wv-h2">{tr("What is veganism?")}</h2>
            <p className="wv-p strong">{pick(WHAT_IS.lead, lang)}</p>
            <p className="wv-p">{tr("A way of living that seeks to avoid, as far as possible and practicable, the use of animals for food and other purposes.")} <a className="tiny muted" href={SOURCES[WHAT_IS.source].url} target="_blank" rel="noopener noreferrer">{tr("Source")}: {SOURCES[WHAT_IS.source].title}</a></p>
            <ul className="wv-points">
              {WHAT_IS.points.map((p) => <li key={p}><Icon name="check" size={18} /> <span className="small">{p}</span></li>)}
            </ul>
            <svg className="wv-sprig" viewBox="0 0 120 160" aria-hidden="true"><path d="M20 155C40 110 70 70 110 10" /><path d="M48 112c-18-4-28-16-30-30 16 2 28 12 30 30zM62 92c16-10 30-10 40-2-12 10-26 10-40 2zM70 76c-14-8-20-22-18-36 14 6 20 20 18 36zM86 52c14-10 26-10 32-4-10 10-22 10-32 4zM92 40c-8-12-8-24-2-32 8 8 8 20 2 32z" /></svg>
          </section>
          <SwapCard />
        </div>

        <section id="ground" className="wv-sec wv-band rv" aria-labelledby="ground-h">
          <div className="row between" style={{ marginBottom: 14, alignItems: "flex-end" }}>
            <div>
              <h2 id="ground-h" className="wv-h2">{tr("What’s happening on the ground?")}</h2>
              <p className="muted" style={{ marginTop: 6 }}>{tr("A quick look at the wider impact of our food choices. Each figure has its source and date.")}</p>
            </div>
            <div className="seg wv-seg" role="group" aria-label={tr("Show figures for")}>
              <button type="button" aria-pressed={scope === "india"} onClick={() => setScope("india")}>{tr("India")}</button>
              <button type="button" aria-pressed={scope === "world"} onClick={() => setScope("world")}>{tr("World")}</button>
            </div>
          </div>
          <div className="wv-stats" key={scope}>
            {facts.map((f) => (
              <figure key={f.label} className="wv-stat">
                <span className="wv-stat-ic"><Icon name={f.icon} size={34} /></span>
                <CountUp f={f} />
                <figcaption className="small">{f.label}</figcaption>
                <a className="tiny wv-src" href={SOURCES[f.source].url} target="_blank" rel="noopener noreferrer">{tr("Source")}: {SOURCES[f.source].title} ({SOURCES[f.source].date}) <Icon name="arrow" size={12} /></a>
              </figure>
            ))}
          </div>
          <LiveCounter />
        </section>

        <section className="wv-sec rv" aria-labelledby="milk-h">
          <p className="wv-eyebrow">{tr("The question about milk")}</p>
          <h2 id="milk-h" className="wv-h2">{tr("Where does she go when the milk stops?")}</h2>
          <p className="small muted" style={{ margin: "6px 0 16px", maxWidth: "62ch" }}>{tr("This is the usual pattern in commercial dairy, not a judgement on any farmer. Every household that buys milk is part of the same chain.")}</p>
          <ol className="wv-chain">
            {DAIRY_CHAIN.map((c, i) => (
              <li key={i} style={{ transitionDelay: `${i * 120}ms` }}>
                <span className="wv-chain-n">{i + 1}</span>
                <b>{pick(c.title, lang)}</b>
                <span className="small muted">{c.text}</span>
              </li>
            ))}
          </ol>
          <Cite ids={["stray2022", "apeda"]} />
        </section>

        <Hook />

        <section id="paths" className="wv-sec rv" aria-labelledby="paths-h">
          <h2 id="paths-h" className="wv-h2">{tr("Four paths to explore")}</h2>
          <p className="muted" style={{ margin: "6px 0 18px" }}>{tr("Different ways to look at the same question. Choose what speaks to you. Each is five short steps, about 3 minutes.")}</p>
          <div className="wv-paths">
            {PATHS.map((p, i) => (
              <button key={p.id} type="button" className={`wv-path th-${p.id}`} aria-pressed={open === p.id} onClick={() => choose(p.id)}>
                <span className="wv-path-img" aria-hidden="true"><img src={`/why-vegan/${p.id}.jpg`} alt="" loading="lazy" /><span className="wv-path-n">0{i + 1}</span></span>
                <span className="wv-path-body">
                  <b>{pick(p.title, lang)}</b>
                  <span className="small muted">{pick(p.audience, lang)}</span>
                  <span className="small">{pick(p.tagline, lang)}</span>
                  <span className="wv-go small">{open === p.id ? tr("You’re on this path") : tr("Begin")} <Icon name="arrow" size={18} /></span>
                </span>
              </button>
            ))}
          </div>
          {path && <Journey key={path.id} path={path} onClose={() => setHash("")} onPick={choose} />}
        </section>

        <Singer onThink={() => choose("think")} />

        <Commit />

        <section className="wv-sec rv" aria-labelledby="help-h">
          <p className="wv-eyebrow">{tr("How PlantPath can help")}</p>
          <h2 id="help-h" className="wv-h2">{tr("You bring the intention. We’ll handle the planning.")}</h2>
          <div className="wv-links grid" style={{ marginTop: 16 }}>
            {HELPS.map((h) => (
              <Link key={h.href} href={h.href} className="wv-link">
                <span className="wv-ic"><Icon name={h.icon} size={18} /></span>
                <span><b className="small">{tr(h.label)}</b><br /><span className="tiny muted">{h.hint}</span></span>
                <Icon name="chev" size={16} />
              </Link>
            ))}
          </div>
        </section>

        <section className="wv-sec" aria-labelledby="src-h">
          <details className="wv-sources">
            <summary><h2 id="src-h" style={{ display: "inline", fontSize: 16 }}>{tr("All sources")}</h2></summary>
            <ol className="small">
              {(Object.keys(SOURCES) as SourceId[]).map((id) => <li key={id}><a href={SOURCES[id].url} target="_blank" rel="noopener noreferrer">{SOURCES[id].title}</a> <span className="muted">({SOURCES[id].date})</span></li>)}
            </ol>
          </details>
          <p className="review-banner" style={{ marginTop: 12 }}>{tr("This page is pending review. Figures are the latest we could verify as of December 2026; check the sources for updates. Explanations and answer choices are in English for now.")}</p>
          <p className="tiny muted" style={{ marginTop: 10 }}>{tr("Educational information, not medical advice. For anything personal, ask a doctor or dietitian.")}</p>
        </section>
      </main>
    </div>
  );
}
