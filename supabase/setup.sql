-- Melbourne WHM job map: login sync storage. Run once in Supabase → SQL Editor (running it again is safe).
--
-- user_state   one row per signed-in person (their own devices): saved posts, hidden posts, checklist, job alert read marks.
-- spaces       "같이 관리": two people share one tracker. Made and joined only through the functions below.
-- space_state  the shared tracker and checklist of a space (one row, rev counts writes so two phones never overwrite
--              each other: a write only lands on the rev it read).
-- space_log    who changed what and when (status, memo with the previous text, date, inspection, checklist).
-- Row level security: each person reads and writes only their own row and the space they belong to.

-- ---------- personal row ----------
create table if not exists public.user_state (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint user_state_size check (pg_column_size(data) < 1000000)
);

alter table public.user_state enable row level security;

drop policy if exists "read own row" on public.user_state;
drop policy if exists "insert own row" on public.user_state;
drop policy if exists "update own row" on public.user_state;
drop policy if exists "delete own row" on public.user_state;
create policy "read own row"   on public.user_state for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own row" on public.user_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own row" on public.user_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own row" on public.user_state for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.user_state from anon;
grant select, insert, update, delete on public.user_state to authenticated;

-- ---------- shared space ----------
create table if not exists public.spaces (
  id          uuid primary key default gen_random_uuid(),
  invite_code text not null unique,
  created_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists public.space_members (
  space_id  uuid not null references public.spaces (id) on delete cascade,
  user_id   uuid not null references auth.users (id) on delete cascade,
  name      text not null check (char_length(name) between 1 and 20),
  joined_at timestamptz not null default now(),
  primary key (space_id, user_id)
);
-- one space per person
create unique index if not exists space_members_one_space on public.space_members (user_id);

create table if not exists public.space_state (
  space_id   uuid primary key references public.spaces (id) on delete cascade,
  rev        bigint not null default 0,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  constraint space_state_size check (pg_column_size(data) < 1000000)
);

create table if not exists public.space_log (
  id       text primary key check (char_length(id) between 8 and 40),   -- made on the phone, so a retry never doubles
  space_id uuid not null references public.spaces (id) on delete cascade,
  user_id  uuid default auth.uid() references auth.users (id) on delete set null,
  name     text not null default '' check (char_length(name) <= 20),
  at       timestamptz not null,
  entry    jsonb not null,
  constraint space_log_size check (pg_column_size(entry) < 8000)
);
create index if not exists space_log_space_at on public.space_log (space_id, at desc);

-- is the signed-in person a member of space s (used by the policies; security definer so it can read members)
create or replace function public.is_member(s uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.space_members m where m.space_id = s and m.user_id = (select auth.uid()));
$$;
revoke all on function public.is_member(uuid) from public, anon;
grant execute on function public.is_member(uuid) to authenticated;

alter table public.spaces        enable row level security;
alter table public.space_members enable row level security;
alter table public.space_state   enable row level security;
alter table public.space_log     enable row level security;

drop policy if exists "members read space"   on public.spaces;
drop policy if exists "members read members" on public.space_members;
drop policy if exists "rename myself"        on public.space_members;
drop policy if exists "members read state"   on public.space_state;
drop policy if exists "members write state"  on public.space_state;
drop policy if exists "members read log"     on public.space_log;
drop policy if exists "members add log"      on public.space_log;
create policy "members read space"   on public.spaces        for select to authenticated using ((select public.is_member(id)));
create policy "members read members" on public.space_members for select to authenticated using ((select public.is_member(space_id)));
create policy "rename myself"        on public.space_members for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "members read state"   on public.space_state   for select to authenticated using ((select public.is_member(space_id)));
create policy "members write state"  on public.space_state   for update to authenticated using ((select public.is_member(space_id))) with check ((select public.is_member(space_id)));
create policy "members read log"     on public.space_log     for select to authenticated using ((select public.is_member(space_id)));
create policy "members add log"      on public.space_log     for insert to authenticated with check ((select auth.uid()) = user_id and (select public.is_member(space_id)));

revoke all on public.spaces, public.space_members, public.space_state, public.space_log from anon, authenticated;
grant select on public.spaces to authenticated;
grant select on public.space_members to authenticated;
grant update (name) on public.space_members to authenticated;
grant select on public.space_state to authenticated;
grant update (rev, data, updated_at, updated_by) on public.space_state to authenticated;
grant select, insert on public.space_log to authenticated;

-- start a space: the caller becomes its first member and gets an invite code (8 letters/digits)
create or replace function public.create_space(p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  n   text := left(btrim(coalesce(p_name, '')), 20);
  s   uuid;
  c   text := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if n = '' then raise exception 'name_required'; end if;
  if exists (select 1 from public.space_members where user_id = uid) then raise exception 'already_in_space'; end if;
  insert into public.spaces (invite_code, created_by) values (c, uid) returning id into s;
  insert into public.space_members (space_id, user_id, name) values (s, uid, n);
  insert into public.space_state (space_id) values (s);
  return jsonb_build_object('space_id', s, 'invite_code', c);
end $$;

-- join with an invite code; a space holds two people
create or replace function public.join_space(p_code text, p_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  n   text := left(btrim(coalesce(p_name, '')), 20);
  s   uuid;
  cur uuid;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if n = '' then raise exception 'name_required'; end if;
  select id into s from public.spaces where invite_code = upper(btrim(coalesce(p_code, '')));
  if s is null then raise exception 'bad_code'; end if;
  select space_id into cur from public.space_members where user_id = uid;
  if cur = s then
    update public.space_members set name = n where space_id = s and user_id = uid;
    return s;
  end if;
  if cur is not null then raise exception 'already_in_space'; end if;
  if (select count(*) from public.space_members where space_id = s) >= 2 then raise exception 'space_full'; end if;
  insert into public.space_members (space_id, user_id, name) values (s, uid, n);
  return s;
end $$;

-- a new invite code (the old one stops working)
create or replace function public.new_invite_code() returns text
language plpgsql security definer set search_path = '' as $$
declare
  c text := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  s uuid;
begin
  select space_id into s from public.space_members where user_id = (select auth.uid());
  if s is null then raise exception 'not_in_space'; end if;
  update public.spaces set invite_code = c where id = s;
  return c;
end $$;

-- leave the space; the last one out deletes it with its shared tracker and log
create or replace function public.leave_space() returns void
language plpgsql security definer set search_path = '' as $$
declare s uuid;
begin
  delete from public.space_members where user_id = (select auth.uid()) returning space_id into s;
  if s is not null and not exists (select 1 from public.space_members where space_id = s) then
    delete from public.spaces where id = s;
  end if;
end $$;

-- "계정과 서버 기록 삭제": a person deletes their own login and personal row; a space nobody is left in goes too
create or replace function public.delete_me() returns void
language plpgsql security definer set search_path = '' as $$
declare s uuid;
begin
  select space_id into s from public.space_members where user_id = (select auth.uid());
  delete from auth.users where id = (select auth.uid());
  if s is not null and not exists (select 1 from public.space_members where space_id = s) then
    delete from public.spaces where id = s;
  end if;
end $$;

revoke all on function public.create_space(text), public.join_space(text, text), public.new_invite_code(),
  public.leave_space(), public.delete_me() from public, anon;
grant execute on function public.create_space(text), public.join_space(text, text), public.new_invite_code(),
  public.leave_space(), public.delete_me() to authenticated;
