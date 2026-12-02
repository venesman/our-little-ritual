-- =====================================================================
-- Our Little Ritual — "Where we are" map: a little bubble each (2 Dec 2026)
--
-- Each of you can leave a short note (up to 80 characters) that floats
-- above your dot on the map, like "Miss you my princess". Only the two of
-- you can see it (profiles are readable by you and your partner only).
-- The map uses the city you've set (or your time zone) — never GPS.
-- =====================================================================

alter table public.profiles add column if not exists map_note text not null default ''
  check (char_length(map_note) <= 80);
alter table public.profiles add column if not exists map_note_at timestamptz;

create or replace function public.set_map_note(p_note text)
returns void language plpgsql security definer set search_path = '' as $$
declare n text := trim(coalesce(p_note, ''));
begin
  if auth.uid() is null then
    raise exception 'Please sign in first.' using errcode = '28000';
  end if;
  if char_length(n) > 80 then
    raise exception 'Keep it to 80 characters.' using errcode = '22001';
  end if;
  update public.profiles set map_note = n, map_note_at = case when n = '' then null else now() end where id = auth.uid();
end;
$$;

revoke execute on function public.set_map_note(text) from public, anon;
grant execute on function public.set_map_note(text) to authenticated;
