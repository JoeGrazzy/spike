# SPIKE — Reliability Continuation

**Date:** 1 January 2027  
**Base:** `SPIKE_RELIABILITY_IMPLEMENTATION_COMPLETE_2027-01-01.zip`  
**Scope:** Focused recovery improvements to the existing Friends and Universal Search owners. No replacement controllers or new dependencies.

## Changes

### Friends — connection recovery
- Refresh connection data immediately when the browser reports network connectivity restored.
- On BFCache restoration, run the existing stale-data check so an old Friends view is reconciled without forcing an unnecessary full refresh when its data is still fresh.
- Remove the new listeners on genuine page exit; retain them while the page is suspended in BFCache.
- Preserve the existing single refresh promise, social RPC wrappers, presence owner, action handlers and optimistic rollback.

### Rooms — realtime channel recovery
- Added one bounded exponential reconnect owner for a failed/closed room chat realtime channel.
- A replacement first removes the prior channel, then creates the existing room topic again; stale callbacks from replaced channels are ignored.
- Successful subscription resets the retry backoff; retries pause while offline, hidden, stopped or after the user leaves the room.
- Network recovery, visibility return and BFCache restore resume the existing channel lifecycle without adding another room controller.

### Universal Search — interrupted query recovery
- Classify network/offline/timeout/throttling/server failures separately from ordinary query errors.
- Retain the failed query only when the failure is plausibly transient.
- Retry that query once the browser emits `online`, but only while the search dialog remains open.
- Clear the pending retry when the user edits the query, starts a new search, or closes the dialog. This prevents stale searches from unexpectedly running later.
- Preserve request-sequence guards, existing RLS-respecting queries, recent-search storage and the single search controller.

## Verification

- Focused Friends BFCache/reconnect tests: **3 passed**.
- Focused Universal Search tests: **6 passed**.
- Focused Room chat lifecycle tests: **3 passed**.
- Full project tests and validator are run for the release package; results are recorded in the release note accompanying the archive.

## Explicit boundaries

- No Supabase schema, RLS, RPC, grants, or Storage policy changes.
- No Cloudflare configuration or production deployment.
- Real Android Chrome, live Supabase, and staging/production verification remain external release gates.

## Final verification snapshot

- Focused Friends lifecycle tests: **3 passed**.
- Focused Universal Search tests: **6 passed**.
- Focused Room chat lifecycle tests: **3 passed**.
- Full `npm test`: **311 passed, 0 failed**; Messages page smoke test passed.
- `npm run check`: **PASS**; 78 JavaScript files, 30 HTML pages and 84 CSS files checked, with local references, Worker configuration and checked-in migration manifest consistent.
