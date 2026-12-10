import { useState } from "react";
import { MapPin } from "lucide-react";
import { getAutoPlace, locateCity, setAutoPlace, syncMyPlace, type AutoPlace } from "../lib/travel";
import { useAuth } from "../hooks/useAuth";
import { useSpace } from "../hooks/useSpace";

/** Opt-in for this phone: keep my city up to date when I travel (city only, never my exact spot). */
export function TravelToggle({ partnerName }: { partnerName: string }) {
  const { session } = useAuth();
  const { space, refresh } = useSpace();
  const [mode, setMode] = useState<AutoPlace>(getAutoPlace);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const me = space?.members.find((m) => m.user_id === session?.user.id);

  const choose = async (next: AutoPlace) => {
    setBusy(true); setMsg(null);
    let note: string | null = null;
    try {
      if (next === "gps") {
        const found = await locateCity();
        if (!found) {
          next = "tz";
          note = "Location wasn't allowed or no nearby city was found, so it'll follow your phone's time zone instead.";
        }
      }
      setAutoPlace(next); setMode(next);
      if (next !== "off") {
        const moved = await syncMyPlace(me);
        await refresh();
        note = moved ? `${note ? note + " " : ""}Updated to ${moved.city}, ${moved.country}.` : note ?? "On. It'll update when you open the app somewhere new.";
      } else note = "Off. Your city stays as you set it.";
      setMsg(note);
    } finally { setBusy(false); }
  };

  const opt = (v: AutoPlace, label: string, hint: string) => (
    <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-3 ${mode === v ? "border-leaf bg-lime" : "border-leaf/15 bg-paper"}`}>
      <input type="radio" name="auto-place" className="mt-1 accent-[#1F3D2B]" checked={mode === v} disabled={busy} onChange={() => void choose(v)} />
      <span><span className="block text-sm font-bold text-leaf">{label}</span><span className="block text-xs text-leaf/75">{hint}</span></span>
    </label>
  );

  return (
    <section className="space-y-2 rounded-card bg-paper p-4 shadow-card" aria-labelledby="travel-h">
      <h2 id="travel-h" className="flex items-center gap-2 font-hand text-2xl text-raspberry-deep"><MapPin size={18} aria-hidden="true" />when I travel</h2>
      <p className="text-sm text-muted">Move your dot automatically when you land somewhere new, so {partnerName} sees where you are. It updates when you open the app; only the city is shared, never your exact spot.</p>
      {opt("gps", "Use my phone's location", "Most accurate: the nearest city, e.g. Rio de Janeiro. Your phone asks once.")}
      {opt("tz", "Follow my time zone", "No location access: moves you when your phone's clock changes country.")}
      {opt("off", "Off", "Your city stays as you typed it.")}
      {msg && <p className="text-sm text-muted" role="status">{msg}</p>}
    </section>
  );
}
