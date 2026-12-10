import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Globe2, Map as MapIcon, Moon, Sun } from "lucide-react";
import dayUrl from "../assets/earth-day.jpg";
import nightUrl from "../assets/earth-night.jpg";
import { useAuth } from "../hooks/useAuth";
import { useSpace } from "../hooks/useSpace";
import { clockInZone, placeFromZone } from "../lib/time";
import { distanceKm, flightPath, isDaytime, lonGap, placeFor, subsolarPoint, angleBetween, type LatLon } from "../lib/places";
import { drawFlat, drawGlobe, flatPoint, FLAT_BOTTOM, FLAT_TOP, globePoint, loadTexture, type Texture } from "../lib/earthRender";
import { getMapNotes, setMapNote, type MapNote } from "../lib/mapNote";
import { Button, PageTitle, inputCls } from "../components/ui";
import { friendlyError } from "../lib/errors";
import { TravelToggle } from "../components/TravelToggle";

type View = "map" | "globe";
interface Person { id: string; name: string; tz: string; city: string; at: LatLon; colour: string; glow: string; note: string }

/** A sprinkle of stars, drawn once. */
const STARS = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 9301 + n * 49297) + 1) / 2);
  return `${(r(1) * 100).toFixed(1)}% ${(r(2) * 100).toFixed(1)}%`;
});
const starBg = STARS.map((p, i) => `radial-gradient(${i % 7 === 0 ? 1.6 : 1}px ${i % 7 === 0 ? 1.6 : 1}px at ${p}, rgba(255,255,255,${i % 3 ? 0.55 : 0.85}), transparent)`).join(",");

export function WhereWeAre() {
  const { session } = useAuth();
  const { space } = useSpace();
  const [notes, setNotes] = useState<Record<string, MapNote> | null | undefined>(undefined);
  const [tex, setTex] = useState<{ day: Texture; night: Texture } | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 60_000); return () => window.clearInterval(t); }, []);
  useEffect(() => {
    Promise.all([loadTexture(dayUrl), loadTexture(nightUrl)]).then(([day, night]) => setTex({ day, night })).catch(() => setFailed(true));
  }, []);

  const me = space?.members.find((m) => m.user_id === session?.user.id);
  const partner = space?.members.find((m) => m.user_id !== session?.user.id);
  const ids = [me?.user_id, partner?.user_id].filter(Boolean) as string[];
  const loadNotes = useCallback(() => { if (ids.length) getMapNotes(ids).then(setNotes).catch(() => setNotes(null)); }, [ids.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    loadNotes();
    const onVis = () => { if (document.visibilityState === "visible") loadNotes(); };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [loadNotes]);

  const people = useMemo<Person[]>(() => {
    const mk = (m: typeof me, colour: string, glow: string): Person | null => {
      if (!m) return null;
      const tz = m.profile?.timezone ?? "UTC";
      const city = m.profile?.current_city?.trim() || placeFromZone(tz);
      return { id: m.user_id, name: m.profile?.display_name || "", tz, city, at: placeFor(m.profile?.current_city, tz), colour, glow, note: notes?.[m.user_id]?.map_note ?? "" };
    };
    return [mk(me, "#E0614F", "rgba(246,160,150,0.95)"), mk(partner, "#4F7FC1", "rgba(150,190,255,0.95)")].filter(Boolean) as Person[];
  }, [me, partner, notes]);

  const apartAngle = people.length === 2 ? angleBetween(people[0].at, people[1].at) : 0;
  const [view, setView] = useState<View>(() => "globe");
  const chosenView = useRef(false);
  useEffect(() => { if (!chosenView.current && people.length === 2) setView(apartAngle > 1.75 ? "map" : "globe"); }, [apartAngle, people.length]);

  if (!space || !me) return null;
  const a = people[0], b = people[1];
  const km = b ? Math.round(distanceKm(a.at, b.at)) : 0;
  const hours = b ? tzDiffHours(a.tz, b.tz, now) : 0;

  return (
    <div className="space-y-5">
      <Link to="/us" className="inline-flex items-center gap-1 text-sm text-muted"><ArrowLeft size={15} aria-hidden="true" /> Us</Link>
      <div>
        <p className="font-hand text-2xl text-raspberry-deep">{b ? `${km.toLocaleString("en-GB")} km between us` : "just you, for now"}</p>
        <PageTitle>Where we are</PageTitle>
      </div>

      <div className="flex w-fit gap-0.5 rounded-full bg-white p-1 shadow-card" role="tablist" aria-label="Map or globe">
        {([["map", "Map", MapIcon], ["globe", "Globe", Globe2]] as const).map(([v, label, Icon]) => (
          <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => { chosenView.current = true; setView(v); }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold ${view === v ? "bg-mustard text-leaf" : "text-muted"}`}>
            <Icon size={15} aria-hidden="true" />{label}
          </button>
        ))}
      </div>

      <div className="relative overflow-hidden rounded-card bg-[#05070f] shadow-print" style={{ backgroundImage: starBg }}>
        {failed ? <p className="p-8 text-center text-sm text-white/70">The map couldn't load. Check your connection and try again.</p>
          : !tex ? <div className={view === "globe" ? "aspect-square" : "aspect-[2/1]"}><p className="grid h-full place-items-center text-sm text-white/60">Finding you both…</p></div>
          : view === "globe" ? <GlobeView tex={tex} people={people} now={now} />
          : <FlatView tex={tex} people={people} now={now} />}
      </div>

      {b && (
        <div className="grid grid-cols-2 gap-3">
          {people.map((p) => {
            const day = isDaytime(p.at, now);
            return (
              <div key={p.id} className="rounded-card bg-paper p-3 shadow-card">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-muted">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.colour }} aria-hidden="true" />{p.name}
                </p>
                <p className="mt-1 font-display text-2xl leading-none">{clockInZone(now, p.tz)}</p>
                <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                  {day ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}{p.city} · {day ? "daytime" : "night-time"}
                </p>
              </div>
            );
          })}
          <p className="col-span-2 text-center text-sm text-muted">
            {hours === 0 ? "Same time of day" : `${Math.abs(hours)} ${Math.abs(hours) === 1 ? "hour" : "hours"} apart`} · about {Math.round(km / 850)} hours by plane
          </p>
        </div>
      )}

      <TravelToggle partnerName={b?.name || "your partner"} />

      <BubbleEditor note={notes === undefined ? undefined : notes === null ? null : notes[me.user_id]?.map_note ?? ""} onSaved={loadNotes} partnerName={b?.name || "your partner"} />

      <p className="text-xs text-muted">
        Your dots show the city in your profile (or your time zone), never your exact location — even with "use my phone's location" on, only the nearest city is saved. Day and night are as they are right now.
        Earth images: NASA.
      </p>
    </div>
  );
}

function tzDiffHours(a: string, b: string, at: Date): number {
  const off = (tz: string) => {
    try {
      const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(at);
      const g = (t: string) => Number(p.find((x) => x.type === t)?.value);
      return (Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute")) - at.getTime()) / 3_600_000;
    } catch { return 0; }
  };
  return Math.round((off(b) - off(a)) * 2) / 2;
}

/* ---------------------------------- globe ---------------------------------- */

function GlobeView({ tex, people, now }: { tex: { day: Texture; night: Texture }; people: Person[]; now: Date }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [centre, setCentre] = useState<LatLon>(() => people[0].at);
  const [size, setSize] = useState(0);
  const drag = useRef<{ x: number; y: number; c: LatLon } | null>(null);
  const anim = useRef(0);

  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(() => setSize(el.clientWidth));
    ro.observe(el); setSize(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const c = canvas.current; if (!c || !size) return;
    const px = Math.min(560, Math.round(size * Math.min(window.devicePixelRatio || 1, 1.6)));
    if (c.width !== px) { c.width = px; c.height = px; }
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(px, px);
    drawGlobe(img, tex.day, tex.night, centre, subsolarPoint(now));
    ctx.putImageData(img, 0, 0);
  }, [centre, size, tex, now]);

  const flyTo = (to: LatLon) => {
    cancelAnimationFrame(anim.current);
    const from = centre, t0 = performance.now();
    let dLon = to.lon - from.lon; dLon -= Math.round(dLon / 360) * 360;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 1100), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      setCentre({ lat: from.lat + (to.lat - from.lat) * e, lon: from.lon + dLon * e });
      if (k < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(anim.current), []);

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(anim.current);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, c: centre };
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current; if (!d || !size) return;
    const k = 180 / Math.PI / (size / 2);
    setCentre({ lat: Math.max(-75, Math.min(75, d.c.lat + (e.clientY - d.y) * k)), lon: d.c.lon - (e.clientX - d.x) * k });
  };
  const onUp = () => { drag.current = null; };

  const arc = people.length === 2 ? flightPath(people[0].at, people[1].at).map((p) => globePoint(p, centre)) : [];
  const segs: string[] = [];
  let cur: string[] = [];
  for (const p of arc) {
    if (p.front) cur.push(`${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`);
    else if (cur.length) { segs.push(cur.join(" ")); cur = []; }
  }
  if (cur.length) segs.push(cur.join(" "));

  return (
    <div>
      <div ref={wrap} className="relative mx-auto aspect-square w-full max-w-[460px] touch-none select-none p-3"
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        role="img" aria-label="A globe showing where you both are. Drag to turn it.">
        <div className="relative h-full w-full">
          <div className="absolute inset-[-3%] rounded-full" style={{ background: "radial-gradient(circle, rgba(120,170,255,0.28) 60%, rgba(120,170,255,0) 72%)" }} aria-hidden="true" />
          <canvas ref={canvas} className="relative h-full w-full rounded-full" />
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            {segs.map((pts, i) => <polyline key={i} points={pts} fill="none" stroke="rgba(255,236,200,0.9)" strokeWidth="0.6" strokeDasharray="1.6 1.2" strokeLinecap="round" />)}
          </svg>
          {people.map((p) => {
            const g = globePoint(p.at, centre);
            return g.front ? <Pin key={p.id} p={p} x={g.x} y={g.y} /> : null;
          })}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2 px-3 pb-4">
        {people.map((p) => (
          <button key={p.id} type="button" onClick={() => flyTo(p.at)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-semibold text-white backdrop-blur">
            <span className="h-2 w-2 rounded-full" style={{ background: p.colour, boxShadow: `0 0 8px ${p.glow}` }} aria-hidden="true" />Spin to {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------- map ----------------------------------- */

function FlatView({ tex, people, now }: { tex: { day: Texture; night: Texture }; people: Person[]; now: Date }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);
  const two = people.length === 2;
  const gap = two ? lonGap(people[0].at, people[1].at) : 0;
  const centreLon = people[0].at.lon + gap / 2;
  const span = Math.min(360, Math.max(140, Math.abs(gap) + 50));
  const aspect = span / (FLAT_TOP - FLAT_BOTTOM);

  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el); setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const c = canvas.current; if (!c || !width) return;
    const w = Math.min(960, Math.round(width * Math.min(window.devicePixelRatio || 1, 2))), h = Math.round(w / aspect);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(w, h);
    drawFlat(img, tex.day, tex.night, centreLon, span, subsolarPoint(now));
    ctx.putImageData(img, 0, 0);
  }, [width, tex, now, centreLon, span, aspect]);

  const arc = two ? flightPath(people[0].at, people[1].at).map((p) => flatPoint(p, centreLon, span)) : [];
  // lift the line into a gentle curve, like a flight path
  const lifted = arc.map((p, i) => ({ x: p.x, y: p.y - Math.sin((i / (arc.length - 1)) * Math.PI) * 0.18 }));
  const path = lifted.map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`).join(" ");

  return (
    <div className="pb-8 pt-12">
    <div ref={wrap} className="relative w-full select-none" style={{ aspectRatio: `${aspect}` }} role="img" aria-label="A world map showing where you both are, with a line between you.">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" style={{ maskImage: "linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent)", WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent)" }} />
      {two && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <polyline points={path} fill="none" stroke="rgba(255,236,200,0.35)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 6, filter: "blur(2px)" }} />
          <polyline points={path} fill="none" stroke="rgba(255,240,210,0.95)" strokeDasharray="5 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 2 }}>
            <animate attributeName="stroke-dashoffset" from="20" to="0" dur="1.6s" repeatCount="indefinite" />
          </polyline>
        </svg>
      )}
      {people.map((p) => { const f = flatPoint(p.at, centreLon, span); return <Pin key={p.id} p={p} x={f.x} y={f.y} />; })}
    </div>
    </div>
  );
}

/* ---------------------------------- a pin ---------------------------------- */

function Pin({ p, x, y }: { p: Person; x: number; y: number }) {
  // anchor towards the dot's own side, so the two bubbles never sit on top of each other
  const side = x < 0.5
    ? { left: `${Math.max(2, x * 100 - 9)}%` }
    : { right: `${Math.max(2, (1 - x) * 100 - 9)}%` };
  return (
    <>
      {p.note && (
        <div className="pointer-events-none absolute z-10 w-max max-w-[48%] -translate-y-full" style={{ ...side, top: `calc(${y * 100}% - 16px)` }}>
          <div className="rounded-[18px] px-3 py-1.5 text-[13px] font-semibold leading-snug text-white shadow-lg" style={{ background: p.colour }}>
            {p.note}
          </div>
        </div>
      )}
      <span aria-hidden="true" className="pointer-events-none absolute z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white"
        style={{ left: `${x * 100}%`, top: `${y * 100}%`, background: p.colour, boxShadow: `0 0 10px 4px ${p.glow}, 0 0 26px 10px ${p.glow.replace("0.95", "0.35")}` }}>
        <span className="absolute inset-[-6px] animate-ping rounded-full" style={{ background: p.glow.replace("0.95", "0.3") }} />
      </span>
      <span className="pointer-events-none absolute z-10 whitespace-nowrap rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm"
        style={{ ...side, top: `calc(${y * 100}% + 12px)` }}>
        {p.name} · {p.city}
      </span>
    </>
  );
}

/* ------------------------------- your bubble ------------------------------- */

function BubbleEditor({ note, onSaved, partnerName }: { note: string | null | undefined; onSaved: () => void; partnerName: string }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { if (typeof note === "string") setText(note); }, [note]);
  if (note === undefined) return null;
  if (note === null) return <p className="rounded-card bg-paper p-4 text-sm text-muted shadow-card">Speech bubbles on the map switch on once the latest update (0036) has been run in Supabase.</p>;
  const save = async (value: string) => {
    setBusy(true); setMsg(null);
    try { await setMapNote(value); setText(value); setMsg(value ? `Floating over your dot — ${partnerName} will see it.` : "Bubble removed."); onSaved(); }
    catch (e) { setMsg(friendlyError(e)); }
    finally { setBusy(false); }
  };
  return (
    <form className="space-y-2 rounded-card bg-paper p-4 shadow-card" onSubmit={(e) => { e.preventDefault(); void save(text.trim()); }}>
      <label htmlFor="map-note" className="font-hand text-2xl text-raspberry-deep">your bubble</label>
      <input id="map-note" className={inputCls} maxLength={80} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Miss you, sleep well 🤍" />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={busy || text.trim() === note}>{busy ? "Saving…" : "Float it"}</Button>
        {note && <button type="button" disabled={busy} onClick={() => void save("")} className="text-sm text-muted underline">Remove</button>}
        <span className="ml-auto text-xs text-muted">{text.length}/80</span>
      </div>
      {msg && <p className="text-sm text-muted" role="status">{msg}</p>}
    </form>
  );
}
