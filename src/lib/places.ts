/**
 * Where each of you is on the "Where we are" map.
 *
 * Privacy: this only ever uses the city you typed in your profile, or failing that
 * your time zone. It never asks the phone for GPS, and nothing leaves the app — the
 * lookup below is a plain list built into the app.
 */

export interface LatLon { lat: number; lon: number }

/** City (lower-case, as people usually type it) → approximate centre. */
const CITIES: Record<string, [number, number]> = {
  // Malaysia & nearby
  kuching: [1.55, 110.34], "kota kinabalu": [5.98, 116.07], miri: [4.4, 113.99], sibu: [2.29, 111.83], bintulu: [3.17, 113.04],
  "kuala lumpur": [3.14, 101.69], kl: [3.14, 101.69], "petaling jaya": [3.11, 101.61], penang: [5.41, 100.33], "george town": [5.41, 100.33],
  "johor bahru": [1.49, 103.74], ipoh: [4.6, 101.08], melaka: [2.19, 102.25], malacca: [2.19, 102.25], kuantan: [3.82, 103.33],
  singapore: [1.35, 103.82], "bandar seri begawan": [4.9, 114.94], brunei: [4.9, 114.94], pontianak: [-0.03, 109.33], jakarta: [-6.2, 106.85],
  bali: [-8.65, 115.22], denpasar: [-8.65, 115.22], bangkok: [13.76, 100.5], manila: [14.6, 120.98], "ho chi minh city": [10.82, 106.63],
  hanoi: [21.03, 105.85], "hong kong": [22.32, 114.17], taipei: [25.03, 121.57], tokyo: [35.68, 139.69], osaka: [34.69, 135.5],
  seoul: [37.57, 126.98], beijing: [39.9, 116.4], shanghai: [31.23, 121.47], delhi: [28.61, 77.21], "new delhi": [28.61, 77.21], mumbai: [19.08, 72.88],
  bangalore: [12.97, 77.59], dubai: [25.2, 55.27], doha: [25.29, 51.53], istanbul: [41.01, 28.98],
  // Sweden & Nordics
  lund: [55.7, 13.19], malmö: [55.6, 13.0], malmo: [55.6, 13.0], stockholm: [59.33, 18.07], gothenburg: [57.71, 11.97], göteborg: [57.71, 11.97],
  uppsala: [59.86, 17.64], helsingborg: [56.05, 12.69], linköping: [58.41, 15.62], umeå: [63.83, 20.26], copenhagen: [55.68, 12.57],
  oslo: [59.91, 10.75], helsinki: [60.17, 24.94], reykjavik: [64.15, -21.94],
  // Europe
  berlin: [52.52, 13.4], munich: [48.14, 11.58], münchen: [48.14, 11.58], frankfurt: [50.11, 8.68], hamburg: [53.55, 9.99], cologne: [50.94, 6.96],
  london: [51.51, -0.13], manchester: [53.48, -2.24], edinburgh: [55.95, -3.19], dublin: [53.35, -6.26], paris: [48.86, 2.35], amsterdam: [52.37, 4.9],
  brussels: [50.85, 4.35], vienna: [48.21, 16.37], zurich: [47.38, 8.54], prague: [50.08, 14.44], warsaw: [52.23, 21.01], budapest: [47.5, 19.04],
  rome: [41.9, 12.5], milan: [45.46, 9.19], madrid: [40.42, -3.7], barcelona: [41.39, 2.17], lisbon: [38.72, -9.14], porto: [41.15, -8.61], athens: [37.98, 23.73],
  // Chile & the Americas
  santiago: [-33.45, -70.67], "santiago de chile": [-33.45, -70.67], valparaíso: [-33.05, -71.62], valparaiso: [-33.05, -71.62], "viña del mar": [-33.02, -71.55],
  concepción: [-36.83, -73.05], concepcion: [-36.83, -73.05], "la serena": [-29.9, -71.25], antofagasta: [-23.65, -70.4], "puerto montt": [-41.47, -72.94],
  "punta arenas": [-53.16, -70.91], "buenos aires": [-34.6, -58.38], lima: [-12.05, -77.04], bogotá: [4.71, -74.07], bogota: [4.71, -74.07],
  "são paulo": [-23.55, -46.63], "sao paulo": [-23.55, -46.63], "rio de janeiro": [-22.91, -43.17], "mexico city": [19.43, -99.13],
  "new york": [40.71, -74.01], "los angeles": [34.05, -118.24], "san francisco": [37.77, -122.42], seattle: [47.61, -122.33], chicago: [41.88, -87.63],
  toronto: [43.65, -79.38], vancouver: [49.28, -123.12], montreal: [45.5, -73.57],
  // Oceania & Africa
  sydney: [-33.87, 151.21], melbourne: [-37.81, 144.96], brisbane: [-27.47, 153.03], perth: [-31.95, 115.86], auckland: [-36.85, 174.76],
  cairo: [30.04, 31.24], nairobi: [-1.29, 36.82], "cape town": [-33.92, 18.42], johannesburg: [-26.2, 28.05],
};

/** Time zone → its namesake city, used when no city is set. */
const ZONES: Record<string, [number, number]> = {
  "Asia/Kuching": [1.55, 110.34], "Asia/Kuala_Lumpur": [3.14, 101.69], "Asia/Singapore": [1.35, 103.82], "Asia/Brunei": [4.9, 114.94],
  "Asia/Jakarta": [-6.2, 106.85], "Asia/Pontianak": [-0.03, 109.33], "Asia/Makassar": [-5.15, 119.43], "Asia/Bangkok": [13.76, 100.5],
  "Asia/Manila": [14.6, 120.98], "Asia/Ho_Chi_Minh": [10.82, 106.63], "Asia/Hong_Kong": [22.32, 114.17], "Asia/Shanghai": [31.23, 121.47],
  "Asia/Taipei": [25.03, 121.57], "Asia/Tokyo": [35.68, 139.69], "Asia/Seoul": [37.57, 126.98], "Asia/Kolkata": [28.61, 77.21],
  "Asia/Dubai": [25.2, 55.27], "Asia/Qatar": [25.29, 51.53], "Europe/Istanbul": [41.01, 28.98],
  "Europe/Stockholm": [59.33, 18.07], "Europe/Copenhagen": [55.68, 12.57], "Europe/Oslo": [59.91, 10.75], "Europe/Helsinki": [60.17, 24.94],
  "Europe/Berlin": [52.52, 13.4], "Europe/London": [51.51, -0.13], "Europe/Dublin": [53.35, -6.26], "Europe/Paris": [48.86, 2.35],
  "Europe/Amsterdam": [52.37, 4.9], "Europe/Brussels": [50.85, 4.35], "Europe/Vienna": [48.21, 16.37], "Europe/Zurich": [47.38, 8.54],
  "Europe/Prague": [50.08, 14.44], "Europe/Warsaw": [52.23, 21.01], "Europe/Budapest": [47.5, 19.04], "Europe/Rome": [41.9, 12.5],
  "Europe/Madrid": [40.42, -3.7], "Europe/Lisbon": [38.72, -9.14], "Europe/Athens": [37.98, 23.73], "Atlantic/Reykjavik": [64.15, -21.94],
  "America/Santiago": [-33.45, -70.67], "America/Punta_Arenas": [-53.16, -70.91], "America/Argentina/Buenos_Aires": [-34.6, -58.38],
  "America/Lima": [-12.05, -77.04], "America/Bogota": [4.71, -74.07], "America/Sao_Paulo": [-23.55, -46.63], "America/Mexico_City": [19.43, -99.13],
  "America/New_York": [40.71, -74.01], "America/Chicago": [41.88, -87.63], "America/Denver": [39.74, -104.99], "America/Los_Angeles": [34.05, -118.24],
  "America/Toronto": [43.65, -79.38], "America/Vancouver": [49.28, -123.12],
  "Australia/Sydney": [-33.87, 151.21], "Australia/Melbourne": [-37.81, 144.96], "Australia/Brisbane": [-27.47, 153.03], "Australia/Perth": [-31.95, 115.86],
  "Pacific/Auckland": [-36.85, 174.76], "Africa/Cairo": [30.04, 31.24], "Africa/Nairobi": [-1.29, 36.82], "Africa/Johannesburg": [-26.2, 28.05],
};

function utcOffsetHours(timeZone: string, at = new Date()): number {
  try {
    const p = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(at);
    const g = (t: string) => Number(p.find((x) => x.type === t)?.value);
    return (Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute")) - at.getTime()) / 3_600_000;
  } catch { return 0; }
}

/** Where to put someone's dot: their city if we know it, else their time zone, else a rough guess from the clock. */
export function placeFor(city: string | null | undefined, timeZone: string): LatLon & { exact: boolean } {
  const key = (city ?? "").trim().toLowerCase().replace(/,.*$/, "").trim();
  if (key && CITIES[key]) return { lat: CITIES[key][0], lon: CITIES[key][1], exact: true };
  if (ZONES[timeZone]) return { lat: ZONES[timeZone][0], lon: ZONES[timeZone][1], exact: !key };
  return { lat: 0, lon: Math.max(-180, Math.min(180, utcOffsetHours(timeZone) * 15)), exact: false };
}

const RAD = Math.PI / 180;
export type Vec = [number, number, number];
export function toVec(p: LatLon): Vec {
  const la = p.lat * RAD, lo = p.lon * RAD;
  return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
}
export function fromVec(v: Vec): LatLon {
  const r = Math.hypot(v[0], v[1], v[2]) || 1;
  return { lat: Math.asin(v[2] / r) / RAD, lon: Math.atan2(v[1], v[0]) / RAD };
}
/** Angle between two places, in radians. */
export function angleBetween(a: LatLon, b: LatLon): number {
  const va = toVec(a), vb = toVec(b);
  return Math.acos(Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2])));
}
/** Distance along the Earth's surface, in km. */
export function distanceKm(a: LatLon, b: LatLon): number {
  return angleBetween(a, b) * 6371;
}
/** Points along the shortest path between two places (for the glowing arc). */
export function greatCircle(a: LatLon, b: LatLon, n = 96): LatLon[] {
  const va = toVec(a), vb = toVec(b), w = angleBetween(a, b);
  if (w < 1e-6) return [a, b];
  const s = Math.sin(w);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, k1 = Math.sin((1 - t) * w) / s, k2 = Math.sin(t * w) / s;
    return fromVec([va[0] * k1 + vb[0] * k2, va[1] * k1 + vb[1] * k2, va[2] * k1 + vb[2] * k2]);
  });
}

/** East–west gap from a to b in degrees (−180…180]; exactly opposite sides go east, across the Pacific from Asia. */
export function lonGap(a: LatLon, b: LatLon): number {
  let d = b.lon - a.lon;
  d -= Math.round(d / 360) * 360;
  if (Math.abs(Math.abs(d) - 180) < 3) d = a.lon > 0 ? Math.abs(d) : -Math.abs(d);
  return d;
}
/** A gentle "flight path" between you, the way a map app draws it (not over the poles). */
export function flightPath(a: LatLon, b: LatLon, n = 96): LatLon[] {
  const d = lonGap(a, b);
  return Array.from({ length: n + 1 }, (_, i) => ({ lat: a.lat + ((b.lat - a.lat) * i) / n, lon: a.lon + (d * i) / n }));
}

/** Where the sun is overhead right now (so the map shows real day and night). */
export function subsolarPoint(at = new Date()): LatLon {
  const start = Date.UTC(at.getUTCFullYear(), 0, 0);
  const day = (at.getTime() - start) / 86_400_000;
  const decl = -23.44 * Math.cos(((2 * Math.PI) / 365) * (day + 10));
  const utcHours = at.getUTCHours() + at.getUTCMinutes() / 60 + at.getUTCSeconds() / 3600;
  let lon = (12 - utcHours) * 15;
  if (lon < -180) lon += 360;
  if (lon > 180) lon -= 360;
  return { lat: decl, lon };
}

/** Is it daytime at this place right now? */
export function isDaytime(p: LatLon, at = new Date()): boolean {
  const s = toVec(subsolarPoint(at)), v = toVec(p);
  return s[0] * v[0] + s[1] * v[1] + s[2] * v[2] > -0.05;
}
