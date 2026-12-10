-- =====================================================================
-- Our Little Ritual — a link on a Scrapbook memory (10 Dec 2026)
--
-- A memory can carry one web link with a short label, e.g. a birthday
-- website someone made. It's shown as an "Open" button on the memory.
-- Only the two of you can read it (same as the memory itself). The link
-- isn't fetched or previewed by the app, and isn't included in exports.
-- =====================================================================

alter table public.moments
  add column if not exists link_url   text check (link_url is null or (link_url ~* '^https?://' and char_length(link_url) <= 500)),
  add column if not exists link_label text check (link_label is null or char_length(link_label) <= 60);

create or replace function public.set_moment_link(p_id uuid, p_url text, p_label text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  u text := nullif(trim(coalesce(p_url, '')), '');
  l text := nullif(trim(coalesce(p_label, '')), '');
begin
  if u is not null and u !~* '^https?://' then u := 'https://' || u; end if;
  if u is not null and (char_length(u) > 500 or u ~ '\s') then
    raise exception 'That link doesn''t look right.' using errcode = '22023';
  end if;
  if l is not null and char_length(l) > 60 then
    raise exception 'Keep the button label to 60 characters.' using errcode = '22001';
  end if;
  update public.moments set link_url = u, link_label = case when u is null then null else l end, updated_at = now()
   where id = p_id and relationship_id = public.my_relationship_id();
  if not found then
    raise exception 'We couldn''t find that memory.' using errcode = 'P0001';
  end if;
end;
$$;

revoke execute on function public.set_moment_link(uuid, text, text) from public, anon;
grant execute on function public.set_moment_link(uuid, text, text) to authenticated;
