# SPIKE Rooms — static runtime dependency trace

**Date:** 1 January 2027  
**Scope:** `rooms.html`, `js/spike-rooms-controller.js`, shared platform bootstrap and Supabase guard.  
**Evidence class:** Static source inspection only. No live browser or authenticated session was executed.

## Startup order and ownership

1. `js/supabase.min.js` provides the Supabase browser SDK.
2. `js/spike-platform-bootstrap.js` creates the shared `SPIKE_PLATFORM` facade, marks `SPIKE_SUPABASE_READY`, and dispatches `spike:supabase-ready`.
3. Theme, identity, navigation, header configuration/controller/templates and shared dialog load before the page controller. Header configuration and header controller are deferred; the controller must not be moved ahead of its providers.
4. An inline bounded watchdog starts before the Rooms controller. After eight seconds, if the controller has not set `__SPIKE_ROOMS_BOOT_STATE__` to `ready` or `failed`, it replaces the grid with a safe reload action.
5. `js/spike-rooms-controller.js` is the single owner of Rooms list loading, filtering, search, create-room modal and create-room submission.
6. `js/spike-supabase-guard.js` is loaded as a module after the page controller and independently protects the authenticated page. The Rooms controller also checks its own session before querying or creating records; do not remove either check without an explicit ownership/security review.

## Runtime dependency map

| Dependency | Consumer | Classification | Required invariant |
|---|---|---|---|
| Supabase SDK | platform bootstrap | Required at startup | SDK remains before bootstrap |
| `SPIKE_PLATFORM` / `getClient()` / `getSession()` | Rooms controller | Required at startup | Bootstrap remains before controller |
| Authenticated session | Rooms controller and Supabase guard | Required at startup | No room query or insert before a verified user is available |
| `rooms` table | `load()` and `createRoom()` | Required for core feature | Preserve existing selected fields and status filters |
| `get_public_profiles` RPC | host display enrichment | Optional enhancement | Profile lookup failure must not prevent room cards rendering |
| `follows` table | Following filter | Optional enhancement | Failure leaves the default empty following set; do not block all rooms |
| Rooms DOM IDs and `data-filter` / `data-category` controls | Rooms controller | Required page contract | Keep IDs/selectors aligned with the HTML |
| `__SPIKE_ROOMS_BOOT_STATE__` | inline startup watchdog | Required recovery contract | Controller must set `ready` or `failed` on terminal boot/load paths |
| `spike-supabase-guard.js` module | protected-page auth/session enforcement | Required security layer | Keep it present; do not treat the controller's own check as a replacement |

## Important behavioural details

- The room list query is limited to 100 rows and selects only the fields used by cards and filters. It includes public rooms and rooms owned by the current user, with `live` and `scheduled` statuses.
- Host profile enrichment uses `get_public_profiles`; a failed enrichment is deliberately non-fatal.
- The following list is loaded before the room list. Its failure is also non-fatal, but it means the Following filter will show no matches until a successful refresh. This is a known graceful-degradation behaviour, not proof that follow data is current.
- Room creation validates a future scheduled time, disables the submit button during the insert, and navigates to the created room only after a successful insert. Never add automatic retry around this insert: it is a non-idempotent create operation and could create duplicates.
- The watchdog is an eight-second terminal startup fallback. It does not retry network operations; its reload button is explicit user action.
- The page controller is guarded against duplicate initialization with `__SPIKE_ROOMS_CONTROLLER__`.

## Review findings / follow-up

1. Browser acceptance remains necessary for slow-device timing between the eight-second watchdog, auth guard and Rooms controller; source order alone cannot establish real-world timing.
2. Verify in an authenticated browser that private rooms remain visible only to their owner/invitees under backend RLS. The frontend query is not an authorization boundary.
3. Verify the Following filter after a transient `follows` query failure; currently there is no dedicated retry for that optional enrichment.
4. Verify room creation under slow network and double-tap conditions. The disabled submit button is the existing duplicate-submit guard; do not add blind request retries.
5. Verify that the `ready`/`failed` watchdog state is reached in all browser-visible paths, including a delayed bootstrap and a failed list query.

## Safety boundary

No Rooms runtime code, database schema, RLS policy, script scheduling, or production configuration was changed for this trace. No browser/device acceptance or live authenticated room workflow is claimed.

## Live room page (`room.html`) — companion runtime trace

The room listing and an opened room are separate page lifecycles. `room.html` loads the SDK and shared platform bootstrap, then shared theme/identity/navigation/header/dialog providers, followed by `spike-room-chat.js`, `spike-room-fullscreen.js`, `spike-select-experience.js`, `spike-room-features.js`, and finally `spike-room-bootstrap.js`; the Supabase guard module follows. Preserve this order: the chat and feature layers subscribe to `spike:room-ready` before the bootstrap dispatches it after session, room and membership checks complete.

- `spike-room-bootstrap.js` owns room lookup, pending-invite acceptance, public-room membership insertion/rejoin, host identity resolution and publication of the single `__SPIKE_ROOM_CONTEXT__` / `spike:room-ready` context.
- `spike-room-chat.js` owns message rendering, reactions, member/message refresh and realtime channel lifecycle. It is independently guarded against duplicate initialization and receives the verified `{client, room, user}` context.
- `spike-room-features.js` owns room feature panels, member/host/owner actions and appearance persistence. Owner-only controls are hidden based on the verified room context, but backend RPC/RLS authorization remains authoritative.
- `spike-room-fullscreen.js` owns the fullscreen presentation layer and must remain after the room markup and before bootstrap activation.
- The bootstrap checks membership and visibility before emitting the ready event. The frontend check is not a substitute for database RLS; private-room and role-specific actions must be verified against backend policies.

**Important side-effect rule:** accepting an invite, joining/rejoining a room, sending a message/gift, changing membership roles, and ending/leaving a room are mutations. Do not add blind retry or replay these actions on reconnect. Any retry UI must first establish whether the original operation committed or use a backend idempotency contract.

**Browser acceptance still required:** owner/moderator/listener permissions; pending private invite acceptance; public join and rejoin; chat send/edit/delete/reaction/pin; realtime reconnect and stale channel replacement; mobile keyboard and fullscreen; owner appearance save and invalid URL rejection; leave/end lifecycle. Static inspection cannot prove these workflows against live RLS or a real browser.
