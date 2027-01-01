# SPIKE — Core Social Dependency & Ownership Map

**Date:** 1 January 2027  
**Baseline:** `SPIKE_PROFILE_NOTIFICATIONS_DEPENDENCY_AUDIT_2027-01-01.zip`  
**Change class:** maintenance guardrails and dependency documentation; no runtime execution order, database, RLS, Worker or production settings changed.

## Executive result

Messages and Friends both use the existing platform bootstrap and keep one page controller. Their current source order is internally consistent with the shared services they consume. This pass adds automated regression protection for the critical ordering contracts across Messages, Friends, Profile and Notifications.

## Messages

```text
Supabase SDK
  → spike-platform-bootstrap.js
      → shared SPIKE_SUPABASE / db / SPIKE_PRESENCE
  → spike-dialog.js
  → spike-messages.js (single inbox + conversation controller)
  → spike-supabase-guard.js (ES module guard)
```

- `spike-messages.js` is the sole owner of inbox/thread state, typing, conversation realtime channels, message lifecycle and page resume handling.
- It consumes the platform database and shared presence service; its local presence fallback is conditional and should not be turned into a second always-on presence service.
- Startup validates both the authenticated user and matching session before setting the Realtime auth token and subscribing to private topics.
- `pagehide` cleanup intentionally skips BFCache suspensions and releases timers/channels on a real page exit.
- Keep the SDK and platform bootstrap before the controller; keep the dialog provider before the controller; keep the guard module after the classic bootstrap/controller sequence.

## Friends

```text
Supabase SDK
  → spike-platform-bootstrap.js
      → shared database + SPIKE.social + SPIKE_PRESENCE
  → spike-dialog.js / loader and shared UI providers
  → spike-friends-controller.js (single Friends owner)
  → spike-supabase-guard.js (ES module guard)
```

- `spike-friends-controller.js` owns friend requests, lists, blocked users, suggestions, search and actions.
- Startup waits a bounded 12 seconds for `SPIKE_SUPABASE_READY`, then verifies the authenticated user and shared `SPIKE.social` contract.
- Connection data is refreshed on demand; presence-only updates are separated from the relatively static relationship data to avoid recurring full-list queries.
- When the shared presence service exists, Friends subscribes to its update event. Its 60-second polling fallback is only used when that shared service is absent.
- `pagehide` cleanup skips BFCache and clears polling, search timers and listeners on a real exit.

## Cross-page ownership rules

| Concern | Single owner / source of truth | Consumers |
|---|---|---|
| Supabase client, auth bootstrap, presence lifecycle | `spike-platform-bootstrap.js` | Feed, Messages, Friends, Profile, Notifications and other feature pages |
| Message inbox, thread, typing and message realtime | `spike-messages.js` | Messages page |
| Social graph actions and relationship lists | `spike-friends-controller.js` + guarded `SPIKE.social` RPC wrappers | Friends page and supported social entry points |
| Profile data and lifecycle events | `spike-profile-runtime.js` | Profile editor and Profile UI |
| Profile edit form lifecycle | `spike-profile-editor.js` | Profile page |
| Notification rendering, filtering, read state and realtime | `spike-notifications.js` | Notifications page |
| Shared dialog/confirmation/toast facilities | `spike-dialog.js` | Feature controllers |
| Display labels and semantic icons | `spike-display-formatters.js` | Feed and Notifications |

## Automated protection added

`npm test` now checks that:

- Messages loads the Supabase SDK and platform bootstrap before its sole controller, and keeps the dialog provider before the controller.
- Friends loads the platform bootstrap and dialog provider before its sole controller.
- Profile keeps Cloudinary → media routing and cover framing → cover service → Cover Studio → Profile runtime → Profile editor ordering.
- Notifications keeps display formatter and sound providers before its sole controller.

These are deliberately narrow ordering contracts. They do not freeze every script position or prohibit safe future refactoring when browser traces and regression tests justify it.

## Decisions and cautions

1. No `async`/`defer` additions, script reordering, broad file merging or deletion are justified by static source inspection alone.
2. Do not add another messaging controller, friendship subsystem, presence poller, Supabase client or generic lifecycle framework.
3. Do not change database policies, RPC grants, SECURITY DEFINER functions or migrations as part of frontend dependency cleanup.
4. The Profile retry path still needs authenticated browser testing for idempotent partial boot and subscription cleanup.
5. Messages and Friends still need real Android/browser testing for session timing, reconnect, BFCache, attachment/media and keyboard/viewport behaviour.

## Verification

- `npm test`: run after adding the dependency contract tests; result recorded in the release notes.
- `npm run check`: run after adding the test and documentation; result recorded in the release notes.
- ZIP integrity: verified after packaging.
- This is local source verification, not live Android, authenticated Supabase, staging or production verification.

**Final local results:** `npm test` — **294 passed, 0 failed** (including the Messages page smoke test); `npm run check` — **passed** (78 JavaScript files, 30 HTML pages, 84 CSS files, local references, Worker config and checked-in migration manifest). The validator explicitly does not compare live Supabase migration history.
