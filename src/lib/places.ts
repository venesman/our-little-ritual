/**
 * Where each of you is on the "Where we are" map.
 *
 * Privacy: this only ever uses the city you typed in your profile, or failing that
 * your time zone. It never asks the phone for GPS, and nothing leaves the app — the
 * lookup below is a plain list built into the app.
 */

export interface LatLon { lat: number; lon: number }

/** City (lower-case, as people usually type it) → approximate centre and its country. */
const CITIES: Record<string, [number, number, string]> = {
  kuching: [1.55, 110.34, "Malaysia"], "kota kinabalu": [5.98, 116.07, "Malaysia"], miri: [4.4, 113.99, "Malaysia"], sibu: [2.29, 111.83, "Malaysia"],
  bintulu: [3.17, 113.04, "Malaysia"], "kuala lumpur": [3.14, 101.69, "Malaysia"], kl: [3.14, 101.69, "Malaysia"], "petaling jaya": [3.11, 101.61, "Malaysia"],
  penang: [5.41, 100.33, "Malaysia"], "george town": [5.41, 100.33, "Malaysia"], "johor bahru": [1.49, 103.74, "Malaysia"], ipoh: [4.6, 101.08, "Malaysia"],
  melaka: [2.19, 102.25, "Malaysia"], malacca: [2.19, 102.25, "Malaysia"], kuantan: [3.82, 103.33, "Malaysia"], singapore: [1.35, 103.82, "Singapore"],
  "bandar seri begawan": [4.9, 114.94, "Brunei"], brunei: [4.9, 114.94, "Brunei"], pontianak: [-0.03, 109.33, "Indonesia"], jakarta: [-6.2, 106.85, "Indonesia"],
  bali: [-8.65, 115.22, "Indonesia"], denpasar: [-8.65, 115.22, "Indonesia"], bangkok: [13.76, 100.5, "Thailand"], manila: [14.6, 120.98, "Philippines"],
  "ho chi minh city": [10.82, 106.63, "Vietnam"], hanoi: [21.03, 105.85, "Vietnam"], "hong kong": [22.32, 114.17, "Hong Kong"], taipei: [25.03, 121.57, "Taiwan"],
  tokyo: [35.68, 139.69, "Japan"], osaka: [34.69, 135.5, "Japan"], seoul: [37.57, 126.98, "South Korea"], beijing: [39.9, 116.4, "China"],
  shanghai: [31.23, 121.47, "China"], delhi: [28.61, 77.21, "India"], "new delhi": [28.61, 77.21, "India"], mumbai: [19.08, 72.88, "India"],
  bangalore: [12.97, 77.59, "India"], dubai: [25.2, 55.27, "United Arab Emirates"], doha: [25.29, 51.53, "Qatar"], istanbul: [41.01, 28.98, "Turkey"],
  lund: [55.7, 13.19, "Sweden"], "malmö": [55.6, 13.0, "Sweden"], malmo: [55.6, 13.0, "Sweden"], stockholm: [59.33, 18.07, "Sweden"],
  gothenburg: [57.71, 11.97, "Sweden"], "göteborg": [57.71, 11.97, "Sweden"], uppsala: [59.86, 17.64, "Sweden"], helsingborg: [56.05, 12.69, "Sweden"],
  "linköping": [58.41, 15.62, "Sweden"], "umeå": [63.83, 20.26, "Sweden"], copenhagen: [55.68, 12.57, "Denmark"], oslo: [59.91, 10.75, "Norway"],
  helsinki: [60.17, 24.94, "Finland"], reykjavik: [64.15, -21.94, "Iceland"], berlin: [52.52, 13.4, "Germany"], munich: [48.14, 11.58, "Germany"],
  "münchen": [48.14, 11.58, "Germany"], frankfurt: [50.11, 8.68, "Germany"], hamburg: [53.55, 9.99, "Germany"], cologne: [50.94, 6.96, "Germany"],
  london: [51.51, -0.13, "United Kingdom"], manchester: [53.48, -2.24, "United Kingdom"], edinburgh: [55.95, -3.19, "United Kingdom"], dublin: [53.35, -6.26, "Ireland"],
  paris: [48.86, 2.35, "France"], amsterdam: [52.37, 4.9, "Netherlands"], brussels: [50.85, 4.35, "Belgium"], vienna: [48.21, 16.37, "Austria"],
  zurich: [47.38, 8.54, "Switzerland"], prague: [50.08, 14.44, "Czechia"], warsaw: [52.23, 21.01, "Poland"], budapest: [47.5, 19.04, "Hungary"],
  rome: [41.9, 12.5, "Italy"], milan: [45.46, 9.19, "Italy"], madrid: [40.42, -3.7, "Spain"], barcelona: [41.39, 2.17, "Spain"],
  lisbon: [38.72, -9.14, "Portugal"], porto: [41.15, -8.61, "Portugal"], athens: [37.98, 23.73, "Greece"], santiago: [-33.45, -70.67, "Chile"],
  "santiago de chile": [-33.45, -70.67, "Chile"], "valparaíso": [-33.05, -71.62, "Chile"], valparaiso: [-33.05, -71.62, "Chile"], "viña del mar": [-33.02, -71.55, "Chile"],
  "concepción": [-36.83, -73.05, "Chile"], concepcion: [-36.83, -73.05, "Chile"], "la serena": [-29.9, -71.25, "Chile"], antofagasta: [-23.65, -70.4, "Chile"],
  "puerto montt": [-41.47, -72.94, "Chile"], "punta arenas": [-53.16, -70.91, "Chile"], "buenos aires": [-34.6, -58.38, "Argentina"], lima: [-12.05, -77.04, "Peru"],
  "bogotá": [4.71, -74.07, "Colombia"], bogota: [4.71, -74.07, "Colombia"], "são paulo": [-23.55, -46.63, "Brazil"], "sao paulo": [-23.55, -46.63, "Brazil"],
  "rio de janeiro": [-22.91, -43.17, "Brazil"], "mexico city": [19.43, -99.13, "Mexico"], "new york": [40.71, -74.01, "United States"], "los angeles": [34.05, -118.24, "United States"],
  "san francisco": [37.77, -122.42, "United States"], seattle: [47.61, -122.33, "United States"], chicago: [41.88, -87.63, "United States"], toronto: [43.65, -79.38, "Canada"],
  vancouver: [49.28, -123.12, "Canada"], montreal: [45.5, -73.57, "Canada"], sydney: [-33.87, 151.21, "Australia"], melbourne: [-37.81, 144.96, "Australia"],
  brisbane: [-27.47, 153.03, "Australia"], perth: [-31.95, 115.86, "Australia"], auckland: [-36.85, 174.76, "New Zealand"], cairo: [30.04, 31.24, "Egypt"],
  nairobi: [-1.29, 36.82, "Kenya"], "cape town": [-33.92, 18.42, "South Africa"], johannesburg: [-26.2, 28.05, "South Africa"], "brasília": [-15.79, -47.88, "Brazil"],
  brasilia: [-15.79, -47.88, "Brazil"], salvador: [-12.97, -38.5, "Brazil"], "florianópolis": [-27.6, -48.55, "Brazil"], florianopolis: [-27.6, -48.55, "Brazil"],
  "foz do iguaçu": [-25.55, -54.59, "Brazil"], "foz do iguacu": [-25.55, -54.59, "Brazil"], manaus: [-3.12, -60.02, "Brazil"], "belo horizonte": [-19.92, -43.94, "Brazil"],
  recife: [-8.05, -34.88, "Brazil"], fortaleza: [-3.73, -38.53, "Brazil"], "porto alegre": [-30.03, -51.23, "Brazil"], curitiba: [-25.43, -49.27, "Brazil"],
  natal: [-5.79, -35.21, "Brazil"], "belém": [-1.46, -48.5, "Brazil"], paraty: [-23.22, -44.71, "Brazil"], montevideo: [-34.9, -56.16, "Uruguay"],
  "asunción": [-25.26, -57.58, "Paraguay"], "la paz": [-16.49, -68.12, "Bolivia"], cusco: [-13.53, -71.97, "Peru"], quito: [-0.18, -78.47, "Ecuador"],
  "medellín": [6.24, -75.58, "Colombia"], cartagena: [10.39, -75.51, "Colombia"], mendoza: [-32.89, -68.83, "Argentina"], bariloche: [-41.13, -71.31, "Argentina"],
  "san pedro de atacama": [-22.91, -68.2, "Chile"], "pucón": [-39.27, -71.98, "Chile"], iquique: [-20.21, -70.15, "Chile"], temuco: [-38.74, -72.6, "Chile"],
  valdivia: [-39.81, -73.25, "Chile"], "cancún": [21.16, -86.85, "Mexico"], havana: [23.11, -82.37, "Cuba"], miami: [25.76, -80.19, "United States"],
  kiruna: [67.86, 20.23, "Sweden"], abisko: [68.35, 18.83, "Sweden"], "tromsø": [69.65, 18.96, "Norway"], rovaniemi: [66.5, 25.73, "Finland"],
};

/** Time zone → its namesake city, used when no city is set. */
const ZONES: Record<string, [number, number, string]> = {
  "Asia/Kuching": [1.55, 110.34, "Malaysia"], "Asia/Kuala_Lumpur": [3.14, 101.69, "Malaysia"], "Asia/Singapore": [1.35, 103.82, "Singapore"],
  "Asia/Brunei": [4.9, 114.94, "Brunei"], "Asia/Jakarta": [-6.2, 106.85, "Indonesia"], "Asia/Pontianak": [-0.03, 109.33, "Indonesia"],
  "Asia/Makassar": [-5.15, 119.43, "Indonesia"], "Asia/Bangkok": [13.76, 100.5, "Thailand"], "Asia/Manila": [14.6, 120.98, "Philippines"],
  "Asia/Ho_Chi_Minh": [10.82, 106.63, "Vietnam"], "Asia/Hong_Kong": [22.32, 114.17, "Hong Kong"], "Asia/Shanghai": [31.23, 121.47, "China"],
  "Asia/Taipei": [25.03, 121.57, "Taiwan"], "Asia/Tokyo": [35.68, 139.69, "Japan"], "Asia/Seoul": [37.57, 126.98, "South Korea"],
  "Asia/Kolkata": [28.61, 77.21, "India"], "Asia/Dubai": [25.2, 55.27, "United Arab Emirates"], "Asia/Qatar": [25.29, 51.53, "Qatar"],
  "Europe/Istanbul": [41.01, 28.98, "Turkey"], "Europe/Stockholm": [59.33, 18.07, "Sweden"], "Europe/Copenhagen": [55.68, 12.57, "Denmark"],
  "Europe/Oslo": [59.91, 10.75, "Norway"], "Europe/Helsinki": [60.17, 24.94, "Finland"], "Europe/Berlin": [52.52, 13.4, "Germany"],
  "Europe/London": [51.51, -0.13, "United Kingdom"], "Europe/Dublin": [53.35, -6.26, "Ireland"], "Europe/Paris": [48.86, 2.35, "France"],
  "Europe/Amsterdam": [52.37, 4.9, "Netherlands"], "Europe/Brussels": [50.85, 4.35, "Belgium"], "Europe/Vienna": [48.21, 16.37, "Austria"],
  "Europe/Zurich": [47.38, 8.54, "Switzerland"], "Europe/Prague": [50.08, 14.44, "Czechia"], "Europe/Warsaw": [52.23, 21.01, "Poland"],
  "Europe/Budapest": [47.5, 19.04, "Hungary"], "Europe/Rome": [41.9, 12.5, "Italy"], "Europe/Madrid": [40.42, -3.7, "Spain"],
  "Europe/Lisbon": [38.72, -9.14, "Portugal"], "Europe/Athens": [37.98, 23.73, "Greece"], "Atlantic/Reykjavik": [64.15, -21.94, "Iceland"],
  "America/Santiago": [-33.45, -70.67, "Chile"], "America/Punta_Arenas": [-53.16, -70.91, "Chile"], "America/Argentina/Buenos_Aires": [-34.6, -58.38, "Argentina"],
  "America/Lima": [-12.05, -77.04, "Peru"], "America/Bogota": [4.71, -74.07, "Colombia"], "America/Sao_Paulo": [-23.55, -46.63, "Brazil"],
  "America/Mexico_City": [19.43, -99.13, "Mexico"], "America/New_York": [40.71, -74.01, "United States"], "America/Chicago": [41.88, -87.63, "United States"],
  "America/Denver": [39.74, -104.99, "United States"], "America/Los_Angeles": [34.05, -118.24, "United States"], "America/Toronto": [43.65, -79.38, "Canada"],
  "America/Vancouver": [49.28, -123.12, "Canada"], "Australia/Sydney": [-33.87, 151.21, "Australia"], "Australia/Melbourne": [-37.81, 144.96, "Australia"],
  "Australia/Brisbane": [-27.47, 153.03, "Australia"], "Australia/Perth": [-31.95, 115.86, "Australia"], "Pacific/Auckland": [-36.85, 174.76, "New Zealand"],
  "Africa/Cairo": [30.04, 31.24, "Egypt"], "Africa/Nairobi": [-1.29, 36.82, "Kenya"], "Africa/Johannesburg": [-26.2, 28.05, "South Africa"],
  "America/Manaus": [-3.12, -60.02, "Brazil"], "America/Fortaleza": [-3.73, -38.53, "Brazil"], "America/Recife": [-8.05, -34.88, "Brazil"],
  "America/Bahia": [-12.97, -38.5, "Brazil"], "America/Belem": [-1.46, -48.5, "Brazil"], "America/Montevideo": [-34.9, -56.16, "Uruguay"],
  "America/Asuncion": [-25.26, -57.58, "Paraguay"], "America/La_Paz": [-16.49, -68.12, "Bolivia"], "America/Guayaquil": [-2.19, -79.89, "Ecuador"],
  "America/Cancun": [21.16, -86.85, "Mexico"], "America/Havana": [23.11, -82.37, "Cuba"], "Europe/Tromso": [69.65, 18.96, "Norway"],
};

function utcOffsetHours(timeZone: string, at = new Date()): number {
  try {
    const p = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(at);
    const g = (t: string) => Number(p.find((x) => x.type === t)?.value);
    return (Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute")) - at.getTime()) / 3_600_000;
  } catch { return 0; }
}

const SMALL = new Set(["de", "do", "da", "dos", "del", "la"]);
const titleCase = (k: string) => k.split(" ").map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");

/** The nearest city we know to a point (within ~150 km), for "update my city when I travel". Only the city is kept. */
export function nearestCity(lat: number, lon: number): { city: string; country: string } | null {
  let best: { key: string; d: number } | null = null;
  for (const [key, [la, lo]] of Object.entries(CITIES)) {
    if (key === "kl") continue;
    const d = distanceKm({ lat, lon }, { lat: la, lon: lo });
    if (!best || d < best.d) best = { key, d };
  }
  if (!best || best.d > 150) return null;
  const [bla, blo] = CITIES[best.key];
  // prefer the spelling with accents (São Paulo over Sao Paulo)
  const twins = Object.keys(CITIES).filter((k) => k !== "kl" && CITIES[k][0] === bla && CITIES[k][1] === blo);
  const pretty = twins.find((k) => /[^\x00-\x7F]/.test(k)) ?? twins.sort((a, b) => a.length - b.length)[0] ?? best.key;
  return { city: titleCase(pretty), country: CITIES[best.key][2] };
}
/** The city and country a time zone is named after (e.g. America/Sao_Paulo → São Paulo, Brazil). */
export function zoneCity(timeZone: string): { city: string; country: string } | null {
  const z = ZONES[timeZone];
  if (!z) return null;
  return nearestCity(z[0], z[1]) ?? { city: timeZone.split("/").pop()!.replace(/_/g, " "), country: z[2] };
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
