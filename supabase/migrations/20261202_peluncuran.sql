-- Peluncuran: Nawala's own launch plan inside the team console (2 Dec 2026). Owner's decisions:
--   * The business itself gets a project board, built from Persiapan's engine (WBS, kanban, gantt, RAB, reminders,
--     meetings, files) instead of a new tool. Team only: owner and superadmins (rank 2). Admins and couples never see it.
--   * The board shows estimated hours of open tasks (data.jam) against the hours a week set on the project.
-- An internal project is a row in pm_projects; its items, chat and files use the same tables and functions as a wedding,
-- keyed by the project's slug where a wedding uses the invitation's address. A project's slug can never be an invitation
-- address (private.slug_free refuses it), so the three foreign keys to invitations become triggers.
-- Run after 20261127_hidup_themes.sql. Safe to run twice (the plan is seeded once).

begin;

-- ---------------------------------------------------------------- the project
create table if not exists public.pm_projects (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$'),
  name text not null,
  name_en text,
  date date,                                  -- the target day ("hari H" of the project)
  hours int not null default 10 check (hours between 1 and 80),   -- hours a week available for it
  seeded boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.pm_projects enable row level security;
revoke all on public.pm_projects from public, anon, authenticated;

-- items, messages and reads no longer point only at invitations
alter table public.pm_items drop constraint if exists pm_items_invitation_fkey;
alter table public.pm_messages drop constraint if exists pm_messages_invitation_fkey;
alter table public.pm_reads drop constraint if exists pm_reads_invitation_fkey;

create or replace function private.pm_follow() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    delete from public.pm_items i where i.invitation = old.slug;
    delete from public.pm_messages g where g.invitation = old.slug;
    delete from public.pm_reads r where r.invitation = old.slug;
    return old;
  end if;
  if new.slug is distinct from old.slug then
    update public.pm_items i set invitation = new.slug where i.invitation = old.slug;
    update public.pm_messages g set invitation = new.slug where g.invitation = old.slug;
    update public.pm_reads r set invitation = new.slug where r.invitation = old.slug;
  end if;
  return new;
end $$;
drop trigger if exists pm_follow_del on public.invitations;
create trigger pm_follow_del after delete on public.invitations for each row execute function private.pm_follow();
drop trigger if exists pm_follow_upd on public.invitations;
create trigger pm_follow_upd after update of slug on public.invitations for each row execute function private.pm_follow();
drop trigger if exists pm_follow_del on public.pm_projects;
create trigger pm_follow_del after delete on public.pm_projects for each row execute function private.pm_follow();

-- an invitation can never take a project's address
create or replace function private.slug_free(p_slug text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(p_slug, '') ~ '^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$'
     and p_slug not in ('tim', 'ruang', 'undangan', 'assets', 'supabase', 'cloudflare', 'admin', 'api', 'www', 'index',
                        'favicon', 'robots', 'sitemap', 'cname', 'readme', 'claude', 'u', 'contoh', 'nawala', 'login', 'masuk',
                        'tema', 'koleksi', 'layanan', 'faq', 'mitra', 'kabar', 'paket', 'demo', 'tools', 'sayembara', 'docs',
                        'peluncuran')
     and not exists (select 1 from public.invitations v where v.slug = p_slug)
     and not exists (select 1 from public.pm_projects p where p.slug = p_slug);
$$;

-- ---------------------------------------------------------------- who is asking
create or replace function private.pm_who(p_who text, p_slug text,
  out slug text, out name text, out kind text, out ref text, out edit boolean, out money boolean)
language plpgsql security definer set search_path = '' as $$
declare m uuid; v record;
begin
  if upper(coalesce(p_who, '')) like 'NAWALA-TIM-%' then
    m := private.team_id(p_who);
    if exists (select 1 from public.pm_projects p where p.slug = p_slug) then
      -- an internal project: owner and superadmins only
      if m is null or private.team_rank(m) < 2 then return; end if;
      slug := p_slug; name := private.team_name(m); kind := 'tim'; ref := m::text; edit := true; money := true;
      return;
    end if;
    if not private.team_may(m, 'order-view') then return; end if;
    select x.slug into slug from public.invitations x where x.slug = p_slug;
    if slug is null then return; end if;
    name := private.team_name(m); kind := 'tim'; ref := m::text;
    edit := private.team_may(m, 'order-edit'); money := private.team_may(m, 'order-money');
  else
    select x.slug, x.pm_until, x.draft, a.code, a.label into v
      from public.invitations x join public.access_codes a on a.code = x.code
     where a.code = private.norm_code(p_who) and x.status <> 'arsip' and a.ended_at is null limit 1;
    if v.slug is null or (coalesce(p_slug, '') <> '' and p_slug <> v.slug) then return; end if;
    if coalesce(v.pm_until, private.pm_date(v.draft) + 30) < current_date then return; end if;
    slug := v.slug; name := coalesce(v.label, 'Pasangan'); kind := 'pasangan'; ref := v.code; edit := true; money := false;
  end if;
end $$;

create or replace function private.pm_log(p_kind text, p_ref text, p_slug text, p_key text, p_id text, p_en text) returns void
language plpgsql security definer set search_path = '' as $$
declare nm text; en text;
begin
  if p_kind = 'tim' then
    select v.couple into nm from public.invitations v where v.slug = p_slug;
    if nm is null then select p.name, coalesce(p.name_en, p.name) into nm, en from public.pm_projects p where p.slug = p_slug; end if;
    perform private.log_team(p_ref::uuid, p_key || ':' || p_slug, p_id || ' ' || coalesce(nm, p_slug), p_en || ' ' || coalesce(en, nm, p_slug), interval '10 minutes');
  else
    perform private.log_couple(p_ref, p_key, p_id, p_en, interval '10 minutes');
  end if;
end $$;

-- ---------------------------------------------------------------- reading
create or replace function public.pm_open(p_who text, p_slug text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; v record; j record; team boolean;
begin
  select * into w from private.pm_who(p_who, p_slug);
  if w.slug is null then return null; end if;
  team := w.kind = 'tim';
  select p.* into j from public.pm_projects p where p.slug = w.slug;
  if j.slug is not null then
    return jsonb_build_object('slug', j.slug, 'couple', j.name, 'couple_en', coalesce(j.name_en, j.name), 'status', 'proyek',
      'internal', true, 'hours', j.hours, 'date', j.date, 'full', false, 'until', null, 'until_set', false, 'events', '[]'::jsonb,
      'as', 'tim', 'me', w.name, 'ref', w.ref, 'edit', true, 'money', true, 'now', now(),
      'items', private.pm_rows(j.slug, true), 'dir', private.pm_dir(true), 'unread', private.pm_unread(j.slug, w.ref, true),
      'members', coalesce((select jsonb_agg(jsonb_build_object('id', tm.id, 'name', tm.name) order by tm.name)
                           from public.team_members tm where tm.ended_at is null), '[]'::jsonb));
  end if;
  perform private.pm_seed(w.slug, 'undangan');
  select x.slug, x.couple, x.status, x.theme, x.pm_full, x.pm_until, private.pm_date(x.draft) as wed, x.draft -> 'events' as events into v
    from public.invitations x where x.slug = w.slug;
  if v.pm_full then perform private.pm_seed(w.slug, 'penuh'); end if;
  return jsonb_build_object('slug', v.slug, 'couple', v.couple, 'status', v.status, 'theme', v.theme,
    'date', v.wed, 'full', v.pm_full, 'until', coalesce(v.pm_until, v.wed + 30), 'until_set', v.pm_until is not null,
    'events', case when jsonb_typeof(v.events) = 'array' then v.events else '[]'::jsonb end,
    'as', w.kind, 'me', w.name, 'ref', case when team then w.ref end, 'edit', w.edit, 'money', w.money, 'now', now(),
    'items', private.pm_rows(v.slug, team), 'dir', private.pm_dir(team), 'unread', private.pm_unread(v.slug, w.ref, team),
    'members', coalesce((select jsonb_agg(jsonb_build_object('id', tm.id, 'name', tm.name) order by tm.name)
                         from public.team_members tm where tm.ended_at is null), '[]'::jsonb));
end $$;

-- a wedding: the full layer and the couple's end date. A project: its target day and the hours a week.
create or replace function public.pm_set(p_who text, p_slug text, p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; p jsonb := coalesce(p_patch, '{}'::jsonb);
begin
  select * into w from private.pm_who(p_who, p_slug);
  if w.slug is null or w.kind <> 'tim' or not w.money then return null; end if;
  if exists (select 1 from public.pm_projects j where j.slug = w.slug) then
    update public.pm_projects j set
      date = case when coalesce(p ->> 'date', '') ~ '^\d{4}-\d{2}-\d{2}$' then (p ->> 'date')::date else j.date end,
      hours = case when coalesce(p ->> 'hours', '') ~ '^\d{1,2}$' and (p ->> 'hours')::int between 1 and 80 then (p ->> 'hours')::int else j.hours end
     where j.slug = w.slug;
    perform private.pm_log('tim', w.ref, w.slug, 'proyek-atur', 'Mengubah tanggal atau jam kerja', 'Changed the date or weekly hours of');
    return public.pm_open(p_who, w.slug);
  end if;
  update public.invitations v set
    pm_full = case when p ? 'full' then coalesce((p ->> 'full')::boolean, false) else v.pm_full end,
    pm_until = case when p ? 'until' then case when coalesce(p ->> 'until', '') ~ '^\d{4}-\d{2}-\d{2}$' then (p ->> 'until')::date end else v.pm_until end
   where v.slug = w.slug;
  if (p ->> 'full')::boolean is true then perform private.pm_seed(w.slug, 'penuh'); end if;
  perform private.pm_log('tim', w.ref, w.slug, 'persiapan-paket',
    case when p ? 'full' then case when (p ->> 'full')::boolean then 'Menyalakan perencanaan pernikahan penuh untuk' else 'Mematikan perencanaan pernikahan penuh untuk' end else 'Mengubah batas akses persiapan' end,
    case when p ? 'full' then case when (p ->> 'full')::boolean then 'Turned on full wedding planning for' else 'Turned off full wedding planning for' end else 'Changed the plan access end for' end);
  return public.pm_open(p_who, w.slug);
end $$;

-- the team's view: weddings as before, plus internal projects for owner and superadmins
create or replace function public.pm_board(t text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare m uuid := private.team_id(t); me text; boss boolean;
begin
  if not private.team_may(m, 'order-view') then return null; end if;
  me := m::text; boss := private.team_rank(m) >= 2;
  return jsonb_build_object('now', now(), 'me', me,
    'projects', case when boss then coalesce((select jsonb_agg(jsonb_build_object(
        'slug', j.slug, 'name', j.name, 'name_en', coalesce(j.name_en, j.name), 'date', j.date, 'hours', j.hours,
        'tasks', (select count(*) from public.pm_items i where i.invitation = j.slug and i.kind = 'tugas' and not exists (select 1 from public.pm_items c where c.parent = i.id and c.kind = 'tugas')),
        'done', (select count(*) from public.pm_items i where i.invitation = j.slug and i.kind = 'tugas' and i.data ->> 'status' = 'selesai' and not exists (select 1 from public.pm_items c where c.parent = i.id and c.kind = 'tugas')),
        'late', (select count(*) from public.pm_items i where i.invitation = j.slug and i.kind = 'tugas' and coalesce(i.data ->> 'status', 'belum') <> 'selesai'
                   and coalesce(i.data ->> 'due', '') ~ '^\d{4}-\d{2}-\d{2}$' and (i.data ->> 'due')::date < current_date
                   and not exists (select 1 from public.pm_items c where c.parent = i.id and c.kind = 'tugas')),
        'waiting', (select count(*) from public.pm_items i where i.invitation = j.slug and i.kind = 'setuju' and coalesce(i.data ->> 'status', 'menunggu') = 'menunggu')
      ) order by j.date nulls last, j.created_at) from public.pm_projects j), '[]'::jsonb) else '[]'::jsonb end,
    'weddings', coalesce((select jsonb_agg(jsonb_build_object(
        'slug', v.slug, 'couple', v.couple, 'status', v.status, 'date', private.pm_date(v.draft), 'full', v.pm_full,
        'tasks', (select count(*) from public.pm_items i where i.invitation = v.slug and i.kind = 'tugas' and not exists (select 1 from public.pm_items c where c.parent = i.id and c.kind = 'tugas')),
        'done', (select count(*) from public.pm_items i where i.invitation = v.slug and i.kind = 'tugas' and i.data ->> 'status' = 'selesai' and not exists (select 1 from public.pm_items c where c.parent = i.id and c.kind = 'tugas')),
        'first', (select min(i.data ->> 'start') from public.pm_items i where i.invitation = v.slug and i.kind = 'tugas'),
        'last', (select max(i.data ->> 'due') from public.pm_items i where i.invitation = v.slug and i.kind = 'tugas'),
        'waiting', coalesce((select g.kind = 'pasangan' from public.pm_messages g where g.invitation = v.slug and g.room = 'bersama' order by g.id desc limit 1), false),
        'unread', private.pm_unread(v.slug, me, true)
      ) order by private.pm_date(v.draft) nulls last, v.created_at) from public.invitations v where v.status <> 'arsip'), '[]'::jsonb),
    'due', coalesce((select jsonb_agg(x order by x ->> 'due') from (
        select jsonb_build_object('slug', i.invitation, 'couple', v.couple, 'type', 'tugas', 'id', i.id, 'title', coalesce(i.data ->> 'title', ''),
                 'due', i.data ->> 'due', 'who', i.data ->> 'who', 'status', i.data ->> 'status') as x
          from public.pm_items i join public.invitations v on v.slug = i.invitation
         where v.status <> 'arsip' and i.kind = 'tugas' and coalesce(i.data ->> 'status', 'belum') <> 'selesai'
           and coalesce(i.data ->> 'due', '') ~ '^\d{4}-\d{2}-\d{2}$' and (i.data ->> 'due')::date <= current_date + 7
           and not exists (select 1 from public.pm_items c where c.parent = i.id and c.kind = 'tugas')
        union all
        select jsonb_build_object('slug', i.invitation, 'couple', j.name, 'type', 'tugas', 'id', i.id, 'title', coalesce(i.data ->> 'title', ''),
                 'due', i.data ->> 'due', 'who', i.data ->> 'who', 'status', i.data ->> 'status')
          from public.pm_items i join public.pm_projects j on j.slug = i.invitation
         where boss and i.kind = 'tugas' and coalesce(i.data ->> 'status', 'belum') <> 'selesai'
           and coalesce(i.data ->> 'due', '') ~ '^\d{4}-\d{2}-\d{2}$' and (i.data ->> 'due')::date <= current_date + 7
           and not exists (select 1 from public.pm_items c where c.parent = i.id and c.kind = 'tugas')
        union all
        select jsonb_build_object('slug', i.invitation, 'couple', v.couple, 'type', 'bayar', 'id', i.id,
                 'title', coalesce(p.data ->> 'item', '') || ' (' || coalesce(i.data ->> 'stage', 'dp') || ')', 'due', i.data ->> 'due', 'amount', i.data -> 'amount')
          from public.pm_items i join public.pm_items p on p.id = i.parent join public.invitations v on v.slug = i.invitation
         where v.status <> 'arsip' and i.kind = 'bayar' and coalesce(i.data ->> 'paid', '') = ''
           and coalesce(i.data ->> 'due', '') ~ '^\d{4}-\d{2}-\d{2}$' and (i.data ->> 'due')::date <= current_date + 7
        limit 400) q(x)), '[]'::jsonb),
    'load', coalesce((select jsonb_object_agg(k, n) from (
        select coalesce(i.data ->> 'who', '') as k, count(*) as n
          from public.pm_items i join public.invitations v on v.slug = i.invitation
         where v.status <> 'arsip' and i.kind = 'tugas' and coalesce(i.data ->> 'status', 'belum') <> 'selesai'
           and not exists (select 1 from public.pm_items c where c.parent = i.id and c.kind = 'tugas')
         group by 1) l), '{}'::jsonb),
    'members', coalesce((select jsonb_agg(jsonb_build_object('id', tm.id, 'name', tm.name) order by tm.name)
                         from public.team_members tm where tm.ended_at is null), '[]'::jsonb));
end $$;

revoke all on function private.pm_follow() from public, anon, authenticated;
revoke all on function private.slug_free(text), private.pm_who(text, text), private.pm_log(text, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.pm_open(text, text), public.pm_set(text, text, jsonb), public.pm_board(text) from public;
grant execute on function public.pm_open(text, text), public.pm_set(text, text, jsonb), public.pm_board(text) to anon, authenticated;

-- ---------------------------------------------------------------- the launch project
insert into public.pm_projects (slug, name, name_en, date, hours)
select 'peluncuran', 'Peluncuran Nawala', 'Nawala launch', date '2027-01-10', 10
 where not exists (select 1 from public.invitations v where v.slug = 'peluncuran')
on conflict (slug) do nothing;

-- The plan itself (tasks, decisions, budget lines) is seeded by a separate script that is not in this repository,
-- because the repository is public and the plan is internal. It lives in the owner's Nawala project on claude.ai
-- (product/peluncuran-launch-board-2026-12-02.md) and marks pm_projects.seeded when it has run.

commit;
