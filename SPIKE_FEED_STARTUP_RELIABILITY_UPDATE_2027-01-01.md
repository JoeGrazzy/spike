# SPIKE Feed Startup Reliability — Focused Runtime Update

**Date:** 1 January 2027  
**Base:** `SPIKE_MAINTENANCE_FIRST_BUILD_ORDER_2027-01-01.zip`  
**Scope:** Feed startup watchdog classification and explicit boot lifecycle signals.

## Implemented

1. The Feed watchdog now tracks only known startup-critical script assets. Failures in optional enhancement scripts do not trigger the fatal startup panel.
2. Required startup script failures are recorded and surfaced after HTML parsing completes, so the error panel can be mounted in the page.
3. The watchdog timeout is cleared when the Feed boot controller emits either `spike:feed-ready` or `spike:feed-failed`.
4. The existing Feed Supabase boot controller emits the success signal only after session validation, composer mounting, initial feed loading, filter setup, pagination setup, and realtime subscription setup complete.
5. The existing catch path emits the failure signal while retaining the current safe error status, post-area message, and loader-release behaviour.
6. Added regression tests for critical-vs-optional asset classification and watchdog lifecycle completion.

## Preserved

- Existing script source order and defer attributes.
- Existing Feed composer and publish flow.
- Existing session/authentication behaviour and redirect handling.
- Existing Supabase tables, RPCs, RLS policies, and migrations.
- Existing loader orchestrator and visual design.
- Existing Feed cards, filters, pagination, and realtime subscription implementation.

## Verification

- `npm test`: **291 tests passed, 0 failed**; messaging-page smoke test passed.
- `npm run check`: **passed**; 78 JavaScript files, 30 HTML pages, 84 CSS files and project references validated.
- ZIP integrity: verified after packaging.

## Not verified by this source-level update

- Live Android Chrome or desktop browser startup under real network throttling.
- Production Supabase availability, live schema/RLS state, or authenticated account flows.
- Cloudflare deployment or production behaviour.

## Next safe step

Trace and test Feed's pagination/realtime reconnect and media upload recovery paths. Do not reorder or remove scripts until browser network/runtime traces and feature-level tests establish that it is safe.
