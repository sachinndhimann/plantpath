"use client";
import Link from "next/link";
import { ErrorState, LoadingBlock } from "@/components/ui";
import { useApi } from "@/lib/api";
import type { PrivacyNotice } from "@/lib/types";

export default function PrivacyPage() {
  const { data: n, error, loading, reload } = useApi<PrivacyNotice>("/privacy");
  return (
    <div className="onb" style={{ paddingBottom: 48 }}>
      <div className="row" style={{ gap: 10, marginBottom: 12 }}><img src="/icon.svg" alt="" width={28} height={28} /><b className="brand-word">PlantPath</b></div>
      {error && !n && <ErrorState error={error} onRetry={reload} />}
      {loading && !n && <LoadingBlock rows={4} />}
      {n && (
        <div className="stack">
          <h1>Privacy notice</h1>
          <p className="tiny muted">Version {n.version}. Written in plain language for people in India, in line with the Digital Personal Data Protection Act, 2023.</p>

          <section className="stack-sm"><h2>What we collect</h2>
            <ul className="stack-sm" style={{ paddingLeft: 18, margin: 0 }}>{n.collect.map((c) => <li key={c.what}><b>{c.what}.</b> {c.detail}</li>)}</ul>
          </section>

          <section className="stack-sm"><h2>Why</h2>
            <ul style={{ paddingLeft: 18, margin: 0 }}>{n.why.map((w) => <li key={w}>{w}</li>)}</ul>
          </section>

          <section className="stack-sm"><h2>Sensitive information</h2><p>{n.health}</p></section>

          <section className="stack-sm"><h2>What we don&apos;t do</h2>
            <ul style={{ paddingLeft: 18, margin: 0 }}>{n.notDoing.map((w) => <li key={w}>{w}</li>)}</ul>
          </section>

          <section className="stack-sm"><h2>Who helps us run PlantPath</h2>
            <ul style={{ paddingLeft: 18, margin: 0 }}>{n.processors.map((p) => <li key={p.name}><b>{p.name}</b>: {p.role}</li>)}</ul>
          </section>

          <section className="stack-sm"><h2>How long we keep it</h2><p>{n.keep}</p></section>

          <section className="stack-sm"><h2>Your rights</h2>
            <ul style={{ paddingLeft: 18, margin: 0 }}>{n.rights.map((r) => <li key={r}>{r}</li>)}</ul>
          </section>

          <section className="stack-sm"><h2>Age</h2><p>{n.children}</p></section>

          <section className="stack-sm"><h2>Contact</h2>
            <p>{n.contact ? <>Privacy requests and complaints: <a href={`mailto:${n.contact}`}>{n.contact}</a></> : "Contact details will be added before launch."}</p>
          </section>

          <p><Link href="/profile">Back to PlantPath</Link></p>
        </div>
      )}
    </div>
  );
}
