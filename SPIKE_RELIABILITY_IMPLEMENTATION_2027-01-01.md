# SPIKE — Maintenance-First Reliability Implementation

**Date:** 1 January 2027  
**Base:** `SPIKE_CORE_SOCIAL_DEPENDENCY_GUARDRAILS_2027-01-01.zip`  
**Scope:** Focused Feed, media publishing, Messages and Profile runtime reliability improvements. Existing feature owners, script order, backend contracts and visual systems are preserved.

## Implemented

### Feed pagination and realtime
- Added a deterministic secondary `id` ordering to the existing 20-row offset pagination.
- Prevented overlapping load-more requests from queuing unnecessary full-feed resets.
- Paused automatic pagination after a failed next-page request and provided an explicit retry that preserves already-rendered posts.
- Coalesced bursts of realtime insert events into one refresh.
- Added bounded exponential recovery for failed/closed realtime channels, with a single replacement channel owner.
- Reconciled Feed data after network restoration, stale-tab visibility return and BFCache restoration.
- Kept realtime subscriptions alive during BFCache suspension and cleaned them up on genuine page exit.

### Media publishing
- Added up to three total upload attempts for transient network, timeout, throttling and server failures.
- Reused the same generated object path for retries; subsequent attempts use `upsert` so an upload whose response was lost can be safely repeated at that path.
- Permanent/client authorization failures are not retried.
- Preserved the existing publisher as the single post and private-media persistence owner, including its best-effort rollback.
- Kept the composer text and selected media available after a failed publish so the user can explicitly retry.

### Messages
- Added thread reconciliation after a realtime reconnect: reload current conversation history, update the local read timestamp and refresh the peer read receipt.
- Shared one in-flight reconciliation between realtime reconnect and browser resume to avoid duplicate concurrent history reloads.
- Preserved the single Messages controller, separate RLS-protected database channel and private typing Broadcast channel.

### Profile
- Added bounded timeouts for authenticated-user and critical profile-identity requests.
- Queued a retry requested while a profile boot is still in flight; a failed boot can retry once the current attempt settles.
- Made profile event binding single-run across retries to prevent duplicate click and document handlers.
- Moved local mute migration and optional verification lookup off the critical profile-render path.
- Preserved the existing Profile Runtime and Profile Editor ownership split.

### Notifications and shared architecture
- Retained the existing Notifications reconnect/resume implementation; no parallel notification controller was introduced.
- Retained the shared platform Supabase/auth/presence bootstrap and the core social ownership map.
- No database schema, RLS policy, RPC grant, SECURITY DEFINER function, Worker configuration or production setting was changed.

## Regression protection

Added focused tests for Feed pagination/realtime recovery, upload retry boundaries, Messages reconnect reconciliation and Profile startup/retry idempotency. Updated the existing publisher ownership test to validate the new upload helper without weakening the single-publisher contract.

## Verification

- `node --check` on all four changed runtime JavaScript files: **PASS**.
- `npm test`: **308 passed, 0 failed**; Messages page smoke test: **PASS**.
- `npm run check`: **PASS**; 78 JavaScript files, 30 HTML pages and 84 CSS files checked, with local references, Worker config and checked-in migration manifest consistent.
- ZIP integrity: verified after packaging.

## Not verified / remaining release gates

- Real Android Chrome and desktop browser tests under throttled/offline network, BFCache, keyboard and media picker conditions.
- Live authenticated Supabase tests for RLS-visible Feed rows, Storage upload retry semantics, DM realtime reconnect and Profile permissions.
- Live migration history comparison and Supabase security-advisor review.
- Cloudflare staging/production deployment and deployed-device verification.

These are explicit external acceptance gates. Local source tests do not prove live backend or device behaviour; no deployment is claimed.
