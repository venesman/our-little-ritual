/**
 * "Update my city when I travel" — opt-in, per phone.
 *
 * When it's on and you open the app, it checks your phone's time zone and (if you
 * allowed it) your phone's location, finds the nearest city from the list built into
 * the app, and saves just that city, country and time zone to your profile — so your
 * partner's map, clocks and notifications follow you. Your exact location is never
 * saved or sent anywhere: it's turned into a city name on your phone, then thrown away.
 * It only runs while the app is open (web apps can't watch your location in the background).
 */
import { supabase } from "./supabase";
import { detectTimezone } from "./time";
import { nearestCity, zoneCity } from "./places";

const KEY = "olr-auto-place";            // "tz" = time zone only, "gps" = also phone location
const LAST = "olr-auto-place-last";

export type AutoPlace = "off" | "tz" | "gps";
export function getAutoPlace(): AutoPlace {
  try { const v = localStorage.getItem(KEY); return v === "tz" || v === "gps" ? v : "off"; } catch { return "off"; }
}
export function setAutoPlace(v: AutoPlace) {
  try { if (v === "off") localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); localStorage.removeItem(LAST); } catch { /* fine */ }
}

/** Ask for the phone's location once (shows the phone's own permission prompt). City only is kept. */
export function locateCity(): Promise<{ city: string; country: string } | null> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(nearestCity(pos.coords.latitude, pos.coords.longitude)),
      () => resolve(null),
      { enableHighAccuracy: false, maximumAge: 30 * 60_000, timeout: 10_000 },
    );
  });
}

interface Mine { user_id: string; profile?: { timezone?: string | null; current_city?: string | null; current_country?: string | null } | null }

/**
 * Run when the app opens or comes back to the screen. Returns the new city if it changed.
 * At most once every 20 minutes, and only when switched on for this phone.
 */
export async function syncMyPlace(me: Mine | undefined): Promise<{ city: string; country: string } | null> {
  const mode = getAutoPlace();
  if (!me || mode === "off") return null;
  try {
    const last = Number(localStorage.getItem(LAST) ?? 0);
    if (Date.now() - last < 20 * 60_000) return null;
    localStorage.setItem(LAST, String(Date.now()));
  } catch { /* fine */ }

  const tz = detectTimezone();
  const p = me.profile ?? {};
  let place = mode === "gps" ? await locateCity() : null;
  // Time zone alone: only move you when the time zone actually changed (so it never
  // overwrites a city you typed yourself in the same time zone).
  if (!place && tz !== p.timezone) place = zoneCity(tz);

  const patch: Record<string, string> = {};
  if (tz && tz !== p.timezone) patch.timezone = tz;
  if (place && place.city !== p.current_city) { patch.current_city = place.city; patch.current_country = place.country; }
  if (!Object.keys(patch).length) return null;

  const { error } = await supabase.rpc("update_member_profile", { p_user: me.user_id, p_patch: patch });
  if (error) return null;
  return patch.current_city ? { city: patch.current_city, country: patch.current_country } : null;
}
