import type { City } from "./types";

/** Great-circle distance in km. */
export function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371, rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function nearestCity(pos: { lat: number; lon: number }, cities: City[]): { city: City; km: number } | null {
  let best: { city: City; km: number } | null = null;
  for (const c of cities) {
    const d = km(pos, c);
    if (!best || d < best.km) best = { city: c, km: d };
  }
  return best;
}

/** "Mohali (SAS Nagar)" → "Mohali" */
export const shortCity = (name: string) => name.split(" (")[0];

export const MAX_CITY_KM = 60;

export const storesUrl = (city: string, what = "vegan store") =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${what} near ${shortCity(city)}`)}`;
