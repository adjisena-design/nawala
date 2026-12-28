-- Kamera Tamu, the guest camera (28 Dec 2026). A digital disposable camera: guests scan a QR at the venue, type their
-- name and take a limited number of photos in the browser; the photos land in one gallery for the couple.
--   * invitations.cam (settings, see private.cam_shape) and cam_key (the secret in the QR; a new key closes the old QR).
--   * cam_guests: one row per phone that joined. The phone keeps a random token; only its sha256 is stored here.
--   * cam_photos: one row per shot. The row is made when the phone asks for an upload ticket ("tunggu") and becomes
--     "ada" once the files are really in the bucket. p_shot is the phone's own id for a shot, so a retry after bad
--     signal never uses up a second shot.
--   * The window is the couple's date, start and end in their own time zone; an end at or before the start is past
--     midnight. Shots taken inside the window may still arrive for 24 hours after it.
--   * Who sees the photos: "langsung" (every guest, at once), "selesai" (every guest, once the window has closed) or
--     "pasangan" (the couple and the team only). A guest always sees their own.
--   * Setup and gallery: the couple's code for their own order (until 30 days after the wedding) or a team token,
--     through private.pm_who. Open to every order for now.
--   * Files: public bucket "kamera" under one-off names of 16 random characters; addresses are only handed out by these
--     functions and the bucket cannot be listed. A deleted photo is written to private.cam_trash, which is the only
--     thing that lets a page remove the file itself.
-- Run after 20261202_peluncuran.sql. Safe to run twice.

begin;

alter table public.invitations
  add column if not exists cam jsonb,
  add column if not exists cam_key text;

create table if not exists public.cam_guests (
  id uuid primary key default gen_random_uuid(),
  invitation text not null references public.invitations (slug) on delete cascade on update cascade,
  name text not null check (char_length(name) between 1 and 40),
  token_hash text not null unique,
  created_at timestamptz not null default now()
);
create index if not exists cam_guests_inv on public.cam_guests (invitation);
alter table public.cam_guests enable row level security;
revoke all on public.cam_guests from public, anon, authenticated;

create table if not exists public.cam_photos (
  id bigint generated always as identity primary key,
  invitation text not null references public.invitations (slug) on delete cascade on update cascade,
  guest uuid not null references public.cam_guests (id) on delete cascade,
  shot uuid not null,
  path text not null unique,
  state text not null default 'tunggu' check (state in ('tunggu', 'ada')),
  hidden boolean not null default false,
  taken_at timestamptz not null default now(),
  unique (guest, shot)
);
create index if not exists cam_photos_inv on public.cam_photos (invitation, id) where state = 'ada';
alter table public.cam_photos enable row level security;
revoke all on public.cam_photos from public, anon, authenticated;

-- names of deleted files, so that the page may remove them from the bucket
create table if not exists private.cam_trash (path text primary key, at timestamptz not null default now());
alter table private.cam_trash enable row level security;
revoke all on private.cam_trash from public, anon, authenticated;

-- ---------------------------------------------------------------- the address /kamera/ belongs to Nawala
create or replace function private.slug_free(p_slug text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(p_slug, '') ~ '^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$'
     and p_slug not in ('tim', 'ruang', 'undangan', 'assets', 'supabase', 'cloudflare', 'admin', 'api', 'www', 'index',
                        'favicon', 'robots', 'sitemap', 'cname', 'readme', 'claude', 'u', 'contoh', 'nawala', 'login', 'masuk',
                        'tema', 'koleksi', 'layanan', 'faq', 'mitra', 'kabar', 'paket', 'demo', 'tools', 'sayembara', 'docs',
                        'peluncuran', 'kamera')
     and not exists (select 1 from public.invitations v where v.slug = p_slug)
     and not exists (select 1 from public.pm_projects p where p.slug = p_slug);
$$;

-- ---------------------------------------------------------------- settings
-- Takes whatever the page sends and answers a clean set; null when the date or the hours make no sense.
create or replace function private.cam_shape(p jsonb) returns jsonb
language plpgsql stable set search_path = '' as $$
declare d date; n int; s int; po jsonb;
begin
  if p is null or jsonb_typeof(p) <> 'object' or octet_length(p::text) > 6000 then return null; end if;
  if coalesce(p ->> 'date', '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(p ->> 'start', '') !~ '^([01]\d|2[0-3]):[0-5]\d$'
     or coalesce(p ->> 'end', '') !~ '^([01]\d|2[0-3]):[0-5]\d$' then return null; end if;
  begin d := (p ->> 'date')::date; exception when others then return null; end;
  n := case when p ->> 'guests' ~ '^\d{1,4}$' then (p ->> 'guests')::int else 100 end;
  s := case when p ->> 'shots' ~ '^\d{1,3}$' then (p ->> 'shots')::int else 15 end;
  po := case when jsonb_typeof(p -> 'poster') = 'object' then p -> 'poster' else '{}'::jsonb end;
  return jsonb_build_object(
    'on', coalesce(p -> 'on' = 'true'::jsonb, false),
    'guests', greatest(10, least(1000, n)), 'shots', greatest(3, least(36, s)),
    'title', left(btrim(coalesce(p ->> 'title', '')), 60),
    'date', to_char(d, 'YYYY-MM-DD'), 'start', p ->> 'start', 'end', p ->> 'end',
    'zone', case when p ->> 'zone' in ('WIB', 'WITA', 'WIT') then p ->> 'zone' else 'WIB' end,
    'filter', case when p ->> 'filter' ~ '^[a-z]{3,12}$' then p ->> 'filter' else 'asli' end,
    'stamp', coalesce(p -> 'stamp' <> 'false'::jsonb, true),
    'reveal', case when p ->> 'reveal' in ('langsung', 'selesai', 'pasangan') then p ->> 'reveal' else 'selesai' end,
    'poster', jsonb_build_object(
      'style', case when po ->> 'style' ~ '^[a-z]{3,12}$' then po ->> 'style' else 'mawar' end,
      'head', left(coalesce(po ->> 'head', ''), 60), 'line', left(coalesce(po ->> 'line', ''), 140), 'foot', left(coalesce(po ->> 'foot', ''), 80)));
end $$;

create or replace function private.cam_from(c jsonb) returns timestamptz
language sql immutable set search_path = '' as $$
  select ((c ->> 'date') || ' ' || (c ->> 'start') || case c ->> 'zone' when 'WITA' then '+08' when 'WIT' then '+09' else '+07' end)::timestamptz;
$$;
create or replace function private.cam_to(c jsonb) returns timestamptz
language sql immutable set search_path = '' as $$
  select ((c ->> 'date') || ' ' || (c ->> 'end') || case c ->> 'zone' when 'WITA' then '+08' when 'WIT' then '+09' else '+07' end)::timestamptz
         + case when (c ->> 'end') <= (c ->> 'start') then interval '1 day' else interval '0' end;
$$;

-- ---------------------------------------------------------------- setup: the couple, or the team
create or replace function private.cam_who(p_who text, p_slug text,
  out slug text, out name text, out kind text, out ref text)
language plpgsql security definer set search_path = '' as $$
declare w record;
begin
  select * into w from private.pm_who(p_who, p_slug);
  if w.slug is null or not w.edit or not exists (select 1 from public.invitations v where v.slug = w.slug) then return; end if;
  slug := w.slug; name := w.name; kind := w.kind; ref := w.ref;
end $$;

create or replace function private.cam_list(p_slug text, p_after bigint, p_public boolean, p_guest uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'path', x.path, 'who', x.name, 'at', x.taken_at)
           || case when p_public then jsonb_build_object('mine', x.guest = p_guest) else jsonb_build_object('hidden', x.hidden) end
           order by x.id), '[]'::jsonb)
  from (select f.id, f.path, f.taken_at, f.hidden, f.guest, g.name
          from public.cam_photos f join public.cam_guests g on g.id = f.guest
         where f.invitation = p_slug and f.state = 'ada' and f.id > coalesce(p_after, 0) and (not p_public or not f.hidden)
         order by f.id limit 500) x;
$$;

-- p_after: only photos with a higher id; 500 at a time ("more" says there are others)
create or replace function public.cam_room(p_who text, p_slug text default null, p_after bigint default 0) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; v record; l jsonb;
begin
  select * into w from private.cam_who(p_who, p_slug);
  if w.slug is null then return null; end if;
  select x.couple, x.cam, x.cam_key, x.draft into v from public.invitations x where x.slug = w.slug;
  l := private.cam_list(w.slug, p_after, false, null);
  return jsonb_build_object('slug', w.slug, 'couple', v.couple, 'as', w.kind, 'cam', v.cam, 'key', v.cam_key, 'now', now(),
    'from', case when v.cam is not null then private.cam_from(v.cam) end, 'to', case when v.cam is not null then private.cam_to(v.cam) end,
    'date', v.draft ->> 'date', 'zone', v.draft ->> 'zone', 'cover', v.draft -> 'photos' ->> 'cover', 'bride', v.draft -> 'bride' ->> 'short', 'groom', v.draft -> 'groom' ->> 'short',
    'events', case when jsonb_typeof(v.draft -> 'events') = 'array' then v.draft -> 'events' else '[]'::jsonb end,
    'guests', (select count(*) from public.cam_guests g where g.invitation = w.slug),
    'count', (select count(*) from public.cam_photos f where f.invitation = w.slug and f.state = 'ada'),
    'photos', l, 'more', jsonb_array_length(l) = 500);
end $$;

create or replace function public.cam_set(p_who text, p_slug text, p_cam jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; c jsonb := private.cam_shape(p_cam); k text;
begin
  select * into w from private.cam_who(p_who, p_slug);
  if w.slug is null then return null; end if;
  if c is null then return jsonb_build_object('ok', false, 'error', 'bentuk'); end if;
  update public.invitations v set cam = c,
         cam_key = coalesce(v.cam_key, substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
   where v.slug = w.slug returning v.cam_key into k;
  perform private.pm_log(w.kind, w.ref, w.slug, 'kamera', 'Mengatur kamera tamu', 'Set up the guest camera of');
  return jsonb_build_object('ok', true, 'cam', c, 'key', k, 'from', private.cam_from(c), 'to', private.cam_to(c));
end $$;

-- a new key: every printed QR stops working, phones that already joined with the old one too
create or replace function public.cam_key_renew(p_who text, p_slug text) returns text
language plpgsql security definer set search_path = '' as $$
declare w record; k text;
begin
  select * into w from private.cam_who(p_who, p_slug);
  if w.slug is null then return null; end if;
  update public.invitations v set cam_key = substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)
   where v.slug = w.slug and v.cam is not null returning v.cam_key into k;
  perform private.pm_log(w.kind, w.ref, w.slug, 'kamera-kunci', 'Mengganti QR kamera tamu', 'Replaced the guest camera QR of');
  return k;
end $$;

-- p_act: 'sembunyi' (guests no longer see it), 'tampil', 'hapus' (gone for good; answers the files to remove)
create or replace function public.cam_photo_act(p_who text, p_slug text, p_ids bigint[], p_act text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; gone jsonb;
begin
  select * into w from private.cam_who(p_who, p_slug);
  if w.slug is null then return null; end if;
  if p_act not in ('sembunyi', 'tampil', 'hapus') or coalesce(array_length(p_ids, 1), 0) not between 1 and 500 then return jsonb_build_object('ok', false); end if;
  if p_act <> 'hapus' then
    update public.cam_photos f set hidden = p_act = 'sembunyi' where f.invitation = w.slug and f.id = any (p_ids);
    return jsonb_build_object('ok', true);
  end if;
  with d as (delete from public.cam_photos f where f.invitation = w.slug and f.id = any (p_ids) returning f.path),
       n as (select d.path || s.x as p from d cross join (values ('.jpg'), ('-t.jpg')) s(x)),
       i as (insert into private.cam_trash (path) select n.p from n on conflict do nothing)
  select coalesce(jsonb_agg(n.p), '[]'::jsonb) into gone from n;
  perform private.pm_log(w.kind, w.ref, w.slug, 'kamera-hapus', 'Menghapus foto tamu', 'Deleted guest photos of');
  return jsonb_build_object('ok', true, 'files', gone);
end $$;

-- ---------------------------------------------------------------- the guest's phone
create or replace function private.cam_guest(p_slug text, p_key text, p_token text,
  out slug text, out cam jsonb, out guest uuid, out name text)
language plpgsql stable security definer set search_path = '' as $$
begin
  select v.slug, v.cam into slug, cam from public.invitations v
   where v.slug = p_slug and v.cam_key is not null and v.cam_key = coalesce(p_key, '') and v.status <> 'arsip'
     and (v.cam ->> 'on')::boolean;
  if slug is null or coalesce(p_token, '') = '' then return; end if;
  select g.id, g.name into guest, name from public.cam_guests g
   where g.invitation = p_slug and g.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
end $$;

create or replace function private.cam_state(p_slug text, p_cam jsonb, p_guest uuid, p_name text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('couple', v.couple, 'bride', v.draft -> 'bride' ->> 'short', 'groom', v.draft -> 'groom' ->> 'short',
    'cover', v.draft -> 'photos' ->> 'cover', 'title', p_cam ->> 'title', 'date', p_cam ->> 'date', 'start', p_cam ->> 'start', 'end', p_cam ->> 'end', 'zone', p_cam ->> 'zone',
    'shots', (p_cam ->> 'shots')::int, 'filter', p_cam ->> 'filter', 'stamp', (p_cam ->> 'stamp')::boolean, 'reveal', p_cam ->> 'reveal',
    'from', private.cam_from(p_cam), 'to', private.cam_to(p_cam), 'now', now(), 'me', p_name,
    'used', case when p_guest is null then 0 else (select count(*) from public.cam_photos f where f.guest = p_guest) end,
    'full', p_guest is null and (select count(*) from public.cam_guests g where g.invitation = p_slug) >= (p_cam ->> 'guests')::int)
  from public.invitations v where v.slug = p_slug;
$$;

create or replace function public.cam_open(p_slug text, p_key text, p_token text default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g record;
begin
  select * into g from private.cam_guest(p_slug, p_key, p_token);
  if g.slug is null then return null; end if;
  return private.cam_state(g.slug, g.cam, g.guest, g.name);
end $$;

-- everyone at the venue shares one address, so there is no limit per address: the number of guests is the limit
create or replace function public.cam_join(p_slug text, p_key text, p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g record; nm text := left(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), 40); tok text; gid uuid;
begin
  select * into g from private.cam_guest(p_slug, p_key, null);
  if g.slug is null or nm = '' then return null; end if;
  if now() > private.cam_to(g.cam) then return jsonb_build_object('error', 'selesai'); end if;
  perform 1 from public.invitations v where v.slug = g.slug for update;
  if (select count(*) from public.cam_guests x where x.invitation = g.slug) >= (g.cam ->> 'guests')::int then
    return jsonb_build_object('error', 'penuh');
  end if;
  tok := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.cam_guests (invitation, name, token_hash) values (g.slug, nm, encode(sha256(convert_to(tok, 'UTF8')), 'hex')) returning id into gid;
  return private.cam_state(g.slug, g.cam, gid, nm) || jsonb_build_object('token', tok);
end $$;

-- one shot: answers where to upload (<path>.jpg and <path>-t.jpg), or why not. The same p_shot gives the same path.
create or replace function public.cam_ticket(p_slug text, p_key text, p_token text, p_shot uuid, p_at timestamptz default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  g record; f record; nonce text := ''; pre text; i int; at timestamptz; a timestamptz; b timestamptz;
  abc constant text := 'abcdefghijkmnpqrstuvwxyz23456789';
  raw bytea := decode(replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''), 'hex');
begin
  select * into g from private.cam_guest(p_slug, p_key, p_token);
  if g.guest is null or p_shot is null then return null; end if;
  perform 1 from public.cam_guests x where x.id = g.guest for update;
  a := private.cam_from(g.cam); b := private.cam_to(g.cam);
  select x.path, x.state into f from public.cam_photos x where x.guest = g.guest and x.shot = p_shot;
  if f.state = 'ada' then return jsonb_build_object('done', true); end if;
  if now() < a then return jsonb_build_object('error', 'belum'); end if;
  if now() > b + interval '24 hours' then return jsonb_build_object('error', 'selesai'); end if;
  pre := f.path;
  if pre is null then
    if (select count(*) from public.cam_photos x where x.guest = g.guest) >= (g.cam ->> 'shots')::int then return jsonb_build_object('error', 'habis'); end if;
    at := least(coalesce(p_at, now()), now());
    if at > b then return jsonb_build_object('error', 'selesai'); end if;
    for i in 0..15 loop nonce := nonce || substr(abc, 1 + (get_byte(raw, i) % 32), 1); end loop;
    pre := 'kamera/' || g.slug || '/' || nonce;
    insert into public.cam_photos (invitation, guest, shot, path, taken_at) values (g.slug, g.guest, p_shot, pre, greatest(at, a));
  end if;
  insert into private.upload_tickets (prefix, target) values (pre, 'kamera:' || g.slug)
  on conflict (prefix) do update set expires_at = now() + interval '15 minutes';
  return jsonb_build_object('path', pre);
end $$;

-- the phone says both files are up; the bucket is asked before anyone is shown the photo
create or replace function public.cam_done(p_slug text, p_key text, p_token text, p_shot uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare g record; p text;
begin
  select * into g from private.cam_guest(p_slug, p_key, p_token);
  if g.guest is null then return null; end if;
  select x.path into p from public.cam_photos x where x.guest = g.guest and x.shot = p_shot;
  if p is null or (select count(*) from storage.objects o where o.bucket_id = 'kamera' and o.name in (p || '.jpg', p || '-t.jpg')) < 2 then return false; end if;
  update public.cam_photos x set state = 'ada' where x.guest = g.guest and x.shot = p_shot;
  return true;
end $$;

create or replace function public.cam_gallery(p_slug text, p_key text, p_token text, p_after bigint default 0) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g record; open boolean; l jsonb;
begin
  select * into g from private.cam_guest(p_slug, p_key, p_token);
  if g.slug is null then return null; end if;
  open := g.cam ->> 'reveal' = 'langsung' or (g.cam ->> 'reveal' = 'selesai' and now() > private.cam_to(g.cam));
  l := private.cam_list(g.slug, p_after, true, g.guest);
  if not open then
    l := (select coalesce(jsonb_agg(e order by (e ->> 'id')::bigint), '[]'::jsonb) from (
            select jsonb_build_object('id', f.id, 'path', f.path, 'who', g.name, 'at', f.taken_at, 'mine', true) e
              from public.cam_photos f where g.guest is not null and f.guest = g.guest and f.state = 'ada' and f.id > coalesce(p_after, 0)) q);
  end if;
  return jsonb_build_object('open', open, 'reveal', g.cam ->> 'reveal', 'to', private.cam_to(g.cam), 'photos', l, 'more', jsonb_array_length(l) = 500);
end $$;

-- ---------------------------------------------------------------- files
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kamera', 'kamera', true, 3145728, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.cam_upload_ok(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(p_name, '') ~ '^kamera/[a-z0-9-]{3,60}/[a-z0-9]{16}(-t)?\.jpg$'
     and exists (select 1 from private.upload_tickets k
                 where k.prefix = substring(p_name from '^(kamera/[a-z0-9-]{3,60}/[a-z0-9]{16})') and k.expires_at > now());
$$;
create or replace function public.cam_trash_ok(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.cam_trash k where k.path = p_name);
$$;

drop policy if exists "Nawala guest photos with a ticket" on storage.objects;
create policy "Nawala guest photos with a ticket" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'kamera' and public.cam_upload_ok(name));
-- removing a file needs both: seeing it and deleting it. Only names in the trash qualify.
drop policy if exists "Nawala deleted guest photos seen" on storage.objects;
create policy "Nawala deleted guest photos seen" on storage.objects for select to anon, authenticated
  using (bucket_id = 'kamera' and public.cam_trash_ok(name));
drop policy if exists "Nawala deleted guest photos removed" on storage.objects;
create policy "Nawala deleted guest photos removed" on storage.objects for delete to anon, authenticated
  using (bucket_id = 'kamera' and public.cam_trash_ok(name));

-- ---------------------------------------------------------------- who may call what
revoke all on function private.slug_free(text), private.cam_shape(jsonb), private.cam_from(jsonb), private.cam_to(jsonb), private.cam_who(text, text),
  private.cam_list(text, bigint, boolean, uuid), private.cam_guest(text, text, text), private.cam_state(text, jsonb, uuid, text)
  from public, anon, authenticated;
revoke all on function public.cam_room(text, text, bigint), public.cam_set(text, text, jsonb), public.cam_key_renew(text, text),
  public.cam_photo_act(text, text, bigint[], text), public.cam_open(text, text, text), public.cam_join(text, text, text),
  public.cam_ticket(text, text, text, uuid, timestamptz), public.cam_done(text, text, text, uuid), public.cam_gallery(text, text, text, bigint),
  public.cam_upload_ok(text), public.cam_trash_ok(text) from public;
grant execute on function public.cam_room(text, text, bigint), public.cam_set(text, text, jsonb), public.cam_key_renew(text, text),
  public.cam_photo_act(text, text, bigint[], text), public.cam_open(text, text, text), public.cam_join(text, text, text),
  public.cam_ticket(text, text, text, uuid, timestamptz), public.cam_done(text, text, text, uuid), public.cam_gallery(text, text, text, bigint),
  public.cam_upload_ok(text), public.cam_trash_ok(text) to anon, authenticated;

commit;
