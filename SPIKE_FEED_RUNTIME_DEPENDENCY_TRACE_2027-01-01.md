# SPIKE Feed — Static Runtime Dependency Trace

**Date:** 1 January 2027  
**Source:** `SPIKE_STAGE_A_DEPENDENCY_BASELINE_2027-01-01.zip`  
**Method:** Static inspection of `feed.html` and referenced JavaScript source. No browser network/CPU trace or live authenticated session was available.  
**Change class:** Audit only; no runtime code changed.

## Critical startup chain (confirmed from source)

```text
js/supabase.min.js
  └─ provides window.supabase SDK
      ↓
js/spike-platform-bootstrap.js (blocking classic script)
  ├─ creates the Supabase client
  ├─ publishes window.SPIKE_SUPABASE and window.db
  └─ publishes window.SPIKE_SUPABASE_READY
      ↓
Deferred classic scripts execute in document order after HTML parsing
  ├─ spike-post-publisher.js → window.SPIKE_POSTS
  ├─ spike-feed-composer-core.js → window.SPIKE_COMPOSER_CORE
  ├─ spike-feed-composer-media.js → requires COMPOSER_CORE at use time
  ├─ spike-feed-composer-view.js → window.SPIKE_COMPOSER_VIEW
  ├─ spike-feed-composer.js → requires POSTS + CORE + MEDIA + VIEW at mount time
  ├─ spike-loader-core.js → window.SpikeLoader
  ├─ spike-feed-loader.js → loader show/hide/fail functions
  ├─ spike-feed-supabase.js → requires db + POSTS + COMPOSER; mounts on DOMContentLoaded
  └─ spike-social-actions.js → window.SPIKE_SOCIAL_ACTIONS
```

The Feed boot code checks for the database client and publisher before session lookup, then checks the composer before mounting it. The feed data loader exposes `window.SPIKE_FEED` and starts from `DOMContentLoaded` (or immediately if the document is already ready). The source comment explicitly requires loader registration before feed boot can dismiss it.

## Confirmed feature dependency edges

| Consumer | Required provider(s) | Evidence / consequence |
|---|---|---|
| `spike-platform-bootstrap.js` | Supabase SDK (`window.supabase.createClient`) | Fails closed with a console error if SDK is absent; creates the shared client. |
| `spike-post-publisher.js` | `window.SPIKE_SUPABASE` or `window.db` at publish time | Publisher resolves the client when the operation runs. |
| `spike-feed-composer-media.js` | `window.SPIKE_COMPOSER_CORE` | Uses core validation and media-kind/size helpers. |
| `spike-feed-composer.js` | `SPIKE_COMPOSER_VIEW`, `SPIKE_COMPOSER_MEDIA`, `SPIKE_COMPOSER_CORE`, `SPIKE_POSTS` | Composer mount and publish flow call these providers. |
| `spike-feed-supabase.js` | shared DB client, `SPIKE_POSTS`, `SPIKE_FEED_COMPOSER` | Explicit boot checks; session and feed startup depend on them. |
| Feed card renderer | `SPIKE_SOCIAL_ACTIONS` | Optional call (`?.attach`) means the card renderer tolerates its absence, though social actions would be missing. |
| `spike-supabase-guard.js` (module) | `spike-supabase-client.js` ESM facade | Facade captures the early-created `window.SPIKE_SUPABASE`; throws if bootstrap has not run. |
| `spike-owner-admin-entry.js` | `window.SPIKE_SUPABASE` and Feed header entry element | Owner status indicator depends on the shared client and its DOM mount. |

## Ordering conclusions

1. The Supabase SDK and platform bootstrap are blocking scripts near the start of the document. Preserve that ordering.
2. The publisher and composer providers are classic `defer` scripts. Their relative order is significant and is currently correct for the provider/consumer chain above.
3. The loader core and loader adapter precede the deferred Feed data boot script. Preserve this order.
4. `spike-feed-supabase.js` is before `spike-social-actions.js`, but its renderer calls social actions optionally. Moving social actions earlier is not justified by the current code evidence.
5. `spike-supabase-guard.js` is an ES module and imports a facade that reads the client created by the early classic bootstrap. Do not move the bootstrap later or make it deferred without proving module execution and auth timing in a real browser.
6. `spike-theme-bootstrap.js` and `spike-navigation.js` are blocking classic scripts later in the document. Their interaction with parser progress and deferred scripts is a reason to use a browser performance trace before any scheduling change—not a reason to change it by inspection alone.

## Safe next steps

- Add browser-level instrumentation around the existing Feed boot boundary, without changing script scheduling.
- Record script load/error events and whether required globals exist at Feed boot; do not expose credentials or user data.
- Verify the actual DOMContentLoaded timing, module/defer execution order, and startup waterfall on Android Chrome.
- Exercise signed-in, signed-out, slow-network, SDK-load-failure, and BFCache-return cases.
- Add tests for diagnostics and safe retry only after expected recovery semantics are agreed and duplicate side effects are ruled out.

## Not proven by this static trace

- Actual network success, cache behaviour, or script execution timing on a device.
- Whether every one of the 41 Feed scripts is necessary at runtime.
- Whether all feature-specific globals are consumed only after their providers execute.
- Supabase authentication, RLS, storage, realtime, or production availability.

**Decision:** no Feed script should be removed, reordered, or given `async`/`defer` changes based on this trace alone. The next runtime change should be low-risk startup diagnostics, preceded by an Android browser trace and regression tests.
