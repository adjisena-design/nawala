-- The guest camera is a paid extra, sold by size: 50, 100 or 150 guests (owner, 28 Dec 2026: "cost extra", "scale the price for
-- bigger weddings", "cap max only for 150 guest"). Prices live in kamera/inti.js, not here. Runs after 20261229_kamera.sql,
-- before the pages that came with it. Safe to run twice.
--   * invitations.cam_size: how many guests were bought; 0 for every order until the team (rank 2 and above, the ones who may
--     touch payments) opens it. It is the guest limit, whatever the page sends. 15 shots a guest at most.
--   * 0: the couple cannot set it up, guests cannot open or send anything. Settings, photos and the QR stay; on again and all is back.
begin;

alter table public.invitations add column if not exists cam_size int not null default 0 check (cam_size in (0, 50, 100, 150));

-- everything the couple or the team does with the camera goes through here
create or replace function private.cam_who(p_who text, p_slug text,
  out slug text, out name text, out kind text, out ref text)
language plpgsql security definer set search_path = '' as $$
declare w record;
begin
  select * into w from private.pm_who(p_who, p_slug);
  if w.slug is null or not w.edit or not exists (select 1 from public.invitations v where v.slug = w.slug and v.cam_size > 0) then return; end if;
  slug := w.slug; name := w.name; kind := w.kind; ref := w.ref;
end $$;

-- everything a guest's phone does goes through here
create or replace function private.cam_guest(p_slug text, p_key text, p_token text,
  out slug text, out cam jsonb, out guest uuid, out name text)
language plpgsql stable security definer set search_path = '' as $$
begin
  select v.slug, v.cam into slug, cam from public.invitations v
   where v.slug = p_slug and v.cam_size > 0 and v.cam_key is not null and v.cam_key = coalesce(p_key, '') and v.status <> 'arsip'
     and (v.cam ->> 'on')::boolean;
  if slug is null or coalesce(p_token, '') = '' then return; end if;
  select g.id, g.name into guest, name from public.cam_guests g
   where g.invitation = p_slug and g.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
end $$;

-- what p_who's order has bought: {size, slug, couple, may}; size 0 = not bought, may = this person can change it. Null = nothing to say.
create or replace function public.cam_offer(p_who text, p_slug text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; v record;
begin
  select * into w from private.pm_who(p_who, p_slug);
  if w.slug is null then return null; end if;
  select x.couple, x.cam_size into v from public.invitations x where x.slug = w.slug;
  if not found then return null; end if;
  return jsonb_build_object('size', v.cam_size, 'slug', w.slug, 'couple', v.couple, 'may', w.kind = 'tim' and coalesce(w.money, false));
end $$;

create or replace function public.cam_sell(p_who text, p_slug text, p_size int) returns int
language plpgsql security definer set search_path = '' as $$
declare w record;
begin
  select * into w from private.pm_who(p_who, p_slug);
  if w.slug is null or w.kind <> 'tim' or not coalesce(w.money, false) or p_size is null or p_size not in (0, 50, 100, 150) then return null; end if;
  update public.invitations v set cam_size = p_size,
         cam = case when v.cam is not null and p_size > 0 then jsonb_set(v.cam, '{guests}', to_jsonb(p_size)) else v.cam end
   where v.slug = w.slug;
  if not found then return null; end if;
  perform private.pm_log(w.kind, w.ref, w.slug, 'kamera-paket',
    case when p_size > 0 then 'Membuka kamera tamu ' || p_size || ' tamu untuk' else 'Menutup kamera tamu untuk' end,
    case when p_size > 0 then 'Opened the guest camera, ' || p_size || ' guests, for' else 'Closed the guest camera for' end);
  return p_size;
end $$;

-- as before, with the size that was bought and 15 shots at most
create or replace function public.cam_set(p_who text, p_slug text, p_cam jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; c jsonb := private.cam_shape(p_cam); k text;
begin
  select * into w from private.cam_who(p_who, p_slug);
  if w.slug is null then return null; end if;
  if c is null then return jsonb_build_object('ok', false, 'error', 'bentuk'); end if;
  c := c || jsonb_build_object('shots', least(15, (c ->> 'shots')::int), 'guests', (select v.cam_size from public.invitations v where v.slug = w.slug));
  update public.invitations v set cam = c,
         cam_key = coalesce(v.cam_key, substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
   where v.slug = w.slug returning v.cam_key into k;
  perform private.pm_log(w.kind, w.ref, w.slug, 'kamera', 'Mengatur kamera tamu', 'Set up the guest camera of');
  return jsonb_build_object('ok', true, 'cam', c, 'key', k, 'from', private.cam_from(c), 'to', private.cam_to(c));
end $$;

revoke all on function private.cam_who(text, text), private.cam_guest(text, text, text) from public, anon, authenticated;
revoke all on function public.cam_offer(text, text), public.cam_sell(text, text, int) from public;
grant execute on function public.cam_offer(text, text), public.cam_sell(text, text, int) to anon, authenticated;

commit;
