import { api } from "./api";

export const pushSupported = () =>
  typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

function keyBytes(b64: string): Uint8Array<ArrayBuffer> {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export type PushConfig = { enabled: boolean; publicKey: string | null; devices: number };

/** Ask permission, subscribe this device and tell the server. Throws an Error with a plain message. */
export async function enablePush(cfg: PushConfig) {
  if (!pushSupported()) throw new Error("This browser can't receive reminders. On iPhone, add PlantPath to your Home Screen first (iOS 16.4 or later).");
  if (!cfg.enabled || !cfg.publicKey) throw new Error("Reminders aren't switched on for this site yet.");
  const perm = await Notification.requestPermission();
  if (perm !== "granted") throw new Error("Notifications are blocked in your browser settings.");
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(cfg.publicKey) }));
  const json = sub.toJSON();
  await api("/push/subscribe", { method: "POST", body: { endpoint: json.endpoint, keys: json.keys, tz: Intl.DateTimeFormat().resolvedOptions().timeZone } });
}

export async function disablePush() {
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) await sub.unsubscribe();
    await api("/push/unsubscribe", { method: "POST", body: { endpoint: sub?.endpoint ?? null } });
  } catch {
    await api("/push/unsubscribe", { method: "POST", body: {} });
  }
}
