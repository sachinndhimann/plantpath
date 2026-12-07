"use client";
import { useState } from "react";
import { useMe } from "./AppShell";
import Icon from "./Icon";
import { Sheet, useToast } from "./ui";
import { api, clearApiCache, useApi } from "@/lib/api";
import { MAX_CITY_KM, nearestCity, shortCity } from "@/lib/city";
import type { City } from "@/lib/types";

/** The person's chosen city, saved in their settings so every device uses it. */
export function useCity() {
  const { me, reload } = useMe();
  const city = me?.settings.city ?? "";
  async function setCity(name: string) {
    await api("/me/settings", { method: "PUT", body: { city: name } });
    clearApiCache();
    await reload();
  }
  return { city, setCity, ready: !!me };
}

/** "Deliver to Mohali" chip that opens a sheet: use my location, or pick from the list. */
export default function CityPicker() {
  const { city, setCity } = useCity();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const { data } = useApi<{ cities: City[] }>(open ? "/cities" : null);
  const cities = (data?.cities ?? []).filter((c) => (c.name + " " + c.state).toLowerCase().includes(filter.toLowerCase()));

  async function choose(name: string) {
    setBusy(true);
    try { await setCity(name); setOpen(false); toast(name ? `Showing products for ${shortCity(name)}` : "City cleared"); }
    catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  }

  function locate() {
    setMsg(null);
    if (!("geolocation" in navigator)) { setMsg("This browser can't share your location. Pick your city from the list."); return; }
    if (!data) { setMsg("Loading cities, try again in a moment."); return; }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const hit = nearestCity({ lat: p.coords.latitude, lon: p.coords.longitude }, data.cities);
        if (hit && hit.km <= MAX_CITY_KM) { choose(hit.city.name); return; }
        setBusy(false);
        setMsg(hit ? `You're about ${Math.round(hit.km)} km from ${shortCity(hit.city.name)}, the nearest city we have. Pick the nearest big city from the list, or leave it unset.` : "Couldn't find a nearby city.");
      },
      (err) => {
        setBusy(false);
        setMsg(err.code === err.PERMISSION_DENIED ? "Location is turned off for this site. You can allow it in your browser settings, or pick your city below." : "Couldn't get your location. Pick your city below.");
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 },
    );
  }

  return (
    <>
      <button className="chip citychip" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Icon name="pin" size={16} /> {city ? <>Deliver to <b>{shortCity(city)}</b></> : "Choose your city"}
      </button>
      {open && (
        <Sheet title="Where do you live?" onClose={() => setOpen(false)}>
          <div className="stack">
            <p className="muted small">We use your city to show which products the seller says they deliver there. Your exact location is never sent to PlantPath.</p>
            <button className="btn block" onClick={locate} disabled={busy}><Icon name="pin" size={18} /> Use my current location</button>
            {msg && <p className="small" role="status" style={{ color: "var(--ink-2)" }}>{msg}</p>}
            <label className="search"><span className="sr-only">Search cities</span><Icon name="search" size={20} stroke="var(--ink-2)" />
              <input className="input" type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search your city" />
            </label>
            <div className="citylist" role="listbox" aria-label="Cities">
              {cities.map((c) => (
                <button key={c.name} role="option" aria-selected={c.name === city} className="cityrow" disabled={busy} onClick={() => choose(c.name)}>
                  <span>{c.name}</span><span className="tiny muted">{c.state}</span>
                </button>
              ))}
              {data && cities.length === 0 && <p className="small muted">No match. If your city isn&apos;t listed, choose the nearest big city.</p>}
            </div>
            {city && <button className="btn ghost" disabled={busy} onClick={() => choose("")}>Clear my city</button>}
          </div>
        </Sheet>
      )}
    </>
  );
}
