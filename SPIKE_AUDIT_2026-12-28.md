# SPIKE Source Audit — 28 December 2026

## Scope

Reviewed the supplied `Spike.zip` source tree. This was a source-level audit of the 28 HTML pages, first-party JavaScript, CSS, Cloudflare Worker/static-asset configuration, project scripts, and checked-in Supabase migration files. No production credentials were present in the scanned source/config files.

## Verification performed

- `npm test`: 43 Node tests passed, 0 failed; messages-page smoke test passed.
- `npm run check`: passed; 61 JavaScript files, 28 HTML pages, and 61 CSS files checked by the project validator.
- JavaScript parser check: all first-party JavaScript files passed `node --check`.
- Added `scripts/source-syntax.test.js` so first-party JavaScript syntax is checked automatically by the normal `npm test` command.
- No missing local references, duplicate IDs, duplicate local script/style includes, or unreferenced CSS were reported by the existing project validator.
- Static scan found no service-role key/private-key/JWT-shaped secret literals in first-party source/config files.
- Worker entrypoint is limited to serving the configured static asset binding; application data access is performed by the browser Supabase client.
- Confirmed the archive contains a Cloudflare Worker static-assets configuration and an asset-ignore file excluding migrations, scripts, tests, and project documentation from the public asset manifest.

## Changes in this audit build

- Added an automated first-party JavaScript syntax regression test.
- Rebuilt the Settings search experience in `settings.html`: search now finds individual controls and opens the correct category, highlights the match, scrolls it into view, and focuses the relevant input when possible. Added accessible result semantics and mobile styling. Grouped notification controls into Social activity, Messages and SPIKE updates, clarified privacy/security guidance, and made the Save bar appear only after a real setting change.
- Improved Settings save feedback in `js/spike-settings-controller.js` so unsaved edits are clearly identified and users are told which preferences sync to their account versus remain on the current device.
- Added regression coverage for individual-setting search, save-scope messaging, and the dirty-only Save bar.
- Fixed profile post editing in `js/spike-profile-runtime.js`: the client previously attempted to write `posts.updated_at`, but the live database intentionally withholds UPDATE permission on that column. The `posts` table already has a `set_updated_at` trigger, so the client now updates only the editable `body` field and lets the database maintain its timestamp. Added a regression test to prevent this permission mismatch from returning.
- Rebuilt the Feed post composer in `js/spike-feed-supabase.js` and `css/spike-feed-supabase.css` as one responsive Creator Studio surface: clearer hierarchy, stronger spacing and theme-aware styling, simpler media/location controls, one close action, one publish action, attachment previews, and accessible status feedback. Added a mount guard to prevent a second primary composer from appearing. Location sharing now disables itself for non-public visibility, avoiding a predictable publish-time error. Added regression tests for the single-composer guard, duplicate-action removal, mobile styling and location visibility rules.
- Reworked published Feed post cards with clearer author identity, separate handle/time metadata, privacy chips, and responsive multi-attachment image/video/audio layouts. Fixed the timestamp styling mismatch and kept the existing Like, Comment, Save and Share attachment point intact. The composer now uses the authenticated avatar image when the session metadata provides one. Added a regression test for the new post structure and responsive media gallery.
- Re-ran the full test suite and project validator after these changes; all checks pass (43 tests).

## Live Supabase integration audit

- Confirmed the historical backend environment (not authoritative for fresh provisioning) is healthy and that the application RPCs referenced by the first-party JavaScript are present and executable by the authenticated role.
- Verified core post, engagement, profile, messaging, room, wallet, and notification tables, their RLS policies, and the relevant authenticated grants/column-level privileges.
- Verified private storage buckets and access policies for post media, chat attachments, identity documents, room media, and avatars. Private media reads are constrained by ownership or membership/visibility helper checks.
- Confirmed the post timestamp mismatch described above from live column privileges and the installed database trigger; fixed the client rather than granting broader database permissions.
- Three narrowly scoped live database changes were already applied in this audit: post-location insert policy correction, notification `is_read` column UPDATE grant, and safe retirement of obsolete calling backend objects while preserving unrelated presence helpers.
- The Supabase security advisor still reports 49 authenticated-callable SECURITY DEFINER functions. These were not bulk-revoked because the application intentionally uses protected RPC wrappers; function-by-function authorization review remains appropriate. Performance advisor unused-index notices were not acted on blindly.

## Findings and follow-up

1. **Content Security Policy is report-only.** `_headers` currently declares `Content-Security-Policy-Report-Only`, so it reports policy violations but does not block them. Moving to enforcement requires collecting browser reports and testing every page first; enforcing the current policy blindly could break inline scripts/styles or integrations.
2. **Admin authorization must remain server-side.** `spike-supabase-guard.js` includes a client-side admin email/role gate. This is useful for navigation but is not an authorization boundary; all admin data/functions must independently enforce role authorization through RLS or trusted server-side checks.
3. **Live browser/device verification remains outstanding.** No real authenticated browser session, two-account social workflow, camera/QR device test, Android/iOS device test, production Cloudflare deployment, or cache-propagation test was completed in this audit. A headless Chromium attempt did not complete reliably in this environment, so it is not counted as a browser pass.
4. **Database migration safety is not certified by static inspection alone.** The checked-in migrations include destructive cleanup of calling-related database objects. Apply migrations only after confirming the target project's migration history and intended feature retirement; do not replay historical migrations manually.

## Result

The supplied source passes its included automated checks plus the added JavaScript syntax regression test. This is not a certification that every production workflow works: real-time behavior, authorization policies, storage access, browser rendering, device APIs, and production deployment require live integration testing.


## Feed visual refinement — 2026-12-28 (user screenshot review)
- Reworked the mobile composer spacing and textarea focus treatment to prevent the counter/helper row from colliding with the textarea; reduced oversized controls and consolidated the audience selector to one canonical control.
- Rebalanced post cards: clearer author metadata, compact readable timestamp, improved body/media spacing, visibility chip separated from a full-width social action group.
- Social actions now use a balanced four-column desktop row and a two-column mobile grid, avoiding the awkward right-heavy action cluster seen in the supplied screenshot.
- Kept existing post publishing, attachment limits/previews, location rules, signed media loading, likes, comments, saves, and sharing handlers.
- Verification after this refinement: `npm test` 43/43 passed; `npm run check` passed. Browser visual testing and deployment remain outstanding.


## Feed visual cohesion pass — 28 December 2026
- Reworked the Feed composer and published-post visual layer to use a consistent SPIKE purple accent, surface colors, border radii, spacing, and typography.
- Fixed the composer helper/counter row so it sits below the textarea without overlap.
- Added runtime normalization to keep one audience selector and position the helper row directly after the editor when an existing composer mount is reused.
- Standardized post headers, content spacing, media galleries, visibility labels, social-action grid, and comment panel.
- Added mobile-specific layout and keyboard-focus styling while preserving publishing and social-action hooks.
- Added regression coverage for composer normalization and Feed visual rules.
- Verification: 45 automated tests pass; project validator passes. Authenticated live-browser visual verification remains outstanding.

## Feed composer follow-up — 2026-12-28
- Removed automatic focus from the post textarea when the composer expands; the keyboard now waits for the user to tap the input.
- Replaced the direct media-input launch with a branded SPIKE media bottom sheet offering camera, photo/video library, and file browsing choices. The native device picker is invoked only after a deliberate choice because browser security requires OS-mediated file access.
- Added backdrop dismissal, close control, Escape-key dismissal, safe-area spacing, reduced-motion support, and focus return to the media button.
- Kept the existing single file input as the publishing source so file validation, previews, and upload integration remain intact.
- Verification: `npm test` — 47 passed, 0 failed; `npm run check` passed. Real Android device/browser visual and camera/file-picker testing remains outstanding.

## Feed modal and interaction refinement — 28 December 2026
- Rebuilt the Add media experience as a true viewport-centered SPIKE modal, mounted directly under `document.body` so composer stacking contexts, feed cards, and bottom navigation cannot cover it.
- Replaced the placeholder media glyph with a consistent inline SVG image-plus icon; added clear camera, media-library, and file-browse icons.
- Replaced the audience dropdown with a single visible audience trigger and a separate centered selection dialog for Public, Followers, and Only me. The hidden select remains the canonical publishing value, and audience changes continue to dispatch the existing change event used by location rules and the post publisher.
- Added selected-state feedback, a confirmation action, backdrop/close/Escape dismissal, mobile sizing, reduced-motion handling, and a high modal layer.
- Kept composer expansion from focusing the text area, preserving the requested no-auto-keyboard behavior.
- Added regression coverage for portal mounting, centered modal styling, selected audience options, and the actual visibility value passed to publishing.
- Verification: `npm test` — 48 passed, 0 failed; messages-page smoke test passed. `npm run check` passed (61 JS, 28 HTML, 61 CSS files). Headless Chromium visual preview did not complete in this environment; no real-device visual or camera/file-picker test and no deployment are claimed.

## Settings appearance theme picker refinement — 28 December 2026
- Removed the competing global surface-control enhancement from the Appearance theme select. The existing SPIKE Select Experience now owns the control and its centered theme modal, eliminating the duplicated/fragmented controls visible in the supplied Settings screenshots.
- Retained the three canonical themes: Obsidian Violet, Porcelain Daylight, and Jade Carbon. The centered modal keeps the existing selected-state checkmark and updates the shared theme runtime immediately.
- Refined the single theme trigger with theme-aware styling and responsive sizing; removed the redundant decorative dot/control.
- Excluded the instant-applied theme preference from the generic unsaved-changes bar so selecting a theme does not falsely imply it needs a second Save action.
- Verification: `npm test` — 50 passed, 0 failed; messages-page smoke test passed. `npm run check` passed (61 JavaScript, 28 HTML, 61 CSS files). Real-device visual verification and deployment remain outstanding.

## Deep backend authorization review — 28 December 2026 (second pass)

### Verification performed
- Re-ran `npm test`: **50 tests passed**, 0 failed; the messages-pages smoke test passed.
- Re-ran `npm run check`: passed; validator checked 61 JavaScript files, 28 HTML pages and 61 CSS files, including local references, Worker config and the known migration baseline.
- Queried the live Supabase catalog and confirmed every inspected table in the exposed `public` schema has RLS enabled.
- Reviewed all four public room compatibility views: each is configured with `security_invoker=true`; `anon` has no SELECT privilege and `authenticated` does.
- Reviewed all seven `public` tables reported by the advisor as RLS-enabled without policies. Both `anon` and `authenticated` have no direct SELECT/INSERT/UPDATE privileges on these tables, so these tables are default-deny through the Data API rather than accidentally exposed.
- Reviewed public `SECURITY DEFINER` inventory: 51 functions; none is executable by `anon`. All 26 `spike_admin_*` functions inspected contain the `private.is_admin()` authorization guard. User-facing functions were reviewed for authenticated-user binding; the QR wrapper delegates to the guarded friend-request RPC, and catalog RPCs return catalog data only.
- The advisor currently reports 49 authenticated-callable `SECURITY DEFINER` functions. This is a broad warning category, not proof that each function is vulnerable; permissions were not blanket-revoked because those RPCs are part of the application contract.
- The advisor reports 20 RLS-enabled tables without policies (including private-schema/internal tables) and 46 unused-index notices. Neither was changed automatically: no-policy tables are internal/default-deny, and index usage can be low simply because the app is early or a feature is infrequently used.

### Changes made in this pass
- No live database permissions or policies were changed. The read-only checks did not establish a concrete authorization bypass, and destructive blanket changes could break the product or financial workflows.
- Updated this report with current verification and the distinction between advisor warnings and confirmed vulnerabilities.

### Remaining work
- Run two-account integration tests for friend requests, private posts, comments, DMs, rooms, blocks, and storage access using real test accounts.
- Run authenticated UI workflows on Android Chrome and desktop browsers; static tests do not prove rendering, keyboard behavior, media picker behavior, or realtime delivery.
- Profile real page load/network behavior before removing indexes or flattening CSS bundles.
- Collect CSP report-only violations before moving to enforced Content Security Policy.
- No production deployment was performed in this pass.
