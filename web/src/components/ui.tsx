"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Icon from "./Icon";
import type { ApiError } from "@/lib/api";
import { useT } from "@/lib/i18n";

/* ---------------- Callout (safety / info / warning) ---------------- */
export function Callout({ kind = "info", title, children }: { kind?: "info" | "safety" | "warn" | "danger"; title?: string; children: ReactNode }) {
  const icon = kind === "safety" ? "shield" : kind === "info" ? "info" : "alert";
  return (
    <div className={`callout ${kind}`} role={kind === "danger" ? "alert" : "note"}>
      <Icon name={icon} />
      <div>{title && <strong>{title}</strong>}{children}</div>
    </div>
  );
}

/* ---------------- Nutrient progress ---------------- */
export function NutrientBar({ label, value, target, unit, planned, tone, source }: {
  label: string; value: number; target: number; unit: string; planned?: number; tone?: "mustard"; source?: string;
}) {
  const pct = target ? Math.min(100, (value / target) * 100) : 0;
  const ppct = target && planned ? Math.min(100, (planned / target) * 100) : 0;
  const v = unit === "kcal" || value >= 100 ? Math.round(value) : Math.round(value * 10) / 10;
  return (
    <div className={`nbar ${tone ?? ""}`}>
      <div className="lab">
        <span>{label}</span>
        <span className="num muted"><b style={{ color: "var(--charcoal)" }}>{v}</b> / {target} {unit}</span>
      </div>
      <div className="track" role="meter" aria-valuemin={0} aria-valuemax={target} aria-valuenow={v}
        aria-label={`${label}: ${v} of ${target} ${unit} logged`} title={source}>
        {ppct > 0 && <div className="planned" style={{ width: `${ppct}%` }} />}
        <div className="fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* ---------------- Serving stepper ---------------- */
export function ServingStepper({ value, onChange, min = 1, max = 20, step = 1, label = "servings" }: {
  value: number; onChange: (n: number) => void; min?: number; max?: number; step?: number; label?: string;
}) {
  const tr = useT();
  return (
    <div className="stepper" role="group" aria-label={`${tr("Adjust")} ${tr(label)}`}>
      <button type="button" onClick={() => onChange(Math.max(min, +(value - step).toFixed(2)))} disabled={value <= min} aria-label={`${tr("Fewer")} ${tr(label)}`}><Icon name="minus" /></button>
      <output aria-live="polite" data-cook={tr("Cook")}>{value} <span className="small muted">{tr(label === "servings" ? (value === 1 ? "serving" : "servings") : label)}</span></output>
      <button type="button" onClick={() => onChange(Math.min(max, +(value + step).toFixed(2)))} disabled={value >= max} aria-label={`${tr("More")} ${tr(label)}`}><Icon name="plus" /></button>
    </div>
  );
}

/* ---------------- Data provenance badge ---------------- */
export function SourceBadge({ confidence, incomplete, sources }: { confidence: string; incomplete?: string[]; sources?: string[] }) {
  return (
    <span className="row" style={{ gap: 6 }}>
      <span className={`badge ${confidence === "low" ? "mustard" : "outline"}`} title={sources?.join(", ")}>
        Estimate · {confidence} confidence
      </span>
      {incomplete && incomplete.length > 0 && <span className="badge mustard"><Icon name="alert" size={13} /> Incomplete data</span>}
    </span>
  );
}

/* ---------------- Sheet (bottom sheet on mobile, dialog on desktop) ---------------- */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus(); };
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <div className="sheet-head"><h2>{title}</h2><button className="iconbtn" onClick={onClose} aria-label="Close"><Icon name="x" /></button></div>
        {children}
      </div>
    </div>
  );
}

/* ---------------- States ---------------- */
export function Skeleton({ h = 80, w = "100%" }: { h?: number; w?: number | string }) {
  return <div className="skel" style={{ height: h, width: w }} aria-hidden />;
}

export function LoadingBlock({ rows = 3 }: { rows?: number }) {
  return <div className="stack" aria-busy="true" aria-label="Loading">{Array.from({ length: rows }).map((_, i) => <Skeleton key={i} h={i === 0 ? 120 : 76} />)}</div>;
}

export function ErrorState({ error, onRetry }: { error: ApiError | Error; onRetry?: () => void }) {
  const tr = useT();
  if ((error as ApiError).status === 404) {
    return (
      <div className="empty" role="alert">
        <Icon name="search" size={30} />
        <h3>{tr("We couldn’t find that")}</h3>
        <p className="muted small">{tr("It may have been removed, or the link is out of date.")}</p>
        <Link className="btn secondary" href="/">{tr("Back to Home")}</Link>
      </div>
    );
  }
  return (
    <div className="empty" role="alert">
      <Icon name="wifi" size={30} />
      <h3>{tr("We couldn’t load this")}</h3>
      <p className="muted small">{error.message}</p>
      {onRetry && <button className="btn secondary" onClick={onRetry}><Icon name="refresh" /> {tr("Try again")}</button>}
    </div>
  );
}

export function Empty({ icon = "leaf", title, children, action }: { icon?: string; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <Icon name={icon} size={30} stroke="var(--leaf)" />
      <h3>{title}</h3>
      {children && <p className="muted small" style={{ maxWidth: 420 }}>{children}</p>}
      {action}
    </div>
  );
}

/* ---------------- Toast ---------------- */
const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((m: string) => {
    setMsg(m);
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setMsg(null), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div aria-live="polite">{msg && <div className="toast">{msg}</div>}</div>
    </ToastCtx.Provider>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="btn ghost sm" style={{ marginLeft: -10, marginBottom: 6 }}><Icon name="back" size={18} /> {children}</Link>;
}

export function ReviewNote() {
  const tr = useT();
  return <p className="review-banner">{tr("Nutrition content is educational and pending review by a qualified nutritionist. Values are estimates.")}</p>;
}
