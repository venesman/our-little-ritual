/**
 * Draws the Earth for "Where we are" — no 3D library, just a canvas.
 * Two NASA images (day and city lights at night) are blended by where the sun is
 * right now, so the map shows real daytime and night-time for both of you.
 */
import { toVec, type LatLon, type Vec } from "./places";

export interface Texture { w: number; h: number; px: Uint8ClampedArray }

export async function loadTexture(url: string, w = 2048, h = 1024): Promise<Texture> {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  return { w, h, px: ctx.getImageData(0, 0, w, h).data };
}

const RAD = Math.PI / 180;
const TAU = Math.PI * 2;

/** Colour of one spot on Earth: day where the sun is up, city lights where it's night. */
function shade(day: Texture, night: Texture, lat: number, lon: number, sun: Vec, out: Uint8ClampedArray, o: number, light = 1) {
  let u = (lon + Math.PI) / TAU; u -= Math.floor(u);
  const v = Math.min(0.99999, Math.max(0, 0.5 - lat / Math.PI));
  const dI = ((Math.floor(v * day.h) * day.w + Math.floor(u * day.w)) << 2);
  const nI = ((Math.floor(v * night.h) * night.w + Math.floor(u * night.w)) << 2);
  const cl = Math.cos(lat);
  const cosZ = cl * Math.cos(lon) * sun[0] + cl * Math.sin(lon) * sun[1] + Math.sin(lat) * sun[2];
  // soft twilight band
  let t = (cosZ + 0.1) / 0.22; t = t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  const dayK = 0.92 * light, nightK = 1.35 * light;
  const nr = night.px[nI] * nightK + 4, ng = night.px[nI + 1] * nightK + 8, nb = night.px[nI + 2] * nightK + 22;
  out[o] = day.px[dI] * dayK * t + nr * (1 - t);
  out[o + 1] = day.px[dI + 1] * dayK * t + ng * (1 - t);
  out[o + 2] = day.px[dI + 2] * dayK * t + nb * (1 - t);
  out[o + 3] = 255;
}

/** Globe seen from above `centre` (orthographic). Fills `img` (a square). */
export function drawGlobe(img: ImageData, day: Texture, night: Texture, centre: LatLon, sunAt: LatLon) {
  const S = img.width, R = S / 2, data = img.data;
  const p0 = centre.lat * RAD, l0 = centre.lon * RAD, sp = Math.sin(p0), cp = Math.cos(p0);
  const sun = toVec(sunAt);
  for (let py = 0; py < S; py++) {
    const dy = (R - py - 0.5) / R;
    for (let px = 0; px < S; px++) {
      const o = (py * S + px) << 2;
      const dx = (px + 0.5 - R) / R;
      const r2 = dx * dx + dy * dy;
      if (r2 > 1) { data[o + 3] = 0; continue; }
      const dz = Math.sqrt(1 - r2);
      const lat = Math.asin(dz * sp + dy * cp);
      const lon = l0 + Math.atan2(dx, dz * cp - dy * sp);
      shade(day, night, lat, lon, sun, data, o, 0.62 + 0.38 * dz);
    }
  }
}

/** Where a place appears on the globe (0–1 across, 0–1 down), and whether it's on the side facing you. */
export function globePoint(p: LatLon, centre: LatLon): { x: number; y: number; front: boolean } {
  const p0 = centre.lat * RAD, l0 = centre.lon * RAD, la = p.lat * RAD, dl = p.lon * RAD - l0;
  const x = Math.cos(la) * Math.sin(dl);
  const y = Math.cos(p0) * Math.sin(la) - Math.sin(p0) * Math.cos(la) * Math.cos(dl);
  const z = Math.sin(p0) * Math.sin(la) + Math.cos(p0) * Math.cos(la) * Math.cos(dl);
  return { x: 0.5 + x / 2, y: 0.5 - y / 2, front: z > 0 };
}

/** Flat world map, centred on `centreLon` and `span` degrees wide (latitudes 75°N–60°S). */
export const FLAT_TOP = 75, FLAT_BOTTOM = -60;
export function drawFlat(img: ImageData, day: Texture, night: Texture, centreLon: number, span: number, sunAt: LatLon) {
  const W = img.width, H = img.height, data = img.data, sun = toVec(sunAt);
  for (let py = 0; py < H; py++) {
    const lat = (FLAT_TOP - ((py + 0.5) / H) * (FLAT_TOP - FLAT_BOTTOM)) * RAD;
    for (let px = 0; px < W; px++) {
      const lon = (centreLon + ((px + 0.5) / W - 0.5) * span) * RAD;
      shade(day, night, lat, lon, sun, data, (py * W + px) << 2);
    }
  }
}
export function flatPoint(p: LatLon, centreLon: number, span: number): { x: number; y: number } {
  let d = p.lon - centreLon;
  d -= Math.round(d / 360) * 360;
  return { x: 0.5 + d / span, y: (FLAT_TOP - p.lat) / (FLAT_TOP - FLAT_BOTTOM) };
}

/** Halfway along the shortest path — where the flat map centres so the arc never splits. */
export function midLon(a: LatLon, b: LatLon): number {
  const va = toVec(a), vb = toVec(b);
  const m: Vec = [va[0] + vb[0], va[1] + vb[1], va[2] + vb[2]];
  if (Math.hypot(m[0], m[1]) < 1e-6) return (a.lon + 90) % 360;
  return Math.atan2(m[1], m[0]) / RAD;
}
