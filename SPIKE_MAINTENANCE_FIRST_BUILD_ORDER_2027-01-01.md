# SPIKE — Maintenance-First Build Order

**Date:** 1 January 2027  
**Baseline:** `SPIKE_STAGE_A_DEPENDENCY_BASELINE_2027-01-01.zip`  
**Change class:** Documentation and execution plan only. No runtime code, database, security policy, or deployment configuration changed.

## Verified starting point

- 289 automated tests passed.
- Messaging-page smoke test passed.
- `npm run check` passed: 78 JavaScript files, 30 HTML pages, 84 CSS files; local references, Worker configuration, and checked-in migration manifest were validated.
- Existing dependency inventory records each page's external script and stylesheet order.
- This does not prove live browser execution, Android-device behaviour, remote Supabase schema state, or production deployment.

## Build order — follow this sequence

### Stage 1 — Dependency truth (current)

1. Keep the page-by-page script and stylesheet source-order inventory as the reference.
2. Trace runtime dependencies for Feed first: global variables, script-created globals, dynamic imports, inline scripts, event listeners, and bootstrap/auth dependencies.
3. Trace Profile and Notifications next; then Messages and Friends.
4. Mark each dependency as **required at startup**, **required for a specific feature**, **optional enhancement**, **external**, or **unresolved**.
5. Do not reorder, defer, async-load, merge, or delete a resource until its consumers and execution timing are proven.

**Exit condition:** every critical page has a reviewed dependency graph with no unexplained startup-order edges. Unresolved dependencies remain explicitly listed rather than guessed.

### Stage 2 — Startup reliability

1. Add diagnostics only around real startup boundaries: required script availability, bootstrap readiness, auth/session readiness, and feature initialization.
2. Distinguish required failures from optional enhancement failures; an optional failure must not block the whole page.
3. Provide a bounded, user-safe retry/recovery path where retry is actually safe. Never blindly repeat a publish, payment, friend action, or other non-idempotent request.
4. Avoid exposing tokens, user data, internal URLs, or stack traces in user-facing errors.
5. Add regression tests for failure, retry, duplicate initialization, and normal startup before changing runtime behaviour.

**Exit condition:** startup failures are observable and recoverable without duplicate side effects or broken existing flows.

### Stage 3 — Android and browser acceptance baseline

Run the same checklist on Android Chrome and a desktop browser for Login, Feed, Profile, Messages, Rooms, Discover, Wallet, Notifications, and Settings:

- fresh login, existing session, logout, and password recovery;
- narrow viewport, orientation change, keyboard open/close, safe areas, and bottom navigation;
- scrolling, dialogs, action sheets, camera, file picker, and media upload;
- offline/reconnect, realtime refresh, page hide/show, and BFCache back/forward;
- loading, empty, error, retry, and permission-denied states.

Record device/browser version, page, exact steps, expected result, actual result, and screenshot/video for each failure. Do not mark a manual check passed without performing it on the target device.

### Stage 4 — Release discipline

For every release candidate:

1. Record the exact source baseline and change summary.
2. Run `npm test` and `npm run check`.
3. Verify ZIP integrity and ensure the archive contains the intended project root.
4. Run the Android/browser acceptance checklist for affected critical flows.
5. Verify backend/RLS/migration state separately when a change touches backend behaviour.
6. Record source, automated-test, browser/device, backend, and deployment status as separate states.
7. Keep a known-good rollback archive and require explicit approval before production deployment.

## Feature implementation order after the foundation

1. Feed startup, loading/error/retry, pagination/realtime recovery, media upload recovery, and draft safety.
2. Messages/DM delivery, read state, presence, reconnect, attachment/voice-note lifecycle, and keyboard/viewport behaviour.
3. Profile identity/count correctness, editor save/cancel, cover upload/framing, and privacy controls.
4. Notifications count consistency, grouping/filtering, deep links, push opt-in, and realtime/BFCache recovery.
5. Friends request lifecycle and block/unblock using the existing guarded backend contract.
6. Rooms lifecycle, host controls, presence, appearance persistence, and reconnect.
7. Existing Search and SP ID/QR/scanner invalid-payload, ownership, permission, and safe-link checks.
8. Settings persistence and unsupported-control clarity.
9. Wallet/referral financial state transitions, duplicate-submit protection, and authorization.
10. Admin Shield owner-only visibility, independent server/database authorization, MFA, audit trail, and polling lifecycle.

## Performance and cleanup — only after evidence

- Profile actual network, CPU, and runtime resource usage before optimizing loading.
- Use selector/runtime coverage before merging CSS or removing styles.
- Trace imports and runtime references before treating apparently orphaned JavaScript as unused.
- Consolidate repeated code only when the same behaviour has one clear owner and tests prove parity.
- Keep feature-specific lifecycle logic in its feature unless a small shared helper removes proven duplication.

## Non-negotiable maintenance rules

- One owner per shared system; no parallel header, navigation, composer, messaging, search, QR, or profile-editor implementation.
- No rewrite or new framework to solve an isolated maintenance issue.
- No deletion based on filenames, file size, static grep, or visual similarity alone.
- No indiscriminate `async`/`defer` or script-order changes.
- No database, RLS, SECURITY DEFINER, grants, or index changes without a separate reviewed migration plan.
- No invented backend capability or fabricated UI state.
- Every runtime change must include a focused regression test, full automated test run, project validation, and rollback point.

## Current status

| Area | Status |
|---|---|
| Source dependency order inventory | Complete (static source order) |
| Automated tests | PASS — 330/330 (latest continuation run) |
| Project validator | PASS |
| Runtime dependency graph | Not yet traced in browser |
| Startup diagnostics/recovery | Not yet implemented |
| Android real-device acceptance | Not verified |
| Live Supabase/RLS/migration verification | Not verified |
| Production deployment | Not performed |

**Next implementation target:** complete the Feed runtime dependency trace, then add only the minimum startup diagnostics justified by that trace. Do not start by changing script order or deleting files.

## 1 January 2027 continuation — static dependency trace update

Completed static runtime dependency traces for all five highest-priority authenticated surfaces:

- Feed: `SPIKE_FEED_RUNTIME_DEPENDENCY_TRACE_2027-01-01.md`
- Profile and Notifications: `SPIKE_PROFILE_NOTIFICATIONS_RUNTIME_DEPENDENCY_TRACE_2027-01-01.md`
- Core social ownership: `SPIKE_CORE_SOCIAL_DEPENDENCY_OWNERSHIP_2027-01-01.md`
- Messages and Friends: `SPIKE_MESSAGES_FRIENDS_RUNTIME_DEPENDENCY_TRACE_2027-01-01.md`
- Rooms listing and opened-room lifecycle: `SPIKE_ROOMS_RUNTIME_DEPENDENCY_TRACE_2027-01-01.md`

The traces confirm the existing single-owner architecture and identify the provider/consumer order that must be preserved. Automated source-contract tests now protect Messages session/JWT ordering, BFCache lifecycle, Friends shared-bootstrap readiness, guarded social API use, and conditional presence fallback.

**Stage 1 static-source exit:** complete for Feed, Messages, Friends, Profile, Notifications and the Rooms listing/opened-room lifecycle. **Stage 1 runtime/browser exit:** still open; source inspection cannot prove actual browser execution order, CDN/network timing, low-end Android behaviour, or real authenticated sessions. Do not change script scheduling based on the static traces alone.

**Latest local verification (1 January 2027 continuation):** 330 automated tests passed; Messages smoke tests passed; `npm run check` passed. Live Supabase migration history was rechecked separately and remains 109 live / 106 local, with six live-only and three local-only versions documented in `SPIKE_BACKEND_MIGRATION_RECONCILIATION_2026-12-29.md`.


## 1 January 2027 — release-gate status refresh

The latest continuation release records **330/330 automated tests passing** and a passing project validator. The migration-safety regression test now explicitly checks that the three live `*_for_caller` presence-function names all contain the substring matched by the unsafe `%call%` pattern; the migration remains blocked and unchanged.

| Release gate | Current evidence-based status |
|---|---|
| Static dependency traces (Feed, Profile, Notifications, Messages, Friends, Rooms listing and opened-room lifecycle) | Complete |
| Automated test suite and project validator | Pass — 330 tests; validator pass |
| Supabase migration ledger snapshot | Read-only check complete; 6 live-only and 3 local-only versions remain unreconciled |
| Unsafe local calling migration | Blocked; do not apply as written |
| Android Chrome / desktop browser acceptance | Open — requires real browser/device execution |
| Authenticated live E2E (owner MFA/Admin Shield, Messages, Friends) | Open — requires authenticated sessions |
| Staging / production deployment and post-deploy checks | Open — no deployment performed |

The static source phase is complete for the named surfaces, but the full maintenance and release effort is not complete until the open runtime, migration-source recovery, authenticated acceptance, and deployment gates are closed with evidence.


**Rooms continuation:** static traces now cover both `rooms.html` and `room.html`. Eight additional regression tests protect the Rooms listing startup contract, auth guard presence, bounded watchdog, optional enrichment behaviour, room-create duplicate-submit guard, and opened-room event-provider ordering/membership checks/owner-role derivation. This remains static evidence; private-room RLS and real member workflows still require authenticated browser verification.


**JavaScript syntax gate:** `scripts/javascript-syntax.test.js` now parses all 162 checked-in `.js` files under `js/`, `scripts/` and `tests/` with the project Node runtime. This adds a repeatable syntax check to `npm test`; it does not replace browser execution or runtime integration tests.
