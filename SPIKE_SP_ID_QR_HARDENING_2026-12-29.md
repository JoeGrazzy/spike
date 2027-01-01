# SPIKE SP ID and QR hardening — 29 December 2026

## Completed in this release

- QR payload parsing accepts only same-origin SPIKE profile routes (`profile.html`, `/u…`, `/user…`) and valid UUID identifiers. Arbitrary external URLs containing UUID-looking query values are rejected.
- QR payload input is length-bounded before parsing.
- Gallery QR uploads are limited to 12 MB and must be image files.
- Camera scanning reuses a single canvas and scans at a bounded 10 frames per second to reduce allocation and CPU pressure on mobile devices.
- QR, camera scanner and connection preview overlays expose dialog semantics for assistive technology.
- SP ID share sheet now has working system-share, WhatsApp and copy actions. It shares the normalized SPK ID and profile URL together.
- Removed the unimplemented in-app friend-selection/share controls rather than leaving dead controls in the interface. The supported share options remain available.
- SP ID share sheet closes by close button, backdrop, or Escape and restores focus to its trigger.

## Product and security behavior retained

- A QR scan previews the member before any action is sent.
- Confirming the preview sends a friend request; it does not create instant friendship.
- The recipient still accepts the request before the relationship becomes mutual friendship.
- Self-connect and blocked-member checks remain in place.

## Verification

- `npm test`: 269 tests passed, 0 failed.
- `npm run check`: passed; 75 JavaScript files, 30 HTML pages and 82 CSS files checked.
- `node --check js/spike-profile-runtime.js`: passed.

## Deployment note

This is a frontend/source release. It does not apply Supabase migrations or change production configuration. Camera permission, HTTPS, browser-specific camera behavior, live Supabase RPCs/RLS and physical Android devices must still be verified in the deployed environment.
