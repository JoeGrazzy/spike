# SPIKE Optimization — Phase 1 Baseline

Date: 2026-12-29

## Scope

Reviewed the recovered SPIKE Cloudflare static-assets project without changing application behavior or production data.

## Verification

- `npm test`: PASS
- Node test suite: 201 passed, 0 failed
- `tests/messages-pages-smoke.mjs`: PASS
- Archive integrity before extraction: PASS (420 entries, no corrupt member)
- Extracted project files: 405

## Performance observations

- `feed.html`: 41 script tags and 20 stylesheet links.
- `profile.html`: 28 script tags and 35 stylesheet links.
- `notifications.html`: 20 script tags and 26 stylesheet links.
- `message.html`: 10 script tags and 14 stylesheet links.
- Largest first-party files include `css/feed-experience-bundle.css` (~228 KiB), `js/supabase.min.js` (~216 KiB), and `css/feed-foundation-bundle.css` (~96 KiB).
- Five Inter WOFF2 weights are present; the 900 weight maps to the existing ExtraBold file. Font-face rules use `font-display: swap`.
- Feed's visible brand mark already uses async decoding. The image viewer intentionally uses eager/high-priority loading because it is user-opened media.

## Phase 1 decision

No speculative script/style concatenation, minification, database changes, or cache-policy changes were applied. The current pages have extensive ordering and feature-specific test contracts; changing load order without browser waterfall and runtime measurements could break authentication, realtime, dialogs, or page startup.

## Next measured optimization work

1. Capture real browser performance traces for Feed, Profile, Notifications, and Messages on desktop and Android.
2. Build a dependency graph for scripts and styles before deferring or consolidating any assets.
3. Measure LCP, INP, CLS, TTFB, transfer size, and long tasks.
4. Inspect Supabase query count, payload size, duplicate subscriptions, and index usage using the historical backend project (not authoritative for fresh provisioning)'s read-only diagnostics.
5. Apply one low-risk optimization at a time and rerun all regression tests plus real-device checks.

## Not claimed

This report does not claim a live-site performance improvement or production database optimization. No live deployment, production database mutation, or physical-device benchmark was performed.
