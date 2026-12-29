# SPIKE Platform Upgrade — 2026-12-28

## Scope
This upgrade is additive and keeps the original SPIKE project as its source of truth. Existing authentication, Supabase schemas/migrations, Edge Functions, Worker configuration, media assets, and unrelated product features are preserved.

## Changes in this pass

### Feed and publishing
- Retained the single dynamically-created composer with a guard against duplicate insertion.
- Improved the composer hierarchy, attachment previews/removal, visibility controls, inline status feedback, and responsive layout.
- Corrected the composer section's `aria-labelledby` target so it points to the actual heading.
- Revoked temporary attachment preview object URLs when the composer closes and when the page is hidden.
- Kept publishing validation for required text-or-media content, supported MIME types, eight-file maximum, and six-megabyte per-file limit in the publisher service.
- Increased signed media URL lifetime from five minutes to one hour to reduce broken media during longer feed sessions.
- Rendered post timestamps as semantic `<time>` elements and labelled the media attachment region.

### Social interactions
- Comment disclosure buttons now expose `aria-expanded` and `aria-controls` state.
- Like, save, and comment controls wait for initial counts/state to resolve before accepting interaction, avoiding an early click racing the initial state fetch.
- Improved feed post surfaces, media presentation, social action controls, and comment form styling.

### Profile, notifications, and messaging
- Added a shared, presentation-only polish layer to `feed.html`, `profile.html`, `notifications.html`, `messages.html`, and `friends.html`.
- Refined notification card hierarchy and unread styling.
- Refined inbox conversation cards and unread state.
- Refined profile command and feature surfaces.
- Kept existing feature logic, navigation routes, and backend contracts intact.

### Dialog behaviour
- Replaced the Friends page's two remaining `window.confirm()` calls (unfriend and block) with the existing accessible SPIKE in-app confirmation dialog.
- Added regression coverage to reject native `window.alert`, `window.confirm`, and `window.prompt` calls in first-party HTML/JavaScript.

### Publishing identifier robustness
- Replaced the weak non-UUID fallback in the post publisher with an RFC 4122 version-4 UUID fallback, using `crypto.getRandomValues` where available.

## Verification performed
- `npm test`: 37 tests passed, 0 failed.
- `npm run check`: passed; 61 JavaScript files, 28 HTML pages, and 61 CSS files checked, including local references, Worker config, and migration-baseline consistency.
- Static scan: no remaining native `window.alert`, `window.confirm`, or `window.prompt` calls.
- Static scan: no duplicate HTML IDs detected in root-level pages.
- Static scan: no obvious `service_role` key/private-key marker exposed in project source.
- Original assets and Supabase Edge Function sources were preserved from the original archive.

## Not verified in this environment
- No authenticated live Supabase session was available, so live post creation, Storage upload permissions, signed URL access, RLS policies, realtime delivery, and rollback behaviour were not exercised against the production project.
- A headless Chromium visual pass could not be completed in this environment; automated DOM/source checks passed, but physical Android and desktop device testing remains outstanding.
- No database schema, RLS policy, Edge Function, production secret, or deployment configuration was changed.

## Deployment note
Deploy only after testing with a real authenticated account and confirming the current Supabase project's Storage bucket and RLS policies. This archive is a source upgrade, not a claim that production integration testing has been completed.
