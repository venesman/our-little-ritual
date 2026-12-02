import { supabase } from "./supabase";

export interface MapNote { id: string; map_note: string; map_note_at: string | null }

/** Both of your map bubbles; null if the map update (migration 0036) hasn't been run yet. */
export async function getMapNotes(ids: string[]): Promise<Record<string, MapNote> | null> {
  const { data, error } = await supabase.from("profiles").select("id, map_note, map_note_at").in("id", ids);
  if (error) return null;
  return Object.fromEntries(((data ?? []) as MapNote[]).map((n) => [n.id, n]));
}

export async function setMapNote(note: string) {
  const { error } = await supabase.rpc("set_map_note", { p_note: note });
  if (error) throw error;
}
