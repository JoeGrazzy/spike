-- SPIKE Web Push v2: standards-based Web Push for the existing Supabase PWA.
-- Secrets are provisioned separately into Supabase Vault; never commit them here.

create extension if not exists pg_net with schema extensions;

create table if not exists public.spike_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null check (endpoint like 'https://%'),
  p256dh text not null,
  auth text not null,
  content_encoding text not null default 'aes128gcm' check (content_encoding in ('aes128gcm','aesgcm')),
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_success_at timestamptz,
  failure_count integer not null default 0 check (failure_count >= 0),
  disabled_at timestamptz,
  unique (user_id, endpoint)
);

create index if not exists spike_push_subscriptions_active_user_idx
  on public.spike_push_subscriptions (user_id)
  where disabled_at is null;

alter table public.spike_push_subscriptions enable row level security;
revoke all on public.spike_push_subscriptions from anon, authenticated;
grant select, insert, update, delete on public.spike_push_subscriptions to authenticated;

drop policy if exists "Users read their own push subscriptions" on public.spike_push_subscriptions;
create policy "Users read their own push subscriptions"
  on public.spike_push_subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users create their own push subscriptions" on public.spike_push_subscriptions;
create policy "Users create their own push subscriptions"
  on public.spike_push_subscriptions for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update their own push subscriptions" on public.spike_push_subscriptions;
create policy "Users update their own push subscriptions"
  on public.spike_push_subscriptions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete their own push subscriptions" on public.spike_push_subscriptions;
create policy "Users delete their own push subscriptions"
  on public.spike_push_subscriptions for delete to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.spike_notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferences jsonb not null default '{}'::jsonb check (jsonb_typeof(preferences) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.spike_notification_preferences enable row level security;
revoke all on public.spike_notification_preferences from anon, authenticated;
grant select, insert, update, delete on public.spike_notification_preferences to authenticated;

drop policy if exists "Users manage their own notification preferences" on public.spike_notification_preferences;
create policy "Users manage their own notification preferences"
  on public.spike_notification_preferences for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- The Edge Function uses its server-side service key to call this function.
-- It is deliberately not executable by anon/authenticated clients.
create or replace function public.spike_web_push_get_secrets()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $function$
  select coalesce(jsonb_object_agg(name, decrypted_secret), '{}'::jsonb)
  from vault.decrypted_secrets
  where name in (
    'spike_web_push_vapid_private',
    'spike_web_push_vapid_public',
    'spike_web_push_webhook_token'
  );
$function$;
revoke all on function public.spike_web_push_get_secrets() from public, anon, authenticated;
grant execute on function public.spike_web_push_get_secrets() to service_role;

create or replace function private.dispatch_spike_web_push()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_project_url text;
  v_publishable_key text;
  v_webhook_token text;
begin
  select decrypted_secret into v_project_url
    from vault.decrypted_secrets where name = 'spike_web_push_project_url';
  select decrypted_secret into v_publishable_key
    from vault.decrypted_secrets where name = 'spike_web_push_publishable_key';
  select decrypted_secret into v_webhook_token
    from vault.decrypted_secrets where name = 'spike_web_push_webhook_token';

  if coalesce(v_project_url, '') = '' or coalesce(v_publishable_key, '') = ''
     or coalesce(v_webhook_token, '') = '' then
    raise warning 'SPIKE Web Push is not provisioned in Supabase Vault; notification row remains saved without push dispatch.';
    return new;
  end if;

  perform net.http_post(
    url := rtrim(v_project_url, '/') || '/functions/v1/send-web-push',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', v_publishable_key,
      'Authorization', 'Bearer ' || v_webhook_token
    ),
    body := jsonb_build_object(
      'type', tg_op,
      'table', tg_table_name,
      'schema', tg_table_schema,
      'record', to_jsonb(new),
      'old_record', null
    ),
    timeout_milliseconds := 2000
  );
  return new;
end;
$function$;

revoke all on function private.dispatch_spike_web_push() from public, anon, authenticated;
drop trigger if exists spike_notifications_web_push_insert on public.notifications;
create trigger spike_notifications_web_push_insert
after insert on public.notifications
for each row execute function private.dispatch_spike_web_push();
