# SPIKE social relationship repair — 2027-01-02

## Live Supabase deployment
Project: `becydkeobeascweqagde`

Applied migrations:
- `spike_social_relationships_foundation`
- `spike_social_relationship_read_rpcs`

Live verification confirmed:
- `public.follows` and `public.blocks` exist.
- RLS is enabled on both tables.
- Participant-only read policies are installed.
- Pair uniqueness and self-edge checks are installed.
- The following RPCs exist: `spike_send_friend_request`, `spike_accept_friend_request`, `spike_decline_friend_request`, `spike_cancel_friend_request`, `spike_unfriend`, `spike_block_member`, `spike_unblock_member`, `spike_list_mutual_friends`, `spike_list_incoming_friend_requests`, `spike_list_outgoing_friend_requests`, `spike_is_member_blocked`.
- PostgREST schema reload was requested.

## Frontend consistency fixes
- Feed overflow-menu blocking now uses `spike_block_member` instead of direct table insertion.
- Unfriend no longer falls back to direct client-side deletion if its secured RPC fails.

## Security notes
The relationship mutation/read RPCs intentionally use `SECURITY DEFINER` because direct DML is revoked. They set an empty `search_path`, qualify database objects, derive the actor from `auth.uid()`, validate target IDs, and have execute privileges granted only to `authenticated` (with PUBLIC/anon revoked). Supabase's security advisor reports the general authenticated SECURITY DEFINER lint; it should be reviewed as an intentional, narrowly-granted RPC pattern, not ignored without review.

## Remaining work
This is one domain slice, not a claim that SPIKE is fully functional. End-to-end authenticated browser tests still require a real client session. The content, messaging, notifications, rooms, financial, moderation, admin, and remaining page dependencies still need implementation and verification.
