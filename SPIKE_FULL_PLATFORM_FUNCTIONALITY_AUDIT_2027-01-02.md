# SPIKE full-platform functionality audit — 2027-01-02

## Scope

This audit covers the current 30 HTML routes and the shared JavaScript/Supabase integration in this archive. It is an initial dependency and readiness audit, not a claim that all UI behaviour has been browser-tested.

## Live Supabase findings

Project `becydkeobeascweqagde` currently exposes only two application tables in `public`: `posts` and `profiles`. There are no Storage buckets. The only public functions found are four internal trigger/helper functions (`spike_create_profile_for_auth_user`, `spike_posts_set_updated_at`, `spike_profile_set_updated_at`, `spike_profiles_guard_privileged_fields`). None of the 74 application RPC names referenced by the frontend exists yet.

The frontend source references 30 distinct Supabase `.from(...)` resources. These include tables and Storage buckets; `avatars`, `chat-attachments`, `identity-documents`, and `post-media` are bucket references, not relational tables. Table and bucket contracts must be separated and verified before deployment.

## Consequence

The Feed and Profile pages have only their initial database foundations. Feed interactions that depend on likes, comments, media, follows, saved posts, locations and related RPCs cannot be considered functional. Public profile lookup, follow counts/lists, friends, messaging, notifications, rooms, wallet, moderation/admin and identity workflows likewise depend on absent database resources and/or RPCs.

## Source inventory

- HTML routes: 30
- JavaScript modules: 79
- Distinct `.from(...)` resources: 30
- Distinct RPC names: 74
- Live public application tables: 2 (`posts`, `profiles`)
- Live Storage buckets: 0
- Live application RPCs: 0 (four internal trigger/helper functions are present)

## Repair order

1. Reconcile the full database contract against actual frontend read/write callsites: exact columns, types, defaults, foreign keys, constraints, RLS, RPC signatures and Storage object paths.
2. Finish identity/profile and social graph foundations (profiles, follows, blocks, friend requests, privacy-aware public profile RPCs).
3. Finish content/Feed foundations (posts, post media, likes, comments, saved posts, locations, feed and deletion RPCs).
4. Finish messaging and notifications (conversations, members, messages, reactions, notification records/preferences, push subscriptions and realtime policies).
5. Finish rooms/live sessions and their membership, messages, moderation and gift workflows.
6. Finish wallet, purchases, subscriptions, verification and withdrawal workflows with transactional invariants and audit trails.
7. Finish reports, moderation, admin authorization and audit surfaces.
8. Finish Storage buckets and object policies; verify all upload/download/delete paths and private-media signing.
9. Repair page-level loading, empty, error, retry and offline states; check all links, forms, modals, navigation and mobile layouts.
10. Run clean-install database tests, RPC contract tests, RLS tests, page smoke tests and authenticated browser/device tests before calling any page complete.

## Explicit exclusions

Leaked-password protection and Cloudflare secret/environment verification remain excluded from this task list, as previously requested. Do not expose secrets. Do not deploy a partial database baseline or claim end-to-end completion from static tests alone.

## Current local validation

The source test suite initially exposed a stale migration-inventory assertion: two new migration files for the posts and profile foundations were missing from the inventory (29 recorded versus 31 present). The inventory and assertion have been reconciled. Re-run `npm test`, `npm run check`, and Supabase readiness checks after each subsequent change.
