# SPIKE Phase Two — Rooms, live sessions and moderation contract

Status: SOURCE-RECONCILED / NOT DEPLOYABLE
Date: 2027-01-02

## Scope and evidence

This contract is derived from `rooms.html`, `room.html`, `js/spike-rooms-controller.js`, `js/spike-room-bootstrap.js`, `js/spike-room-chat.js`, `js/spike-room-features.js`, and `js/spike-session-launch.js`, plus the current database contract inventory. It records frontend-observed behavior; it does not infer missing PostgreSQL types, constraints, function signatures, grants, or policy expressions.

## Observed tables and fields

- `rooms`: `id`, `owner_id`, `title`, `description`, `category`, `visibility`, `status`, `capacity`, `chat_enabled`, `scheduled_at`, `started_at`, `ended_at`, `active_host_id`, `appearance`, `created_at`.
- `room_members`: `room_id`, `user_id`, `member_role`, `joined_at`, `left_at`.
- `room_messages`: `id`, `room_id`, `sender_id`, `body`, `created_at`, `edited_at`, `reply_to_id`, `pinned_at`, `deleted_at` (some fields observed through selected columns and aliases).
- `room_invites`: `room_id`, `invitee_id`, `status`.

These are observed column references, not a complete typed schema. Foreign keys, unique constraints, enum domains, nullability, defaults, and indexes remain to be proven against an authoritative clean baseline.

## Observed RPC surface

`spike_room_accept_invite`, `spike_room_get_reactions`, `spike_room_moderate_member`, `spike_room_react_message`, `spike_room_report`, `spike_room_send_invites`, `spike_room_send_message`, `spike_room_send_reply`, `spike_room_transfer_host`, `spike_room_update_appearance`, `spike_room_update_settings_v2`, `spike_rooms_end`, `spike_rooms_leave`, `spike_rooms_start`, `spike_get_room_gift_catalog`, `spike_send_room_gift`.

Arguments observed at callsites are recorded in the JSON companion. Callsite argument names do not establish SQL parameter types or return contracts.

## Required invariants to implement and verify

1. `rooms.owner_id` must reference the trusted profile/auth identity and cannot be reassigned by an ordinary participant.
2. Room visibility must be enforced server-side on every read and Realtime topic. Private rooms must not be discoverable by unauthorised users.
3. Capacity must be enforced atomically at join time; client-side capacity display is not enforcement.
4. Membership uniqueness must prevent duplicate active memberships for the same `(room_id,user_id)`; leaving and rejoining must preserve an auditable lifecycle.
5. Invites must be scoped to the room, inviter authority, invitee, expiry/status and room visibility; acceptance must be atomic and capacity-aware.
6. Only owner/active host/explicitly authorised co-hosts may change settings, transfer hosting, moderate participants or end a room. Role checks must be server-side, never trusted from browser state.
7. Message send/reply/reaction/report operations must verify active membership, room status, chat-enabled state and moderation restrictions. Replies must reference a message in the same room.
8. Message deletion/editing/pinning must preserve author/host moderation boundaries and audit fields.
9. Realtime uses private topic `spike-room:<room-id>` with membership-based authorization. Broadcast payloads are hints, not authoritative message content or permission grants.
10. Presence is ephemeral and must not be treated as durable membership. Cleanup and bounded reconnect behavior remain client lifecycle concerns.
11. Gift catalog and gift sending cross into wallet/ledger domain; balances and idempotency must be enforced transactionally in the financial domain, not trusted to room UI.
12. Reports and moderation actions need durable actor, target, room, reason/action and timestamp evidence with restricted access.

## Source-level risks requiring resolution before deployment

- Room bootstrap directly inserts a `room_members` listener row and directly updates `left_at` to rejoin. These paths are safe only if RLS/constraints/triggers atomically enforce room visibility, bans, capacity, duplicate membership and lifecycle rules. Prefer a single server-side join/rejoin RPC once its contract is proven.
- Room creation directly inserts `rooms`; RLS must force `owner_id = auth.uid()`, validate allowed visibility/status/category/capacity, and prevent a caller from creating a room already marked live unless the live-start rules are satisfied.
- Rooms listing uses an OR filter for public visibility or ownership. The database policy must still prevent private room leakage; client filters are not security boundaries.
- The chat client selects message rows directly and uses private Realtime broadcast/presence. Both table RLS and Realtime authorization must require current active membership and apply bans/room state.
- Gift send uses an idempotency key and wallet balance. The RPC must be transactional and safe against replay, race conditions and negative balances.

## Deployment gate

No room schema or RPC is deployable from this document alone. The clean baseline still requires authoritative definitions, reviewed foreign keys/check constraints/indexes, least-privilege grants, RLS policies, Realtime authorization policies, and tests against a disposable database. Historical quarantined room migrations are evidence only and must not be reactivated wholesale.
