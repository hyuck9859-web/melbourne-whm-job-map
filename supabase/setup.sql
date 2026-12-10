-- Melbourne WHM job map: login sync storage. Run once in Supabase → SQL Editor.
-- One row per signed-in person; row level security lets each person read and write only their own row.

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

-- "계정과 서버 기록 삭제" button: a person can delete their own login (their row goes with it, on delete cascade).
create or replace function public.delete_me() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
