# SPIKE Feed `public.posts` table fix — 2027-01-02

## Result

Applied migration `20270102103704_spike_posts_feed_foundation` to Supabase project `becydkeobeascweqagde`. The `public.posts` relation now exists in the exposed `public` schema, and PostgREST schema reload was requested.

## Feed contract implemented

- `id uuid primary key` (client publisher supplies UUID)
- `author_id uuid not null references auth.users(id) on delete cascade`
- `body text` (nullable to support media-only posts)
- `visibility text not null default 'public'`, constrained to `public`, `followers`, `private`
- `comments_enabled boolean not null default true`
- `status text not null default 'published'`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()` with database trigger
- Body length limited to 10,000 characters

Indexes cover public chronological Feed pagination, author timelines and status/created ordering.

## Security

RLS is enabled. Authenticated users can read published public posts and their own posts; insert, update and delete are owner-only. UPDATE has both `USING` and `WITH CHECK` ownership predicates. The `author_id` foreign key targets `auth.users`, so this fix does not assume a missing `profiles` table.

**Important limitation:** `followers` visibility is intentionally not readable by other users until the `follows` table and its approved relationship policy are deployed. This is fail-closed (no unintended exposure), but follower-only Feed access is not yet restored. Anonymous reads are not granted.

## Remote verification

- `public.posts` exists.
- Eight columns verified through Supabase table introspection.
- Primary key and `auth.users(id)` foreign key verified.
- RLS enabled.
- Four policies verified.
- Three explicit indexes plus primary-key index verified.
- Updated-at trigger verified.
- PostgREST schema reload requested.
- No post rows inserted; no user content changed.

## Remaining Feed dependencies

`profiles`, `post_media`, `post_likes`, `comments`, `saved_posts`, `post_locations` and `follows` remain separate schema work. The current Feed loader treats author-profile/media and ranking metrics as optional/fallback paths, but Following mode and complete engagement/media features require those relations. This migration specifically fixes the reported missing `posts` relation; it does not claim the entire content domain is deployed.
