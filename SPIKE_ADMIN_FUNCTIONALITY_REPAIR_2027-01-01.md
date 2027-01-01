# SPIKE Admin Functionality Repair — 2027-01-01

## Implemented

- Repaired the Gifts & Creator Settlement gifting control so the owner can both pause and re-enable gift sending.
- The control now derives its state from `spike_admin_phase14_overview`, changes its label and accessible name to match the saved state, and remains available after a successful pause.
- Re-enabling requires an explicit confirmation explaining that the catalogue and live-room gift flow should be checked first.
- The state change calls the existing `spike_admin_set_gifts_enabled` RPC and reloads the owner overview before reporting success. Errors remain visible and the control is restored for retry.
- Added `scripts/admin-gifting-toggle.test.js` with coverage for the two-way state, confirmation, and backend call.

## Verification

- `npm run check` — PASS.
- `npm test` — PASS, 332 tests, zero failures.
- Messages pages smoke tests — PASS.
- `node --check js/spike-admin-controller.js` — PASS.
- `node --check scripts/admin-gifting-toggle.test.js` — PASS.
- Existing 330-test baseline preserved; two new tests added.

## Live Supabase verification

The connected live project `Spikemediachat` (`veagqanfilmbchlvlpcc`) was inspected read-only after the initial local-package scan:

- All 23 distinct `spike_admin_*` RPC names called by `js/spike-admin-controller.js` exist in the live database.
- Every public `spike_admin_*` function checked has `anon` execution denied and `authenticated` execution granted. This is not itself owner authorization; the functions enforce authorization internally.
- The central `private.is_admin()` helper checks the authenticated user's exact owner email, active `admin` profile, and `private.mfa_access_allowed()` result. Opt-in MFA therefore remains enforced centrally when a verified factor exists.
- The live `spike_admin_set_gifts_enabled(boolean)` function returns the requested boolean, validates that an active gift exists before enabling, and checks the central owner guard. The frontend now verifies that the returned boolean exactly matches the requested state. This also prevents a successful pause (`false`) from being misreported as failure.
- Critical inspected purchase, gift and moderation RPC definitions retain server-side owner checks; moderation also checks required MFA explicitly. The audit-centre public wrapper delegates to a private implementation that performs the same owner check.
- Supabase's security advisor reports the expected warning pattern for signed-in callers executing `SECURITY DEFINER` RPCs. The Admin RPCs require `authenticated` execution for the owner session, but the database definitions apply the central owner/MFA guard before returning privileged data or performing actions. Revoking `authenticated` execution indiscriminately would break the owner's Admin workflows rather than improve the owner-only boundary.
- The project also reports leaked-password protection disabled in Supabase Auth; this is a separate platform security setting, not an Admin-page functionality defect.

The local ZIP still contains no-op placeholder files for several historical migrations whose original SQL bodies are absent. The live database confirms the functions exist, but this package is not sufficient to recreate a fresh database from scratch. The migration-ledger reconciliation remains a separate release blocker; no migration was applied or fabricated during this repair.

## Not claimed complete

The local test suite and static project validator do not exercise the Admin page against an authenticated browser session or the live Supabase database. Consequently, real owner-side workflows (user enforcement, verification, withdrawals, purchases, gifting, reports, audit and metrics) still require authenticated browser testing and live RPC/schema verification. Existing release blockers concerning migration-ledger reconciliation remain unchanged.
