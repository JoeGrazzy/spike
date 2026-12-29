-- Account-level mute management. Users can only see, add, and remove their own mute rows.
create table if not exists public.spike_muted_users (
  user_id uuid not null references auth.users(id) on delete cascade,
  muted_user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint spike_muted_users_not_self check (user_id <> muted_user_id),
  constraint spike_muted_users_pkey primary key (user_id, muted_user_id)
);

alter table public.spike_muted_users enable row level security;

drop policy if exists "Users can read their muted accounts" on public.spike_muted_users;
create policy "Users can read their muted accounts"
on public.spike_muted_users for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can mute accounts" on public.spike_muted_users;
create policy "Users can mute accounts"
on public.spike_muted_users for insert
to authenticated
with check ((select auth.uid()) = user_id and user_id <> muted_user_id);

drop policy if exists "Users can unmute accounts" on public.spike_muted_users;
create policy "Users can unmute accounts"
on public.spike_muted_users for delete
to authenticated
using ((select auth.uid()) = user_id);

-- New public-schema tables are not automatically exposed through the Data API.
grant usage on schema public to authenticated;
grant select, insert, delete on public.spike_muted_users to authenticated;
