"use client";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useToast } from "@/components/ui";
import { api, useApi } from "@/lib/api";

type WidgetStatus = { enabled: boolean; createdAt: string | null };

const GUIDE = "https://github.com/sachinndhimann/plantpath/blob/main/docs/ios-widget/README.md";

/** Profile card: make or turn off the read-only token used by the iPhone Home Screen widget (Scriptable). */
export default function WidgetCard() {
  const toast = useToast();
  const { data, setData } = useApi<WidgetStatus>("/me/widget");
  const [token, setToken] = useState<string | null>(null);
  const [script, setScript] = useState<string | null>(null);
  const [manual, setManual] = useState<string | null>(null);

  // Fetch the script ahead of time: iOS only allows copying inside the tap itself, not after a network wait.
  useEffect(() => {
    if (!token) return;
    fetch("/widget/plantpath-widget.js", { cache: "no-store" })
      .then((r) => r.text())
      .then((t) => setScript(t
        .replace(/const SITE = ".*?";/, `const SITE = ${JSON.stringify(window.location.origin)};`)
        .replace(/const TOKEN = ".*?";/, `const TOKEN = ${JSON.stringify(token)};`)))
      .catch(() => setScript(null));
  }, [token]);

  async function make() {
    if (data?.enabled && !confirm("Make a new token? Any widget using the old one will stop updating until you paste the new script.")) return;
    try {
      const r = await api<{ token: string; createdAt: string }>("/me/widget/token", { method: "POST" });
      setToken(r.token);
      setManual(null);
      setData({ enabled: true, createdAt: r.createdAt });
    } catch (e) { toast((e as Error).message); }
  }
  async function turnOff() {
    try {
      await api("/me/widget/token", { method: "DELETE" });
      setToken(null); setScript(null); setManual(null);
      setData({ enabled: false, createdAt: null });
      toast("Widget token turned off");
    } catch (e) { toast((e as Error).message); }
  }
  async function copy(text: string, what: string) {
    try { await navigator.clipboard.writeText(text); toast(`${what} copied`); }
    catch { setManual(text); toast("Select the text below and copy it"); }
  }

  return (
    <section className="card stack-sm" aria-labelledby="widget-h">
      <h2 id="widget-h">iPhone widget</h2>
      <p className="small muted">See today&apos;s protein, energy, fibre, iron, calcium and meals on your Home Screen or Lock Screen. It uses the free <a href="https://apps.apple.com/app/scriptable/id1405459188" target="_blank" rel="noreferrer">Scriptable</a> app and a read-only token that can&apos;t change anything in your account.</p>
      {data?.enabled && !token && <p className="tiny muted">A widget token is active{data.createdAt ? ` (made ${new Date(data.createdAt).toLocaleDateString("en-IN")})` : ""}. To set up another phone, make a new token.</p>}
      {token && (
        <div className="stack-sm">
          <ol className="small" style={{ paddingLeft: 20, margin: 0 }}>
            <li>Tap <b>Copy widget script</b> (your token is already inside).</li>
            <li>In Scriptable, tap <b>+</b>, paste, name it PlantPath, then tap ▶︎ once.</li>
            <li>Long-press your Home Screen, tap <b>Edit</b> &gt; <b>Add Widget</b> &gt; <b>Scriptable</b>, pick a size, then tap the widget and choose <b>Script: PlantPath</b>.</li>
          </ol>
          <div className="row">
            <button className="btn" disabled={!script} onClick={() => script && copy(script, "Widget script")}><Icon name="copy" size={18} /> Copy widget script</button>
            <button className="btn sm secondary" onClick={() => copy(token, "Token")}>Copy token only</button>
          </div>
          <p className="tiny muted">This token is shown only now. Keep it private: anyone with it can see today&apos;s summary.</p>
        </div>
      )}
      {manual && <textarea className="input" readOnly rows={6} value={manual} aria-label="Text to copy" onFocus={(e) => e.currentTarget.select()} />}
      <div className="row">
        <button className={token ? "btn sm secondary" : "btn secondary"} onClick={make}>{data?.enabled ? "Make a new token" : "Make a widget token"}</button>
        {data?.enabled && <button className="btn sm secondary" onClick={turnOff}>Turn off widget</button>}
        <a className="small" href={GUIDE} target="_blank" rel="noreferrer">Setup guide</a>
      </div>
    </section>
  );
}
