-- Keep a browser push endpoint bound to only one SPIKE account at a time.
-- This prevents notifications for a previously signed-in account appearing after account switching.
alter table public.spike_push_subscriptions
  drop constraint if exists spike_push_subscriptions_user_id_endpoint_key;

alter table public.spike_push_subscriptions
  add constraint spike_push_subscriptions_endpoint_key unique (endpoint);
