"use client";
import { useEffect, useRef, useState } from "react";
import { api, clearApiCache, deviceId, isGuest, setGuest } from "@/lib/api";
import { Callout } from "./ui";

type GoogleId = {
  initialize: (o: { client_id: string; callback: (r: { credential: string }) => void; ux_mode?: string; auto_select?: boolean; use_fedcm_for_button?: boolean }) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
  disableAutoSelect: () => void;
};
declare global {
  interface Window { google?: { accounts: { id: GoogleId } } }
}

let scriptPromise: Promise<void> | null = null;
function loadGsi(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { scriptPromise = null; reject(new Error("Couldn't load Google sign-in. Check your connection.")); };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/** Sign in with Google. Uses Google Identity Services; the ID token is verified by our API. */
export default function GoogleButton({ onSignedIn, text = "continue_with" }: {
  onSignedIn: (r: { hasProfile: boolean; migratedGuestData: boolean }) => void; text?: "signin_with" | "continue_with" | "signup_with";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);
  const [busy, setBusy] = useState(false);
  const cb = useRef(onSignedIn);
  useEffect(() => { cb.current = onSignedIn; }, [onSignedIn]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const cfg = await api<{ googleClientId: string | null }>("/auth/config");
        if (!cfg.googleClientId) { if (!cancelled) setNotConfigured(true); return; }
        await loadGsi();
        if (cancelled || !ref.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: cfg.googleClientId,
          ux_mode: "popup",
          use_fedcm_for_button: true,
          callback: async ({ credential }) => {
            setBusy(true);
            setErr(null);
            try {
              const res = await api<{ hasProfile: boolean; migratedGuestData: boolean }>("/auth/google", {
                method: "POST", body: { credential, guestId: isGuest() ? deviceId() : null },
              });
              setGuest(false);
              clearApiCache();
              cb.current(res);
            } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
          },
        });
        const width = Math.min(360, ref.current.parentElement?.clientWidth ?? 320);
        window.google.accounts.id.renderButton(ref.current, { type: "standard", theme: "outline", size: "large", shape: "pill", text, logo_alignment: "left", width });
      } catch (e) { if (!cancelled) setErr((e as Error).message); }
    })();
    return () => { cancelled = true; };
  }, [text]);

  if (notConfigured) {
    return <Callout kind="info" title="Google sign-in isn't set up on this server">Set <code>GOOGLE_CLIENT_ID</code> for the API to enable it. You can still continue as a guest.</Callout>;
  }
  return (
    <div className="stack-sm" aria-busy={busy}>
      <div ref={ref} style={{ minHeight: 44 }} />
      {busy && <p className="small muted">Signing you in…</p>}
      {err && <Callout kind="danger">{err}</Callout>}
    </div>
  );
}
