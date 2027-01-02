-- Applied to Supabase project becydkeobeascweqagde on 2027-01-02.
-- Scope: restore the missing public.posts relation required by the Feed.
-- Followers-only reads remain fail-closed until the follows relation/policy is deployed.

create table if not exists public.posts (
  id uuid primary key,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text,
  visibility text not null default 'public',
  comments_enabled boolean not null default true,
  status text not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint posts_visibility_check check (visibility in ('public','followers','private')),
  constraint posts_body_length_check check (char_length(coalesce(body,'')) <= 10000)
);

create index if not exists posts_public_feed_created_idx
  on public.posts (created_at desc, id desc)
  where status = 'published' and visibility = 'public';
create index if not exists posts_author_created_idx
  on public.posts (author_id, created_at desc, id desc);
create index if not exists posts_status_created_idx
  on public.posts (status, created_at desc);

alter table public.posts enable row level security;
grant select, insert, update, delete on public.posts to authenticated;

drop policy if exists posts_select_public_or_owner on public.posts;
create policy posts_select_public_or_owner
  on public.posts for select to authenticated
  using ((status = 'published' and visibility = 'public') or author_id = (select auth.uid()));

drop policy if exists posts_insert_own on public.posts;
create policy posts_insert_own
  on public.posts for insert to authenticated
  with check (author_id = (select auth.uid()));

drop policy if exists posts_update_own on public.posts;
create policy posts_update_own
  on public.posts for update to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

drop policy if exists posts_delete_own on public.posts;
create policy posts_delete_own
  on public.posts for delete to authenticated
  using (author_id = (select auth.uid()));

create or replace function public.spike_posts_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;
revoke all on function public.spike_posts_set_updated_at() from public, anon, authenticated;
drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
before update on public.posts
for each row execute function public.spike_posts_set_updated_at();
