"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const KEY = "plantpath.deviceId";
const GUEST = "plantpath.guest";

/** Guest mode: try the app without an account. Data is tied to this browser until the user signs in. */
export function isGuest(): boolean {
  try { return localStorage.getItem(GUEST) === "1"; } catch { return false; }
}
export function setGuest(on: boolean) {
  try { if (on) localStorage.setItem(GUEST, "1"); else localStorage.removeItem(GUEST); } catch {}
}

/** Anonymous device identity until real accounts exist. */
export function deviceId(): string {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return "session-" + Math.random().toString(36).slice(2, 12);
  }
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: init.method ?? "GET",
      headers: { "Content-Type": "application/json", ...(isGuest() ? { "X-User-Id": deviceId() } : {}) },
      credentials: "same-origin",
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "You seem to be offline. Changes will need a connection.");
  }
  if (!res.ok) {
    let msg = `Something went wrong (${res.status}).`;
    try {
      const j = await res.json();
      if (typeof j.detail === "string") msg = j.detail;
      else if (Array.isArray(j.detail)) msg = j.detail.map((d: { msg: string }) => d.msg).join(", ");
    } catch {}
    if (res.status >= 500) msg = "The PlantPath server isn't responding. Is the API running?";
    throw new ApiError(res.status, msg);
  }
  return res.json() as Promise<T>;
}

/** Small fetch hook with loading / error / reload and stale-while-revalidate cache. */
const cache = new Map<string, unknown>();

export function clearApiCache() {
  cache.clear();
}

export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | undefined>(() => (path ? (cache.get(path) as T | undefined) : undefined));
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState<boolean>(!!path);
  const seq = useRef(0);

  const load = useCallback(async () => {
    if (!path) return;
    const n = ++seq.current;
    setLoading(true);
    try {
      const d = await api<T>(path);
      if (n !== seq.current) return;
      cache.set(path, d);
      setData(d);
      setError(null);
    } catch (e) {
      if (n !== seq.current) return;
      setError(e as ApiError);
    } finally {
      if (n === seq.current) setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    // Show cached data for this path immediately, then revalidate.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (path && cache.has(path)) setData(cache.get(path) as T);
    load();
  }, [path, load]);

  return { data, error, loading, reload: load, setData };
}
