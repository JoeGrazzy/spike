-- Applied to Supabase project becydkeobeascweqagde on 2027-01-02.
-- Restores the authenticated user's own-profile data path and trusted signup provisioning.
-- Public profile reads remain RPC-only and fail closed until their privacy contracts are implemented.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text,
  display_name text not null default 'SPIKE member',
  spike_id text not null unique,
  role text not null default 'user',
  account_status text not null default 'active',
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  bio text,
  avatar_path text,
  cover_path text,
  website text,
  location text,
  suspension_started_at timestamptz,
  suspension_expires_at timestamptz,
  suspension_reason text,
  suspension_issued_by uuid references auth.users(id) on delete set null,
  status text not null default 'active',
  is_private boolean not null default false,
  presence_visible boolean not null default false,
  message_privacy text not null default 'everyone',
  constraint profiles_username_format check (username is null or username ~ '^[a-z0-9._-]{2,40}$'),
  constraint profiles_display_name_length check (char_length(display_name) between 1 and 80),
  constraint profiles_bio_length check (bio is null or char_length(bio) <= 500),
  constraint profiles_role_check check (role in ('user','admin','owner')),
  constraint profiles_account_status_check check (account_status in ('active','suspended','restricted','deleted')),
  constraint profiles_status_check check (status in ('active','suspended','restricted','deleted')),
  constraint profiles_message_privacy_check check (message_privacy in ('everyone','followers','friends','nobody'))
);

create unique index if not exists profiles_username_lower_unique
  on public.profiles (lower(username)) where username is not null;
create index if not exists profiles_created_at_idx on public.profiles (created_at desc);
create index if not exists profiles_account_status_idx on public.profiles (account_status);
create index if not exists profiles_suspension_issued_by_idx on public.profiles (suspension_issued_by);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select, update on public.profiles to authenticated;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated using (id = (select auth.uid()));
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create or replace function public.spike_profile_set_updated_at()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;
revoke all on function public.spike_profile_set_updated_at() from public, anon, authenticated;
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.spike_profile_set_updated_at();

create or replace function public.spike_profiles_guard_privileged_fields()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if auth.uid() is not null and (
    new.role is distinct from old.role
    or new.account_status is distinct from old.account_status
    or new.is_verified is distinct from old.is_verified
    or new.spike_id is distinct from old.spike_id
    or new.status is distinct from old.status
    or new.suspension_started_at is distinct from old.suspension_started_at
    or new.suspension_expires_at is distinct from old.suspension_expires_at
    or new.suspension_reason is distinct from old.suspension_reason
    or new.suspension_issued_by is distinct from old.suspension_issued_by
  ) then
    raise exception 'Privileged profile fields cannot be changed by the client'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.spike_profiles_guard_privileged_fields() from public, anon, authenticated;
drop trigger if exists profiles_guard_privileged_fields on public.profiles;
create trigger profiles_guard_privileged_fields
before update on public.profiles
for each row execute function public.spike_profiles_guard_privileged_fields();

create or replace function public.spike_create_profile_for_auth_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_spike_id text;
begin
  v_spike_id := 'SP-' || pg_catalog.upper(pg_catalog.substr(pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''), 1, 12));
  insert into public.profiles (id, display_name, spike_id)
  values (
    new.id,
    coalesce(nullif(pg_catalog.left(pg_catalog.btrim(new.raw_user_meta_data ->> 'display_name'), 80), ''), 'SPIKE member'),
    v_spike_id
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.spike_create_profile_for_auth_user() from public, anon, authenticated;
drop trigger if exists spike_auth_user_profile_created on auth.users;
create trigger spike_auth_user_profile_created
after insert on auth.users
for each row execute function public.spike_create_profile_for_auth_user();

-- Backfill existing Auth identities. Only display_name is copied from user-editable metadata.
insert into public.profiles (id, display_name, spike_id)
select u.id,
       coalesce(nullif(pg_catalog.left(pg_catalog.btrim(u.raw_user_meta_data ->> 'display_name'), 80), ''), 'SPIKE member'),
       'SP-' || pg_catalog.upper(pg_catalog.substr(pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''), 1, 12))
from auth.users u
on conflict (id) do nothing;
