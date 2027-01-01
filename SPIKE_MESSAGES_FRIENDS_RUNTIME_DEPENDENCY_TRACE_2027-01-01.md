# SPIKE — Messages & Friends Runtime Dependency Trace

**Date:** 1 January 2027  
**Source:** `SPIKE_RELIABILITY_CONTINUATION_VERIFIED_2027-01-01.zip`  
**Method:** Static source inspection of page script order, controller boot, shared globals, realtime lifecycle, and resume/cleanup handlers.  
**Change class:** Audit and regression protection only; no runtime, database, RLS, Worker, or deployment changes.

## Executive result

Messages and Friends each have one existing page controller and both consume the shared Supabase client and platform presence service. Their current provider order is consistent with the globals used by their controllers. No source-only evidence justifies reordering scripts, adding another bootstrap, or creating another presence poller.

This trace complements the Feed and Profile/Notifications traces. It is not a browser performance trace and does not establish live authentication, Realtime, RLS, or Android behaviour.

## Messages — startup and ownership

```text
js/supabase.min.js
  └─ window.supabase SDK
      ↓
js/spike-platform-bootstrap.js
  ├─ creates shared SPIKE_SUPABASE / db client
  ├─ publishes SPIKE_SUPABASE_READY
  └─ owns shared SPIKE_PRESENCE lifecycle
      ↓
js/spike-theme-bootstrap.js / theme / identity / navigation
      ↓
js/spike-header-config.js → spike-header.js → spike-header-templates.js
      ↓
js/spike-dialog.js
  └─ confirmation/toast facilities
      ↓
js/spike-messages.js (single inbox + thread controller)
  ├─ DOMContentLoaded-gated start (or immediate if already ready)
  ├─ validates user and matching persisted session
  ├─ installs session JWT into Realtime before private subscriptions
  ├─ owns inbox/thread state, message actions, typing, read state and channels
  └─ reconciles inbox/thread after online, visibility and BFCache resume
      ↓
js/spike-supabase-guard.js (ES module)
  └─ imports the early bootstrap client facade
```

### Messages dependency classification

| Dependency | Classification | Reason / safe boundary |
|---|---|---|
| Supabase SDK + platform bootstrap | Required at startup | Supplies the only shared DB/auth client and presence lifecycle. |
| Dialog service | Feature-required | Message/report/delete confirmation and feedback. Must precede controller evaluation where captured. |
| Theme, identity, navigation, header | Shared UI | Keep existing shared owners; not substitutes for the messaging controller. |
| `spike-messages.js` | Required page controller | Sole owner of inbox/thread state, realtime, typing and message lifecycle. |
| `SPIKE_PRESENCE` | Shared service | Messages consumes its snapshot/update events; local fallback is conditional, not a second permanent presence owner. |
| Supabase guard module | Shared security/interaction layer | Depends on the early classic bootstrap facade. |

### Messages lifecycle safeguards

- Startup checks `getUser()` and then `getSession()`; it verifies the session user matches before setting the Realtime auth JWT and joining private topics.
- `messagingStartPromise` prevents concurrent starts and is reset on startup failure so a user-visible retry can start again.
- Online, visibility and pageshow events run a deduplicated resume reconciliation.
- `pagehide` cleanup skips BFCache suspension and releases timers and realtime channels only on a genuine exit.
- The controller's local presence polling is only a fallback when the shared platform presence service is unavailable.

## Friends — startup and ownership

```text
js/supabase.min.js
  └─ window.supabase SDK
      ↓
js/spike-platform-bootstrap.js
  ├─ shared SPIKE_SUPABASE / db
  ├─ SPIKE_SUPABASE_READY
  ├─ SPIKE.social guarded RPC wrappers
  └─ shared SPIKE_PRESENCE lifecycle
      ↓
js/spike-theme-bootstrap.js / navigation / dialog
      ↓
shared identity, loader, empty-state and UI enhancements
      ↓
shared header config → header → templates
      ↓
js/spike-friends-controller.js (single Friends owner)
  ├─ bounded wait for shared bootstrap readiness
  ├─ authenticated user lookup
  ├─ owns requests, friends, blocked users, discovery and actions
  ├─ consumes shared presence updates (conditional fallback only)
  └─ reconnect/focus/visibility/BFCache refresh lifecycle
      ↓
js/spike-supabase-guard.js (ES module)
```

### Friends dependency classification

| Dependency | Classification | Reason / safe boundary |
|---|---|---|
| Supabase SDK + platform bootstrap | Required at startup | Supplies shared database/auth and social RPC wrappers. |
| `SPIKE.social` | Required for relationship operations | Guarded platform API; do not duplicate with direct ad-hoc mutations. |
| `SPIKE_PRESENCE` | Shared service | Presence events update visible state without reloading relationship lists. |
| Dialog and identity helpers | Feature-required/shared UI | Used by confirmations and identity presentation. |
| Loader/empty-state/theme/navigation/adaptive controls | Optional/shared enhancement | Do not let an enhancement failure create a second Friends controller. |
| `spike-friends-controller.js` | Required page controller | Sole owner of Friends state, actions, discovery and lifecycle. |
| Supabase guard module | Shared security/interaction layer | Keep after early classic bootstrap. |

### Friends lifecycle safeguards

- The controller waits at most 12 seconds for `SPIKE_SUPABASE_READY`, then validates both the shared client and `SPIKE.social` contract.
- Authenticated user lookup is bounded; signed-out state is rendered without issuing relationship queries.
- `state.refreshPromise` deduplicates connection refreshes.
- Static relationship data is refreshed on reconnect/stale return; shared presence updates only update presence fields and rendering.
- The 60-second presence poll exists only if the platform presence service is absent.
- Focus, online, visibility and BFCache return are handled separately; `pagehide` retains listeners during BFCache and disposes them on real exit.

## Cross-page ownership decisions

| Concern | Single owner | Consumers |
|---|---|---|
| Supabase SDK client, auth bootstrap and presence | `spike-platform-bootstrap.js` | Feed, Messages, Friends, Profile, Notifications and other authenticated pages |
| Message inbox/thread/realtime/typing/read state | `spike-messages.js` | Messages page |
| Relationship RPC wrappers | `SPIKE.social` in platform bootstrap | Friends and supported social entry points |
| Friends requests/lists/discovery/block UI | `spike-friends-controller.js` | Friends page |
| Shared confirmation/toast | `spike-dialog.js` | Feature controllers |
| Header and navigation | Central header/navigation owners | All app pages |

## Safe maintenance rules

1. Do not add a second Supabase client, messaging controller, Friends controller, or always-on presence poller.
2. Do not move the SDK/bootstrap later or defer it without browser evidence; the guard facade captures the early client.
3. Do not move dialog providers after controllers without proving no provider is captured at evaluation time.
4. Do not change realtime topics, JWT installation, RLS, grants, RPCs, or migrations as part of frontend dependency cleanup.
5. Do not change BFCache cleanup to unconditional unload cleanup; suspended pages must retain their live controller state.
6. Add focused tests before changing startup order or retry semantics.

## Unresolved browser/backend verification

- Actual script timing and network waterfall on Android Chrome and desktop browsers.
- Signed-in, signed-out, expired-session and delayed-auth behaviour using real Supabase sessions.
- Realtime JWT propagation and private-topic authorization under production RLS.
- Message send/read/typing/attachment reconciliation through offline and BFCache cycles.
- Friends request accept/reject/block/unblock and discovery pagination against live policies.
- Keyboard, orientation, safe-area and low-memory behaviour on target Android devices.

**Decision:** preserve the existing one-owner architecture and script order. The static dependency graph is now documented; runtime and production acceptance remain distinct release gates.
