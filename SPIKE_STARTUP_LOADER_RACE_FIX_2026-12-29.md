# SPIKE startup loader race fix — 29 December 2026

## Confirmed source-level defect

`feed.html` originally loaded `js/spike-feed-supabase.js` as a deferred script before `js/spike-loader-core.js` and `js/spike-feed-loader.js`. Deferred scripts execute in document order. The feed boot script could therefore finish its `finally` block and call `window.SPIKE_HIDE_FEED_LOADER?.()` before that function existed. The optional call silently did nothing, leaving the full-screen feed loader visible until the later watchdog.

The previous 14-second watchdog then removed the loader regardless of whether the feed had actually recovered, and its retry button was removed with the loader. This could produce either a prolonged loader or a blank/unfinished feed with no useful retry path.

## Changes

- Moved the shared loader core and feed loader controller before the deferred feed boot script.
- Ensured the feed boot `finally` can call a real loader hide handler.
- Added `SPIKE_FAIL_FEED_LOADER` to show a visible error/retry state.
- Changed the 14-second watchdog from forcibly removing the loader to showing an actionable failure state and retry button.
- Preserved existing Supabase auth, feed queries, RLS, Cloudflare Worker routing, Web Push, and database schema.

## Validation

- `npm test`: 200 tests passed; messages page smoke tests passed.
- `npm run check`: passed (73 JavaScript files, 30 HTML pages, 80 CSS files).
- ZIP integrity check: passed.

## Deployment / verification limits

This package has not been deployed. The affected physical Android device and live production session were not available for browser-level verification. The source-order race is confirmed in the supplied project; the device-specific incident still needs a post-deployment check.
