-- Guests are known by a key in their own link, and the plan's files are kept encrypted, 28 Dec 2026.
-- Needs every earlier migration; safe to run twice. Run it BEFORE the pages that come with it go live.
--
-- 1. Every guest on the list has a key (12 random characters) and a link <address>?to=<name>&k=<key>. An answer or a wish
--    sent with that key is that guest's, under the name on the couple's list. One sent without it is still kept, but
--    never counts as a listed guest's answer, and a wish without it waits (hidden) until the team shows it.
--    The table a guest sits at is only told to the key, no longer to a name.
-- 2. The bucket "pm" (receipts, contracts, moodboard) only takes files the page has encrypted. The key of each file is
--    kept with its row, which only pm_open and pm_chat hand out, so the file's address alone opens nothing.
begin;

-- ---------------------------------------------------------------- the guest's key
create or replace function private.guest_key() returns text
language plpgsql volatile set search_path = '' as $$
declare
  abc constant text := 'abcdefghijkmnpqrstuvwxyz23456789';
  raw bytea := decode(replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''), 'hex');
  k text := '';
  at int[] := array[0, 1, 2, 3, 4, 5, 9, 10, 11, 12, 13, 14];   -- the bytes of a uuid that are wholly random
  i int;
begin
  foreach i in array at loop k := k || substr(abc, 1 + (get_byte(raw, i) % 32), 1); end loop;
  return k;
end $$;
revoke all on function private.guest_key() from public, anon, authenticated;

alter table public.guests add column if not exists key text;
update public.guests set key = private.guest_key() where key is null;
alter table public.guests alter column key set default private.guest_key(), alter column key set not null;
create unique index if not exists guests_key on public.guests (invitation, key);

alter table public.rsvps add column if not exists guest_id uuid references public.guests (id) on delete set null;
alter table public.wishes add column if not exists guest_id uuid references public.guests (id) on delete set null;
create unique index if not exists rsvps_guest on public.rsvps (guest_id) where guest_id is not null;
create index if not exists wishes_guest on public.wishes (guest_id) where guest_id is not null;

create or replace function private.guest_by_key(p_slug text, p_key text) returns uuid
language sql stable security definer set search_path = '' as $$
  select g.id from public.guests g where g.invitation = p_slug and g.key = p_key;
$$;

-- what a listed guest answered with their own link
create or replace function private.guest_answer(p_guest uuid) returns text
language sql stable security definer set search_path = '' as $$
  select r.attending from public.rsvps r where r.guest_id = p_guest;
$$;
-- what somebody answered under this guest's name without the link: shown as unconfirmed, never as the guest's answer
create or replace function private.guest_claim(p_slug text, p_name text) returns text
language sql stable security definer set search_path = '' as $$
  select r.attending from public.rsvps r
  where r.invitation = p_slug and r.guest_id is null and lower(r.guest) = lower(p_name) order by r.created_at desc limit 1;
$$;
revoke all on function private.guest_by_key(text, text), private.guest_answer(uuid), private.guest_claim(text, text) from public, anon, authenticated;

-- ---------------------------------------------------------------- answers and wishes
drop function if exists public.guest_rsvp(text, text, text, int, uuid);
create or replace function public.guest_rsvp(p_invitation text, p_guest text, p_attending text, p_headcount int, p_replace uuid default null, p_key text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  g text := left(btrim(regexp_replace(coalesce(p_guest, ''), '\s+', ' ', 'g')), 80);
  n smallint := case when p_attending = 'hadir' then least(greatest(coalesce(p_headcount, 1), 1), 10) else 0 end;
  gid uuid; made uuid;
begin
  if p_attending is null or p_attending not in ('hadir', 'tidak', 'ragu') then return null; end if;
  if not exists (select 1 from public.invitations v where v.slug = p_invitation and v.active) then return null; end if;
  gid := private.guest_by_key(p_invitation, p_key);
  if gid is not null then
    insert into public.rsvps as r (invitation, guest, attending, headcount, guest_id)
    select p_invitation, x.name, p_attending, n, gid from public.guests x where x.id = gid
    on conflict (guest_id) where guest_id is not null
    do update set guest = excluded.guest, attending = excluded.attending, headcount = excluded.headcount, created_at = now()
    returning r.id into made;
    -- the same phone answered earlier without the link: that answer is replaced, not counted twice
    if p_replace is not null then delete from public.rsvps r where r.id = p_replace and r.invitation = p_invitation and r.guest_id is null; end if;
    return made;
  end if;
  if char_length(g) < 1 then return null; end if;
  if p_replace is not null then
    update public.rsvps r set guest = g, attending = p_attending, headcount = n, created_at = now()
     where r.id = p_replace and r.invitation = p_invitation and r.guest_id is null returning r.id into made;
    if made is not null then return made; end if;
  end if;
  -- the ceiling is for answers without a link only, so filling it never keeps out a guest on the list
  if (select count(*) from public.rsvps r where r.invitation = p_invitation and r.guest_id is null) >= 5000 then return null; end if;
  insert into public.rsvps (invitation, guest, attending, headcount) values (p_invitation, g, p_attending, n) returning id into made;
  return made;
end $$;

drop function if exists public.guest_wish(text, text, text, uuid);
create or replace function public.guest_wish(p_invitation text, p_guest text, p_body text, p_replace uuid default null, p_key text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  g text := left(btrim(regexp_replace(coalesce(p_guest, ''), '\s+', ' ', 'g')), 80);
  b text := left(btrim(coalesce(p_body, '')), 500);
  gid uuid; made uuid;
begin
  if char_length(b) < 1 then return null; end if;
  if not exists (select 1 from public.invitations v where v.slug = p_invitation and v.active) then return null; end if;
  gid := private.guest_by_key(p_invitation, p_key);
  if gid is not null then
    -- one guest, one wish: writing again changes it (a wish the team has hidden stays hidden)
    perform 1 from public.guests x where x.id = gid for update;
    update public.wishes w set body = b, guest = x.name from public.guests x
     where x.id = gid and w.guest_id = gid returning w.id into made;
    if made is null then
      insert into public.wishes (invitation, guest, body, guest_id)
      select p_invitation, x.name, b, gid from public.guests x where x.id = gid returning id into made;
    end if;
    if p_replace is not null then delete from public.wishes w where w.id = p_replace and w.invitation = p_invitation and w.guest_id is null; end if;
    return made;
  end if;
  if char_length(g) < 1 then return null; end if;
  if p_replace is not null then
    update public.wishes w set guest = g, body = b, hidden = true
     where w.id = p_replace and w.invitation = p_invitation and w.guest_id is null returning w.id into made;
    if made is not null then return made; end if;
  end if;
  if (select count(*) from public.wishes w where w.invitation = p_invitation and w.guest_id is null) >= 5000 then return null; end if;
  insert into public.wishes (invitation, guest, body, hidden) values (p_invitation, g, b, true) returning id into made;
  return made;
end $$;

-- ---------------------------------------------------------------- a guest's table: told to the key only
drop function if exists public.guest_seat(text, text);
create or replace function public.guest_seat(p_slug text, p_key text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v record; gid uuid; ans text; hits jsonb;
begin
  select x.slug, x.seating_live into v from public.invitations x
   where x.slug = p_slug and x.status = 'tayang' and x.seating_live is not null;
  if v.slug is null then return null; end if;
  gid := private.guest_by_key(v.slug, p_key);
  if gid is null then return null; end if;
  ans := private.guest_answer(gid);
  if ans is distinct from 'hadir' then return jsonb_build_object('answer', ans); end if;
  select coalesce(jsonb_agg(jsonb_build_object('plan', p - 1, 'plan_name', l ->> 'name', 'id', i ->> 'id', 'table', i ->> 'name',
           'chairs', (select count(*) from jsonb_array_elements(i -> 'seat') s where s #>> '{}' = gid::text),
           'x', i -> 'x', 'y', i -> 'y', 'w', l -> 'room' -> 'w', 'h', l -> 'room' -> 'h') order by p), '[]'::jsonb) into hits
    from jsonb_array_elements(coalesce(v.seating_live -> 'layouts', '[]'::jsonb)) with ordinality as a(l, p),
         jsonb_array_elements(coalesce(l -> 'items', '[]'::jsonb)) i
   where jsonb_typeof(i -> 'seat') = 'array' and exists (select 1 from jsonb_array_elements(i -> 'seat') s where s #>> '{}' = gid::text);
  return jsonb_build_object('answer', ans, 'seats', hits,
    'plans', case when coalesce(v.seating_live ->> 'showPlan', 'true') = 'false' then null else private.seat_public(v.seating_live) end);
end $$;

-- ---------------------------------------------------------------- the lists the couple and the team read
create or replace function private.seat_guests(p_slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'party', g.party, 'grp', g.grp,
           'answer', private.guest_answer(g.id)) order by g.created_at), '[]'::jsonb)
  from public.guests g where g.invitation = p_slug;
$$;

create or replace function private.room_invitation(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('slug', v.slug, 'couple', v.couple, 'status', v.status, 'theme', v.theme, 'level', v.level,
           'wording', v.wording, 'draft', v.draft, 'live', v.live is not null, 'submitted_at', v.submitted_at,
           'published_at', v.published_at, 'draft_at', v.draft_at, 'seating_pub_at', v.seating_pub_at,
           'guests', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'phone', g.phone, 'sent_at', g.sent_at,
                       'party', g.party, 'grp', g.grp, 'key', g.key,
                       'answer', private.guest_answer(g.id), 'claim', private.guest_claim(v.slug, g.name))
                       order by g.created_at) from public.guests g where g.invitation = v.slug), '[]'::jsonb))
  from public.invitations v where v.code = p_code and v.status <> 'arsip' limit 1;
$$;

create or replace function public.team_order(t text, p_slug text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare m uuid := private.team_id(t);
begin
  if not private.team_may(m, 'order-view') then return null; end if;
  return jsonb_build_object(
    'guests', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'phone', g.phone, 'sent_at', g.sent_at,
                 'party', g.party, 'grp', g.grp, 'key', g.key,
                 'answer', private.guest_answer(g.id), 'claim', private.guest_claim(p_slug, g.name))
                 order by g.created_at) from public.guests g where g.invitation = p_slug), '[]'::jsonb),
    'rsvps', coalesce((select jsonb_agg(jsonb_build_object('guest', r.guest, 'attending', r.attending, 'headcount', r.headcount, 'at', r.created_at,
                 'sure', r.guest_id is not null) order by r.created_at desc) from public.rsvps r where r.invitation = p_slug), '[]'::jsonb),
    'wishes', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'guest', w.guest, 'body', w.body, 'hidden', w.hidden, 'at', w.created_at,
                 'sure', w.guest_id is not null) order by w.created_at desc) from public.wishes w where w.invitation = p_slug), '[]'::jsonb),
    'seating_pub_at', (select v.seating_pub_at from public.invitations v where v.slug = p_slug));
end $$;

-- ---------------------------------------------------------------- the plan's files: only encrypted ones get in
update storage.buckets set allowed_mime_types = array['application/octet-stream'] where id = 'pm';

create or replace function public.pm_upload_ok(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(p_name, '') ~ '^pm/[a-z0-9-]{3,60}/[a-z0-9]{16}\.enc$'
     and exists (select 1 from private.upload_tickets k
                 where k.prefix = substring(p_name from '^(pm/[a-z0-9-]{3,60}/[a-z0-9]{16})') and k.expires_at > now());
$$;

-- the chat keeps the file's key too
create or replace function public.pm_say(p_who text, p_slug text, p_room text, p_body text, p_file jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; f jsonb; b text := btrim(coalesce(p_body, ''));
begin
  select * into w from private.pm_who(p_who, p_slug);
  if w.slug is null or not w.edit or p_room not in ('bersama', 'tim') or (p_room = 'tim' and w.kind <> 'tim') then return null; end if;
  if jsonb_typeof(p_file) = 'object' and coalesce(p_file ->> 'path', '') ~ ('^pm/' || w.slug || '/[a-z0-9]{16}\.[a-z0-9]{2,5}$') then
    f := jsonb_build_object('path', p_file ->> 'path', 'name', left(coalesce(p_file ->> 'name', 'berkas'), 120), 'type', left(coalesce(p_file ->> 'type', ''), 60),
      'key', case when p_file ->> 'key' ~ '^[A-Za-z0-9_-]{43}$' then p_file ->> 'key' end);
  end if;
  if b = '' and f is null then return jsonb_build_object('ok', false); end if;
  if (select count(*) from public.pm_messages g where g.ref = w.ref and g.at > now() - interval '1 minute') >= 30 then
    return jsonb_build_object('ok', false, 'error', 'cepat');
  end if;
  insert into public.pm_messages (invitation, room, kind, ref, who, body, file) values (w.slug, p_room, w.kind, w.ref, left(w.name, 80), left(b, 4000), f);
  perform private.pm_log(w.kind, w.ref, w.slug, 'obrolan-' || p_room, 'Menulis di obrolan', 'Wrote in the chat of');
  return jsonb_build_object('ok', true);
end $$;

-- ---------------------------------------------------------------- who may call what
revoke all on function private.seat_guests(text), private.room_invitation(text) from public, anon, authenticated;
revoke all on function public.guest_rsvp(text, text, text, int, uuid, text), public.guest_wish(text, text, text, uuid, text),
  public.guest_seat(text, text), public.team_order(text, text), public.pm_say(text, text, text, text, jsonb), public.pm_upload_ok(text) from public;
grant execute on function public.guest_rsvp(text, text, text, int, uuid, text), public.guest_wish(text, text, text, uuid, text),
  public.guest_seat(text, text), public.team_order(text, text), public.pm_say(text, text, text, text, jsonb), public.pm_upload_ok(text) to anon, authenticated;

notify pgrst, 'reload schema';
commit;
