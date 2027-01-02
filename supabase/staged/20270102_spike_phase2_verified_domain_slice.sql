-- SPIKE fresh-project candidate slice (NOT YET DEPLOYABLE).
-- Reconstructed from current frontend callers and reviewed source contracts.
-- This file is intentionally outside supabase/migrations until the complete
-- 26-table baseline, dependency order, and cross-domain RLS review are approved.

create table if not exists public.spike_android_device_lock (
  user_id uuid primary key references auth.users(id) on delete cascade,
  device_id text not null check (length(btrim(device_id)) >= 20 and length(device_id) <= 128),
  user_agent text check (user_agent is null or length(user_agent) <= 512),
  updated_at timestamptz not null default now()
);
alter table public.spike_android_device_lock enable row level security;
revoke all on table public.spike_android_device_lock from public, anon, authenticated;

create or replace function public.spike_register_android_device(p_device_id text, p_user_agent text default null)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare v_user_id uuid := auth.uid();
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  if p_device_id is null or length(btrim(p_device_id)) < 20 or length(p_device_id) > 128 then
    raise exception 'Invalid device identifier' using errcode = '22023';
  end if;
  insert into public.spike_android_device_lock(user_id, device_id, user_agent, updated_at)
  values (v_user_id, p_device_id, left(coalesce(p_user_agent, ''), 512), now())
  on conflict (user_id) do update
    set device_id = excluded.device_id, user_agent = excluded.user_agent, updated_at = now();
  return true;
end;
$function$;

create or replace function public.spike_is_current_android_device(p_device_id text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select auth.uid() is not null and exists (
    select 1 from public.spike_android_device_lock d
    where d.user_id = auth.uid() and d.device_id = p_device_id
  );
$function$;
revoke all on function public.spike_register_android_device(text, text) from public, anon;
revoke all on function public.spike_is_current_android_device(text) from public, anon;
grant execute on function public.spike_register_android_device(text, text) to authenticated;
grant execute on function public.spike_is_current_android_device(text) to authenticated;

create table if not exists public.spike_muted_users (
  user_id uuid not null references auth.users(id) on delete cascade,
  muted_user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint spike_muted_users_not_self check (user_id <> muted_user_id),
  constraint spike_muted_users_pkey primary key (user_id, muted_user_id)
);
alter table public.spike_muted_users enable row level security;
revoke all on table public.spike_muted_users from public, anon, authenticated;
drop policy if exists spike_muted_users_select_own on public.spike_muted_users;
create policy spike_muted_users_select_own on public.spike_muted_users
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists spike_muted_users_insert_own on public.spike_muted_users;
create policy spike_muted_users_insert_own on public.spike_muted_users
  for insert to authenticated with check ((select auth.uid()) = user_id and user_id <> muted_user_id);
drop policy if exists spike_muted_users_delete_own on public.spike_muted_users;
create policy spike_muted_users_delete_own on public.spike_muted_users
  for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, delete on public.spike_muted_users to authenticated;

create table if not exists public.spike_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null check (endpoint like 'https://%'),
  p256dh text not null,
  auth text not null,
  content_encoding text not null default 'aes128gcm' check (content_encoding in ('aes128gcm', 'aesgcm')),
  user_agent text check (user_agent is null or length(user_agent) <= 512),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_success_at timestamptz,
  failure_count integer not null default 0 check (failure_count >= 0),
  disabled_at timestamptz,
  constraint spike_push_subscriptions_endpoint_key unique (endpoint)
);
create index if not exists spike_push_subscriptions_active_user_idx
  on public.spike_push_subscriptions(user_id) where disabled_at is null;
alter table public.spike_push_subscriptions enable row level security;
revoke all on table public.spike_push_subscriptions from public, anon, authenticated;
drop policy if exists spike_push_subscriptions_select_own on public.spike_push_subscriptions;
create policy spike_push_subscriptions_select_own on public.spike_push_subscriptions
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists spike_push_subscriptions_insert_own on public.spike_push_subscriptions;
create policy spike_push_subscriptions_insert_own on public.spike_push_subscriptions
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists spike_push_subscriptions_update_own on public.spike_push_subscriptions;
create policy spike_push_subscriptions_update_own on public.spike_push_subscriptions
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists spike_push_subscriptions_delete_own on public.spike_push_subscriptions;
create policy spike_push_subscriptions_delete_own on public.spike_push_subscriptions
  for delete to authenticated using ((select auth.uid()) = user_id);
-- Restrict writable columns: clients cannot forge delivery outcomes or failure counters.
grant select, delete on public.spike_push_subscriptions to authenticated;
grant insert (user_id, endpoint, p256dh, auth, content_encoding, user_agent, updated_at, disabled_at)
  on public.spike_push_subscriptions to authenticated;
grant update (endpoint, p256dh, auth, content_encoding, user_agent, updated_at, disabled_at)
  on public.spike_push_subscriptions to authenticated;

create table if not exists public.spike_notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferences jsonb not null default '{}'::jsonb check (jsonb_typeof(preferences) = 'object'),
  updated_at timestamptz not null default now()
);
alter table public.spike_notification_preferences enable row level security;
revoke all on table public.spike_notification_preferences from public, anon, authenticated;
drop policy if exists spike_notification_preferences_own on public.spike_notification_preferences;
create policy spike_notification_preferences_own on public.spike_notification_preferences
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.spike_notification_preferences to authenticated;
