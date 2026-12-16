"use client";
import Link from "next/link";
import { useState } from "react";
import { useMe } from "@/components/AppShell";
import GoogleButton from "@/components/GoogleButton";
import Icon from "@/components/Icon";
import WidgetCard from "@/components/WidgetCard";
import { Callout, ErrorState, LoadingBlock, Sheet, useToast } from "@/components/ui";
import { api, clearApiCache, setGuest, useApi } from "@/lib/api";
import { LANGS, useLang, useT } from "@/lib/i18n";
import { disablePush, enablePush, pushSupported, type PushConfig } from "@/lib/push";
import type { Targets } from "@/lib/types";

const LABELS: Record<string, string> = { energy: "Energy", protein: "Protein", carbs: "Carbohydrate", fat: "Fat", fibre: "Fibre", iron: "Iron", calcium: "Calcium", zinc: "Zinc", b12: "Vitamin B12", vitd: "Vitamin D", ala: "Omega-3 ALA" };
const PACE: Record<string, string> = { explore: "Exploring plant meals", replace: "Replacing some meals", gradual: "Gradual transition", full: "Fully plant-based", maintain: "Keeping current pattern" };

export default function ProfilePage() {
  const { me, reload } = useMe();
  const toast = useToast();
  const tr = useT();
  const [lang, setLang] = useLang();
  const { data: targets, error, reload: reloadT, setData } = useApi<Targets>("/me/targets");
  const [editT, setEditT] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [withdraw, setWithdraw] = useState(false);
  const [exported, setExported] = useState<string | null>(null);
  const p = me?.profile;

  async function exportData() {
    const data = await api("/me/export");
    const text = JSON.stringify(data, null, 2);
    try {
      const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url; a.download = "plantpath-data.json"; a.click();
      URL.revokeObjectURL(url);
      toast("Your data was downloaded");
    } catch { setExported(text); }
  }
  async function deleteAll() {
    await api(withdraw ? "/me/consent/withdraw" : "/me", { method: withdraw ? "POST" : "DELETE" });
    try { localStorage.clear(); } catch {}
    toast(withdraw ? "Consent withdrawn and your data deleted" : "All your data was deleted");
    window.location.href = "/signin";
  }
  async function signOut() {
    await api("/auth/logout", { method: "POST" });
    setGuest(false);
    clearApiCache();
    window.location.href = "/signin";
  }
  const { data: pushCfg, reload: reloadPush } = useApi<PushConfig>("/push/config");
  async function toggleNotif(on: boolean) {
    try {
      if (on) await enablePush(pushCfg ?? { enabled: false, publicKey: null, devices: 0 });
      else await disablePush();
      toast(on ? "Reminders are on" : "Reminders are off");
    } catch (e) { toast((e as Error).message); }
    reload();
    reloadPush();
  }
  async function saveReminder(patch: { remindersTime?: string; weeklyRecap?: boolean }) {
    await api("/me/settings", { method: "PUT", body: patch });
    reload();
  }
  async function testPush() {
    try { await api("/push/test", { method: "POST" }); toast("Test sent. It should arrive in a few seconds."); } catch (e) { toast((e as Error).message); }
  }

  return (
    <div style={{ maxWidth: 820 }}>
      <div className="page-head"><div><h1>Profile &amp; data</h1><p className="muted">You&apos;re in control of what PlantPath knows.</p></div></div>
      <div className="stack">
        <section className="card stack-sm" aria-labelledby="acct">
          <h2 id="acct">Account</h2>
          {me?.account ? (
            <div className="row between">
              <div className="row" style={{ flexWrap: "nowrap" }}>
                {me.account.picture && <img src={me.account.picture} alt="" width={44} height={44} style={{ borderRadius: "50%" }} referrerPolicy="no-referrer" />}
                <div><b>{me.account.name ?? "Signed in"}</b><div className="small muted">{me.account.email} · Google</div></div>
              </div>
              <button className="btn sm secondary" onClick={signOut}>Sign out</button>
            </div>
          ) : (
            <>
              <p className="small muted">You&apos;re using PlantPath as a guest, so your data lives only in this browser. Sign in with Google to keep it and use it on your phone and computer.</p>
              <GoogleButton text="signin_with" onSignedIn={async (r) => { await reload(); toast(r.migratedGuestData ? "Signed in. Your plan and logs moved to your account." : "Signed in"); }} />
            </>
          )}
        </section>
        <section className="card stack-sm" aria-labelledby="plan-h">
          <div className="row between">
            <div><h2 id="plan-h">Your plan</h2><p className="small muted" style={{ margin: 0 }}>{me?.plan === "pro" ? "PlantPath Pro. Thank you for supporting PlantPath." : "Free. Everything you need to eat well, including all safety notes."}</p></div>
            <Link href="/pricing" className="btn sm secondary"><Icon name="sprout" size={16} /> {me?.plan === "pro" ? "Manage" : "See Pro"}</Link>
          </div>
        </section>
        {p ? (
          <section className="card stack-sm">
            <div className="row between"><h2>Your profile</h2><Link href="/onboarding" className="btn sm secondary"><Icon name="edit" size={16} /> Edit</Link></div>
            <dl className="kv" style={{ margin: 0 }}>
              <div><dt className="tiny muted">Eating pattern</dt><dd style={{ margin: 0 }}><b style={{ fontSize: 15 }}>{p.diet}</b></dd></div>
              <div><dt className="tiny muted">Pace</dt><dd style={{ margin: 0 }}><b style={{ fontSize: 15 }}>{PACE[p.pace]}</b></dd></div>
              <div><dt className="tiny muted">Meals a day</dt><dd style={{ margin: 0 }}><b style={{ fontSize: 15 }}>{p.mealsPerDay}</b></dd></div>
              <div><dt className="tiny muted">Cooking for</dt><dd style={{ margin: 0 }}><b style={{ fontSize: 15 }}>{p.household}</b></dd></div>
              <div><dt className="tiny muted">Allergies</dt><dd style={{ margin: 0 }}><b style={{ fontSize: 15 }}>{p.allergies.length ? p.allergies.join(", ") : "None set"}</b></dd></div>
              <div><dt className="tiny muted">Weight</dt><dd style={{ margin: 0 }}><b style={{ fontSize: 15 }}>{p.weightKg ? `${p.weightKg} kg` : "Not shared"}</b></dd></div>
            </dl>
          </section>
        ) : <Callout kind="info">No profile yet. <Link href="/onboarding">Set one up</Link></Callout>}

        <section className="card stack-sm">
          <div className="row between"><h2>Daily targets</h2><button className="btn sm secondary" onClick={() => setEditT(true)} disabled={!targets}><Icon name="edit" size={16} /> Adjust</button></div>
          <p className="small muted">Every target shows where it comes from. Change any of them, for example to match advice from your dietitian.</p>
          {error && <ErrorState error={error} onRetry={reloadT} />}
          {!targets && !error && <LoadingBlock rows={1} />}
          {targets && (
            <table className="ntable"><tbody>{Object.entries(targets).map(([k, t]) => (
              <tr key={k}><td>{LABELS[k]}<div className="tiny muted">{t.source}</div></td><td className="num">{t.value} {t.unit}</td></tr>
            ))}</tbody></table>
          )}
        </section>

        <section className="card stack-sm" aria-labelledby="lang-h">
          <h2 id="lang-h">{tr("Language")}</h2>
          <div className="chips wrap" role="radiogroup" aria-label={tr("Language")}>
            {LANGS.map((l) => (
              <button key={l.code} role="radio" aria-checked={lang === l.code} aria-pressed={lang === l.code} className="chip" onClick={() => setLang(l.code)} lang={l.code}>{l.native}</button>
            ))}
          </div>
          <p className="small muted">{tr("Main screens are translated. Recipe text, safety notes, consent and the privacy notice stay in English for now. Translations are pending review by a native speaker.")}</p>
        </section>

        <section className="card stack-sm">
          <h2>Reminders</h2>
          <label className="row between" style={{ flexWrap: "nowrap" }}>
            <span><b>Gentle reminders</b><br /><span className="small muted">Off unless you turn them on. On iPhone, add PlantPath to your Home Screen first (iOS 16.4 or later).</span></span>
            <input type="checkbox" checked={!!me?.settings.notifications} onChange={(e) => toggleNotif(e.target.checked)} disabled={pushCfg ? !pushCfg.enabled : false} style={{ width: 24, height: 24, minWidth: 24, flex: "none", accentColor: "var(--leaf)" }} aria-label="Reminders" />
          </label>
          {pushCfg && !pushCfg.enabled && <p className="tiny muted">Reminders aren&apos;t switched on for this site yet.</p>}
          {!pushSupported() && <p className="tiny muted">This browser can&apos;t receive reminders.</p>}
          {me?.settings.notifications && (
            <div className="stack-sm">
              <label className="row between" style={{ flexWrap: "nowrap" }}>
                <span className="small"><b>Daily nudge at</b><br /><span className="muted">Sent only if you haven&apos;t logged anything yet that day.</span></span>
                <input className="input" type="time" style={{ width: 130 }} defaultValue={me.settings.remindersTime || "20:00"} onBlur={(e) => e.target.value && saveReminder({ remindersTime: e.target.value })} aria-label="Daily reminder time" />
              </label>
              <label className="row between" style={{ flexWrap: "nowrap" }}>
                <span className="small"><b>Sunday evening recap</b><br /><span className="muted">A note at 7 pm that your week in words is ready.</span></span>
                <input type="checkbox" checked={!!me.settings.weeklyRecap} onChange={(e) => saveReminder({ weeklyRecap: e.target.checked })} style={{ width: 24, height: 24, accentColor: "var(--leaf)" }} aria-label="Sunday recap reminder" />
              </label>
              <button className="btn sm secondary" style={{ justifySelf: "start" }} onClick={testPush}>Send me a test</button>
            </div>
          )}
        </section>

        <WidgetCard />

        <section className="card stack-sm">
          <h2>Your data</h2>
          <p className="small muted">Your profile, plan, logs, pantry, recipes and supplements are stored to personalise PlantPath. We don&apos;t sell data or show it to brands. Sponsored products are always labelled.</p>
          {p?.consentAt && <p className="tiny muted">Consent given {new Date(p.consentAt).toLocaleDateString("en-IN")}{p.consentVersion ? ` (privacy notice ${p.consentVersion})` : ""}. <Link href="/privacy">Read the privacy notice</Link>{me?.privacy?.contact && <> · Privacy requests: <a href={`mailto:${me.privacy.contact}`}>{me.privacy.contact}</a></>}</p>}
          <div className="row">
            <button className="btn secondary" onClick={exportData}><Icon name="copy" size={18} /> Export my data</button>
            <button className="btn danger" onClick={() => { setWithdraw(false); setConfirmDel(true); }}><Icon name="trash" size={18} /> Delete everything</button>
            <button className="btn secondary" onClick={() => { setWithdraw(true); setConfirmDel(true); }}>Withdraw consent</button>
          </div>
          {exported && <textarea className="input" readOnly rows={8} value={exported} aria-label="Exported data" onFocus={(e) => e.currentTarget.select()} />}
        </section>

        <Callout kind="safety" title="About PlantPath's nutrition information">
          It&apos;s educational and doesn&apos;t diagnose, treat or prescribe. Values are estimates from food tables and labels, pending review by a qualified nutritionist. <Link href="/nutrients">Read the nutrient guide</Link>
        </Callout>
      </div>

      {editT && targets && <TargetsSheet targets={targets} onClose={() => setEditT(false)} onSaved={(t) => { setData(t); setEditT(false); toast("Targets updated"); }} />}
      {confirmDel && (
        <Sheet title={withdraw ? "Withdraw consent?" : "Delete all your data?"} onClose={() => setConfirmDel(false)}>
          <div className="stack">
            <p>{withdraw ? "Withdrawing consent stops PlantPath using your data, and PlantPath can't work without it, so this also deletes everything. " : ""}This permanently removes your profile, plans, logs, pantry, recipes, supplements and saved items. It can&apos;t be undone. You may want to export first.</p>
            {me?.plan === "pro" && <Callout kind="safety" title="You have Pro">Cancel your subscription from the Pricing page first, so you aren&apos;t charged after your account is gone.</Callout>}
            <div className="row"><button className="btn danger" onClick={deleteAll}>{withdraw ? "Yes, withdraw and delete" : "Yes, delete everything"}</button><button className="btn secondary" onClick={() => setConfirmDel(false)}>Cancel</button></div>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function TargetsSheet({ targets, onClose, onSaved }: { targets: Targets; onClose: () => void; onSaved: (t: Targets) => void }) {
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(targets).map(([k, t]) => [k, t.source === "Your own target" ? String(t.value) : ""])));
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const overrides = Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, v ? Number(v) : null]));
    onSaved(await api<Targets>("/me/targets", { method: "PUT", body: { overrides } }));
  }
  return (
    <Sheet title="Adjust targets" onClose={onClose}>
      <form className="stack" onSubmit={save}>
        <p className="small muted">Leave a field blank to use the default estimate shown as the placeholder.</p>
        <div className="form-grid">
          {Object.entries(targets).map(([k, t]) => (
            <label key={k} className="field"><span>{LABELS[k]} ({t.unit})</span>
              <input className="input" type="number" min={0} step="any" placeholder={t.source === "Your own target" ? "" : String(t.value)} value={vals[k]} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} />
            </label>
          ))}
        </div>
        <button className="btn">Save targets</button>
      </form>
    </Sheet>
  );
}
