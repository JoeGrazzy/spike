# SPIKE Continuation — Release Notes

**Date:** 1 January 2027  
**Base:** `SPIKE_ADMIN_SHIELD_RELIABILITY_HARDENED_2027-01-01.zip`  
**Change scope:** Static dependency trace and automated regression protection for Messages, Friends and both Rooms surfaces; release/reconciliation documentation only. No runtime application code, SQL migration, RLS policy, Worker configuration, or deployment target changed.

## Added

- `scripts/javascript-syntax.test.js` runs Node's parser against all 162 checked-in JavaScript files in `js/`, `scripts/` and `tests/`, making syntax validation a permanent automated regression gate.

- `SPIKE_MESSAGES_FRIENDS_RUNTIME_DEPENDENCY_TRACE_2027-01-01.md` documents both controllers' startup dependencies, session/JWT ordering, shared presence ownership, reconnect handling and BFCache lifecycle.
- `scripts/messages-friends-dependency-trace.test.js` and `scripts/rooms-dependency-trace.test.js` protect Messages/Friends and Rooms provider order, single-controller ownership, authenticated session/JWT sequencing, BFCache resume, shared readiness, optional enrichment, guarded social operations, room membership checks, role-derived controls, bounded startup recovery and the unsafe unreconciled calling migration.
- `SPIKE_ROOMS_RUNTIME_DEPENDENCY_TRACE_2027-01-01.md` documents the Rooms listing and opened-room lifecycles, including invite acceptance, membership, chat/features event ordering and non-idempotent mutation safety.
- Updated the maintenance-first build order with the completed static trace coverage and explicit browser/runtime exit gates.
- Updated backend reconciliation notes with a fresh live migration-ledger and Supabase issue check.

## Verification

- `npm test`: **330 passed, 0 failed**.
- Messages page smoke tests: **passed**.
- `npm run check`: **passed** — 78 application JavaScript files, 30 HTML pages and 84 CSS files checked; local references, Worker config and checked-in migration manifest consistent.
- ZIP integrity: verified after packaging.
- Supabase live migration history: **109 live / 106 local / 103 matching / 6 live-only / 3 local-only**.
- Supabase issue checks: all three categories completed; no critical-severity issues returned. Warning-level findings are documented and were not changed without authorization/source review.

## Still open — not represented as complete

1. Android Chrome and desktop browser acceptance for affected flows.
2. Live authenticated end-to-end tests for owner MFA/Admin Shield, Messages and Friends.
3. Recovery and review of six original live-only migration SQL files; review three local-only historical migrations before reconciliation.
4. Production deployment and post-deployment smoke checks; no deployment was performed.

A read-only catalog check also confirmed that the local-only calling migration wildcard would match three legitimate `*_for_caller` presence functions; that migration is explicitly blocked from application until its original remote counterpart is recovered and compared.

No production data or migration ledger was modified during this continuation.
