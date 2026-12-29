"use client";
import Link from "next/link";
import { useState } from "react";
import Icon from "./Icon";
import LogChoiceSheet, { LevelPicker } from "./LogChoiceSheet";
import { Callout, Sheet, useToast } from "./ui";
import { api } from "@/lib/api";
import { DIR_ICON, DIR_LABEL, LEVELS, LEVEL_LABEL, type Dir, type Direction, type PlantLevel } from "@/lib/direction";
import { SLOT_LABEL, dayLabel } from "@/lib/format";
import { LOCALE, useLang, useT } from "@/lib/i18n";

const HEAD: Record<Dir, string> = { forward: "You’re moving forward", steady: "Holding your direction", back: "A step back from your usual" };
const SINCE: Record<Dir, string> = {
  forward: "Since you began: more plant-based than your starting point.",
  steady: "Since you began: close to your starting point.",
  back: "Since you began: less plant-based than your starting point.",
};
const SHORT_LIST = 6;

export function DirBadge({ dir }: { dir: Dir }) {
  const tr = useT();
  return <span className={`dirbadge ${dir}`}><Icon name={DIR_ICON[dir]} size={14} /> {tr(DIR_LABEL[dir])}</span>;
}

/** This week against the person's own usual. `detail` adds the mix and each recent choice (Progress page). */
export default function DirectionCard({ data, onChanged, detail = false }: { data: Direction; onChanged: () => void; detail?: boolean }) {
  const tr = useT();
  const [lang] = useLang();
  const toast = useToast();
  const [sheet, setSheet] = useState<null | "log" | "start">(null);
  const [all, setAll] = useState(false);
  const done = () => { setSheet(null); onChanged(); };

  const title = data.state === "no-baseline" ? "Start from where you are" : data.trend ? HEAD[data.trend] : "Your direction is taking shape";
  let text: string;
  if (data.state === "no-baseline") text = tr("Tell us your honest starting point, and we’ll show which way your choices are moving. There’s no 100% to reach.");
  else if (data.state === "early") text = tr(data.needed === 1 ? "Log 1 more choice this week to see which way it’s moving." : "Log {n} more choices this week to see which way it’s moving.", { n: data.needed });
  else if (data.trend === "forward") text = tr(data.basis === "start" ? "This week leans more plant-based than where you started." : "This week leans more plant-based than your usual.");
  else if (data.trend === "back") text = tr("It happens, and you logged it openly. One small swap can turn the direction again.");
  else text = tr(data.ifPlant === "forward" ? "This week is close to your usual. One small swap is enough to lean it forward." : "This week is close to your usual.");

  async function remove(id: number) {
    try { await api(`/logs/${id}`, { method: "DELETE" }); onChanged(); } catch (e) { toast((e as Error).message); }
  }

  const rows = all ? data.recent : data.recent.slice(0, SHORT_LIST);
  return (
    <section className="card direction" aria-labelledby="direction-h">
      <div className="dir-top">
        <span className={`dir-arrow ${data.trend ?? "none"}`}><Icon name={data.trend ? DIR_ICON[data.trend] : "sprout"} size={30} /></span>
        <div className="stack-sm" style={{ gap: 4 }}>
          <p className="eyebrow">{tr("Your direction")}</p>
          <h2 id="direction-h">{tr(title)}</h2>
          <p className="small">{text}</p>
          {data.state === "ready" && !!data.keeping && <p className="small muted">{tr("{a} of {b} choices this week matched or moved past your usual.", { a: data.keeping, b: data.choices })}</p>}
          {detail && data.sinceStart && <p className="small muted">{tr(SINCE[data.sinceStart])}</p>}
        </div>
        <div className="dir-acts">
          {data.state === "no-baseline" && <button className="btn sm" onClick={() => setSheet("start")}>{tr("Set my starting point")}</button>}
          <button className={`btn sm ${data.state === "no-baseline" ? "secondary" : ""}`} onClick={() => setSheet("log")}><Icon name="plus" size={16} /> {tr("Log a choice")}</button>
          {!detail && data.choices > 0 && <Link href="/progress" className="btn sm ghost">{tr("See details")}</Link>}
        </div>
      </div>

      {detail && data.choices > 0 && (
        <>
          <div className="row" style={{ gap: 6 }} aria-label={tr("This week’s choices")}>
            {LEVELS.filter((l) => data.mix[l.value] > 0).map((l) => <span key={l.value} className="badge outline"><b className="tnum">{data.mix[l.value]}</b> {tr(l.label)}</span>)}
          </div>
          <ul className="dir-list">
            {rows.map((r) => (
              <li key={r.id}>
                <span><b className="small">{r.label}</b><br /><span className="tiny muted">{dayLabel(r.date, { weekday: "short", day: "numeric", month: "short" }, LOCALE[lang])} · {tr(SLOT_LABEL[r.slot])} · {tr(r.plantLevel ? LEVEL_LABEL[r.plantLevel] : "Not fully plant-based")}</span></span>
                {r.direction ? <DirBadge dir={r.direction} /> : <span />}
                <button className="more" onClick={() => remove(r.id)} aria-label={`${tr("Remove")}: ${r.label}`} title={tr("Remove")}><Icon name="trash" size={17} /></button>
              </li>
            ))}
          </ul>
          {data.recent.length > SHORT_LIST && <button className="btn sm ghost" style={{ justifySelf: "start" }} aria-expanded={all} onClick={() => setAll(!all)}>{all ? tr("Show fewer") : tr("Show all {n}", { n: data.recent.length })}</button>}
        </>
      )}
      {detail && (
        <p className="tiny muted">
          {tr("Arrows compare the last 7 days with your own usual: the 4 weeks before, or your starting point until there’s enough to go on. They only know what you log, so partly plant-based meals are worth logging too.")}
          {data.state !== "no-baseline" && <> <button className="linkbtn" onClick={() => setSheet("start")}>{tr(data.startLevel ? "Change my starting point" : "Set my starting point")}</button></>}
        </p>
      )}

      {sheet === "log" && <LogChoiceSheet onClose={() => setSheet(null)} onDone={done} />}
      {sheet === "start" && <StartSheet current={data.startLevel} onClose={() => setSheet(null)} onDone={done} />}
    </section>
  );
}

function StartSheet({ current, onClose, onDone }: { current: PlantLevel | null; onClose: () => void; onDone: () => void }) {
  const tr = useT();
  const toast = useToast();
  const [level, setLevel] = useState<PlantLevel | null>(current);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await api("/me/settings", { method: "PUT", body: { startLevel: level } });
      toast(tr("Starting point saved"));
      onDone();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  return (
    <Sheet title={tr("Your starting point")} onClose={onClose}>
      <form className="stack" onSubmit={save}>
        <p className="muted small">{tr("Only you see this. The honest answer is the useful one: it’s what your progress is measured from.")}</p>
        <LevelPicker value={level} onChange={setLevel} start />
        {err && <Callout kind="danger">{err}</Callout>}
        <button className="btn" disabled={busy || !level}>{tr("Save")}</button>
      </form>
    </Sheet>
  );
}
