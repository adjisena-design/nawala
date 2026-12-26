-- Repairs to who may write what, 26 Dec 2026. Needs every earlier migration; safe to run twice.
-- Run this BEFORE the pages that come with it go live (ruang.js calls room_guests_edit).
begin;

-- ---------------------------------------------------------------- leads: only through lead_door
drop policy if exists "Visitors can leave their details" on public.leads;
revoke all on public.leads from anon, authenticated;
revoke insert (name, wedding_month, wedding_year, whatsapp, lang, source, theme) on public.leads from anon, authenticated;

-- ---------------------------------------------------------------- the team door
-- Fifty wrong tries from everywhere still close the door, but not to an address that opened it with a right token in
-- the last 30 days, so a stranger can no longer keep the team out. The five tries per address hold for everyone.
-- Only a hash of the address is kept, for 30 days.
create table if not exists private.door_known (ip_hash text primary key, at timestamptz not null default now());
alter table private.door_known enable row level security;
revoke all on private.door_known from public, anon, authenticated;

create or replace function private.door_left(p_ip text) returns int
language sql stable security definer set search_path = '' as $$
  select case
    when (select count(*) from private.door_tries d where d.at > now() - interval '15 minutes') >= 50
     and not exists (select 1 from private.door_known k
                     where k.ip_hash = encode(sha256(convert_to(p_ip, 'UTF8')), 'hex') and k.at > now() - interval '30 days') then 0
    else greatest(0, 5 - (select count(*) from private.door_tries d where d.ip = p_ip and d.at > now() - interval '15 minutes'))::int
  end;
$$;

create or replace function private.team_id(t text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare m uuid; caller text := private.caller_ip(); raw text := coalesce(t, ''); tidy text;
begin
  if private.door_left(caller) = 0 then return null; end if;
  if char_length(raw) between 12 and 128 then
    tidy := upper(regexp_replace(raw, '\s', '', 'g'));
    update public.team_members tm set last_seen_at = now()
     where tm.ended_at is null
       and tm.token_hash in (encode(sha256(convert_to(raw, 'UTF8')), 'hex'), encode(sha256(convert_to(tidy, 'UTF8')), 'hex'))
     returning tm.id into m;
  end if;
  if m is null then
    insert into private.door_tries (ip) values (caller);
    delete from private.door_tries d where d.at < now() - interval '1 day';
  else
    delete from private.door_tries d where d.ip = caller;
    insert into private.door_known as k (ip_hash) values (encode(sha256(convert_to(caller, 'UTF8')), 'hex'))
      on conflict (ip_hash) do update set at = now() where k.at < now() - interval '1 hour';
    delete from private.door_known k where k.at < now() - interval '30 days';
  end if;
  return m;
end $$;

-- ---------------------------------------------------------------- dates that do not exist
create or replace function private.real_date(s text) returns date
language plpgsql immutable set search_path = '' as $$
begin
  if coalesce(s, '') !~ '^\d{4}-\d{2}-\d{2}$' then return null; end if;
  return s::date;
exception when others then return null;
end $$;

create or replace function private.pm_date(p_draft jsonb) returns date
language sql immutable set search_path = '' as $$ select private.real_date(p_draft ->> 'date'); $$;

-- a plan row never keeps a date that looks right but does not exist (one such row stopped the overview of every wedding)
create or replace function private.pm_dates() returns trigger
language plpgsql set search_path = '' as $$
declare k text;
begin
  foreach k in array array['start', 'due', 'paid', 'date'] loop
    if coalesce(new.data ->> k, '') ~ '^\d{4}-\d{2}-\d{2}$' and private.real_date(new.data ->> k) is null then new.data := new.data - k; end if;
  end loop;
  return new;
end $$;
drop trigger if exists pm_items_dates on public.pm_items;
create trigger pm_items_dates before insert or update of data on public.pm_items for each row execute function private.pm_dates();
update public.pm_items i set data = i.data
 where exists (select 1 from unnest(array['start', 'due', 'paid', 'date']) k
               where coalesce(i.data ->> k, '') ~ '^\d{4}-\d{2}-\d{2}$' and private.real_date(i.data ->> k) is null);

-- ---------------------------------------------------------------- the plan: deleting never takes the team's own rows
create or replace function public.pm_save(p_who text, p_slug text, p_ops jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  w record; o jsonb; rid uuid; prev record; par uuid; dat jsonb; team boolean; n int := 0; kinds text[] := '{}';
begin
  select * into w from private.pm_who(p_who, p_slug);
  if w.slug is null or not w.edit then return null; end if;
  if jsonb_typeof(p_ops) <> 'array' or jsonb_array_length(p_ops) > 200 then return jsonb_build_object('ok', false, 'error', 'bentuk'); end if;
  team := w.kind = 'tim';
  for o in select * from jsonb_array_elements(p_ops) loop
    if coalesce(o ->> 'id', '') !~ '^[0-9a-f-]{36}$' then continue; end if;
    rid := (o ->> 'id')::uuid;
    select i.kind, i.team_only, i.data, i.invitation into prev from public.pm_items i where i.id = rid;
    if prev.invitation is not null and prev.invitation <> w.slug then continue; end if;
    if prev.invitation is not null and prev.team_only and not team then continue; end if;
    if (o ->> 'del')::boolean is true then
      if prev.invitation is not null then
        -- a couple cannot see the team's own rows under this one, so deleting must not take those along: the branch
        -- then stays with the team alone, and the couple no longer sees it
        if not team and exists (
          with recursive down as (select i.id, i.team_only from public.pm_items i where i.parent = rid
                                  union select c.id, c.team_only from public.pm_items c join down on c.parent = down.id)
          select 1 from down where down.team_only) then
          with recursive down as (select rid as id
                                  union select c.id from public.pm_items c join down on c.parent = down.id)
          update public.pm_items i set team_only = true, updated_by = w.name, updated_at = now() from down where i.id = down.id;
        else
          delete from public.pm_items i where i.id = rid;
        end if;
        n := n + 1; kinds := kinds || prev.kind;
      end if;
      continue;
    end if;
    dat := o -> 'data';
    if dat is null or jsonb_typeof(dat) <> 'object' or octet_length(dat::text) > 20000 then continue; end if;
    if not team then dat := (dat - 'tim') || coalesce(jsonb_build_object('tim', prev.data -> 'tim'), '{}'::jsonb); end if;
    dat := jsonb_strip_nulls(dat);
    -- files and receipts must sit in this wedding's own folder of the pm bucket
    if dat ? 'path' and coalesce(dat ->> 'path', '') !~ ('^pm/' || w.slug || '/[a-z0-9]{16}\.[a-z0-9]{2,5}$') then dat := dat - 'path'; end if;
    if jsonb_typeof(dat -> 'files') = 'array' then
      dat := jsonb_set(dat, '{files}', coalesce((select jsonb_agg(f) from jsonb_array_elements(dat -> 'files') f
        where coalesce(f ->> 'path', '') ~ ('^pm/' || w.slug || '/[a-z0-9]{16}\.[a-z0-9]{2,5}$')), '[]'::jsonb));
    end if;
    par := null;
    if coalesce(o ->> 'parent', '') ~ '^[0-9a-f-]{36}$' and (o ->> 'parent')::uuid <> rid then
      select i.id into par from public.pm_items i where i.id = (o ->> 'parent')::uuid and i.invitation = w.slug and (team or not i.team_only);
    end if;
    if prev.invitation is null then
      if coalesce(o ->> 'kind', '') not in ('tugas', 'rab', 'bayar', 'vendor', 'acara', 'rapat', 'setuju', 'berkas', 'ingat') then continue; end if;
      insert into public.pm_items (id, invitation, kind, parent, sort, team_only, data, created_kind, created_by, updated_by)
      values (rid, w.slug, o ->> 'kind', par, coalesce((o ->> 'sort')::int, 0), team and coalesce((o ->> 'team_only')::boolean, false),
              dat, w.kind, w.name, w.name);
      kinds := kinds || (o ->> 'kind');
    else
      update public.pm_items i set data = dat, parent = case when o ? 'parent' then par else i.parent end,
        sort = coalesce((o ->> 'sort')::int, i.sort),
        team_only = case when team and o ? 'team_only' then coalesce((o ->> 'team_only')::boolean, false) else i.team_only end,
        updated_by = w.name, updated_at = now()
       where i.id = rid;
      kinds := kinds || prev.kind;
    end if;
    n := n + 1;
  end loop;
  if n > 0 then
    perform private.pm_log(w.kind, w.ref, w.slug, 'persiapan', 'Mengubah persiapan', 'Changed the plan of');
  end if;
  return jsonb_build_object('ok', true, 'n', n, 'at', now());
end $$;

-- ---------------------------------------------------------------- the seating plan: colours are colours, numbers are numbers
create or replace function private.seat_shape(p jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select
    not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p -> 'groups') = 'array' then p -> 'groups' else '[]'::jsonb end) g
                where jsonb_typeof(g) <> 'object' or coalesce(g ->> 'color', '#000000') !~ '^#[0-9A-Fa-f]{6}$')
    and not exists (select 1 from jsonb_array_elements(p -> 'layouts') l
                where jsonb_typeof(l) <> 'object'
                   or coalesce(jsonb_typeof(l -> 'room' -> 'w'), 'null') not in ('number', 'null')
                   or coalesce(jsonb_typeof(l -> 'room' -> 'h'), 'null') not in ('number', 'null')
                   or coalesce(jsonb_typeof(l -> 'bgOp'), 'null') not in ('number', 'null')
                   or (coalesce(l ->> 'bg', '') <> '' and l ->> 'bg' !~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$')
                   or coalesce(jsonb_typeof(l -> 'items'), 'null') not in ('array', 'null'))
    and not exists (select 1 from jsonb_array_elements(p -> 'layouts') l,
                    jsonb_array_elements(case when jsonb_typeof(l -> 'items') = 'array' then l -> 'items' else '[]'::jsonb end) i
                where jsonb_typeof(i) <> 'object' or coalesce(i ->> 'type', '') !~ '^[a-z]{2,12}$' or coalesce(i ->> 'id', '') !~ '^[A-Za-z0-9_-]{1,64}$'
                   or coalesce(i ->> 'color', '#000000') !~ '^#[0-9A-Fa-f]{6}$'
                   or exists (select 1 from unnest(array['x', 'y', 'w', 'h', 'r', 'seats', 'rows', 'cols', 'cap']) k
                              where coalesce(jsonb_typeof(i -> k), 'null') not in ('number', 'null')));
$$;

create or replace function public.seating_save(p_who text, p_slug text, p_key text, p_seating jsonb, p_guests jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; l jsonb;
begin
  select * into w from private.seat_who(p_who, p_slug);
  if w.slug is null then return null; end if;
  if p_seating is null or jsonb_typeof(p_seating) <> 'object' or jsonb_typeof(p_seating -> 'layouts') <> 'array'
     or jsonb_array_length(p_seating -> 'layouts') > 12 or octet_length(p_seating::text) > 900000
     or not private.seat_shape(p_seating) then
    return jsonb_build_object('ok', false, 'error', 'bentuk');
  end if;
  l := private.seat_lock(w.slug, p_key, w.name, w.kind);
  if not (l ->> 'mine')::boolean then return jsonb_build_object('ok', false, 'lock', l); end if;
  update public.invitations v set seating = p_seating, seating_at = now() where v.slug = w.slug;
  if jsonb_typeof(p_guests) = 'array' and jsonb_array_length(p_guests) <= 1500 then
    update public.guests g
       set party = greatest(1, least(20, coalesce((e ->> 'party')::int, g.party))),
           grp = case when e ? 'grp' then nullif(left(btrim(coalesce(e ->> 'grp', '')), 40), '') else g.grp end
      from jsonb_array_elements(p_guests) e
     where g.invitation = w.slug and (e ->> 'id') ~ '^[0-9a-f-]{36}$' and g.id = (e ->> 'id')::uuid;
  end if;
  perform private.seat_log(w.kind, w.ref, w.slug, 'denah', 'Menyusun denah dan kursi', 'Worked on the floor plan and seats');
  return jsonb_build_object('ok', true, 'at', now());
end $$;

-- ---------------------------------------------------------------- the guest list, one change at a time
-- p_ops: [{op: 'add', name, phone, party, grp} | {op: 'del', id} | {op: 'sent', id}], 1500 at most. Answers the list as
-- it now stands (null for a code that no longer works), so a second phone's guests stay and show up.
create or replace function public.room_guests_edit(p_code text, p_ops jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s text := private.room_slug(p_code); o jsonb; nm text; ph text; cnt int;
begin
  if s is null or p_ops is null or jsonb_typeof(p_ops) <> 'array' or jsonb_array_length(p_ops) > 1500 then return null; end if;
  perform 1 from public.invitations v where v.slug = s for update;   -- two phones wait for each other
  select count(*) into cnt from public.guests g where g.invitation = s;
  for o in select * from jsonb_array_elements(p_ops) loop
    if o ->> 'op' = 'add' then
      nm := left(btrim(regexp_replace(coalesce(o ->> 'name', ''), '\s+', ' ', 'g')), 80);
      ph := nullif(regexp_replace(coalesce(o ->> 'phone', ''), '[^0-9]', '', 'g'), '');
      if ph !~ '^[0-9]{8,15}$' then ph := null; end if;
      if nm = '' or cnt >= 1500 or exists (select 1 from public.guests g where g.invitation = s and lower(g.name) = lower(nm)) then continue; end if;
      insert into public.guests (invitation, name, phone, party, grp, created_at)
      values (s, nm, ph, case when (o ->> 'party') ~ '^[0-9]{1,2}$' then greatest(1, least(20, (o ->> 'party')::int)) else 1 end,
              nullif(left(btrim(coalesce(o ->> 'grp', '')), 40), ''), clock_timestamp());
      cnt := cnt + 1;
    elsif coalesce(o ->> 'id', '') ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then
      if o ->> 'op' = 'del' then delete from public.guests g where g.invitation = s and g.id = (o ->> 'id')::uuid;
      elsif o ->> 'op' = 'sent' then update public.guests g set sent_at = coalesce(g.sent_at, now()) where g.invitation = s and g.id = (o ->> 'id')::uuid;
      end if;
    end if;
  end loop;
  select count(*) into cnt from public.guests g where g.invitation = s;
  perform private.log_couple(private.norm_code(p_code), 'tamu', 'Memperbarui daftar tamu (' || cnt || ' tamu)', 'Updated their guest list (' || cnt || ' guests)', interval '10 minutes');
  return private.room_invitation(private.norm_code(p_code)) -> 'guests';
end $$;

revoke all on function private.door_left(text), private.team_id(text), private.real_date(text), private.pm_date(jsonb), private.pm_dates(),
  private.seat_shape(jsonb) from public, anon, authenticated;
revoke all on function public.room_guests_edit(text, jsonb) from public;
grant execute on function public.room_guests_edit(text, jsonb) to anon, authenticated;

commit;
