"use client";
import Link from "next/link";
import Icon from "./Icon";
import { LoadingBlock } from "./ui";
import { useApi } from "@/lib/api";
import { localISO } from "@/lib/format";
import { useT, useTS } from "@/lib/i18n";
import { drawWeekCard, toBlob } from "@/lib/shareCard";
import { useToast } from "./ui";

type Recap = {
  headline: string; wins: string[]; watch: { code: string; label: string; pct: number }[];
  suggestion: { nutrient: string | null; text: string }; loggedDays: number; enoughData: boolean; note: string;
};

/** The last seven days in plain words. Supportive, not scored. */
export default function WeekRecap() {
  const tr = useT();
  const ts = useTS();
  const { data } = useApi<Recap>(`/recap/week?end=${localISO()}`);
  const toast = useToast();

  async function share() {
    if (!data) return;
    const footer = tr("Eating well, the Indian plant-based way");
    const blob = await toBlob(drawWeekCard(data.headline, data.wins, footer));
    if (!blob) return;
    const file = new File([blob], "my-plantpath-week.png", { type: "image/png" });
    const text = `${data.headline}\n${data.wins.slice(0, 3).map((w) => `✓ ${w}`).join("\n")}`;
    try {
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
    } catch (e) { if ((e as Error).name === "AbortError") return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = file.name; a.click();
    URL.revokeObjectURL(url);
    toast(tr("Card saved. Attach it in WhatsApp."));
  }
  if (!data) return <section className="card"><LoadingBlock rows={2} /></section>;
  return (
    <section className="card stack-sm" aria-labelledby="recap-h">
      <div><span className="badge mustard">{tr("Your week in words")}</span><h2 id="recap-h" style={{ marginTop: 8 }}>{ts(data.headline)}</h2></div>
      {data.wins.length > 0 && (
        <ul className="stack-sm" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {data.wins.map((w) => <li key={w} className="row" style={{ gap: 8, flexWrap: "nowrap", alignItems: "flex-start" }}><Icon name="check" size={16} stroke="var(--leaf)" /><span className="small">{ts(w)}</span></li>)}
        </ul>
      )}
      {data.watch.length > 0 && (
        <p className="small"><b>{tr("May need attention:")}</b>{" "}
          {data.watch.map((w, i) => <span key={w.code}>{i > 0 && ", "}<Link href={`/nutrients/${w.code}`}>{w.label}</Link> ({tr("about {n}% of your estimate", { n: w.pct })})</span>)}.
        </p>
      )}
      <div className="card warm" style={{ boxShadow: "none" }}>
        <p className="small" style={{ margin: 0 }}><b>{tr("One thing to try:")}</b> {ts(data.suggestion.text)}{data.suggestion.nutrient && data.suggestion.nutrient !== "b12" ? <> <Link href={`/nutrients/${data.suggestion.nutrient}`}>{tr("Read more")}</Link></> : null}</p>
      </div>
      {data.enoughData && data.wins.length > 0 && (
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <button className="btn sm secondary" onClick={share}>{tr("Share my week")}</button>
          <a className="btn sm secondary" target="_blank" rel="noopener noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(`${data.headline}\n${data.wins.slice(0, 3).map((w) => `✓ ${w}`).join("\n")}`)}`}>{tr("Send on WhatsApp")}</a>
        </div>
      )}
      <p className="tiny muted">{ts(data.note)}</p>
    </section>
  );
}
