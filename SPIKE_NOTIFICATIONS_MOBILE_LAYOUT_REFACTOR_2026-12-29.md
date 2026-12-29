# SPIKE Notifications Mobile Layout Refactor — 2026-12-29

## Scope
Refined `notifications.html` for 360–430px mobile viewports while preserving the existing Supabase notification queries, RLS scope, realtime subscription, mark-read behavior, notification detail modal, and deep-link routing.

## Changes
- Replaced the four-part branded header with a compact three-part header: back control, centered Notifications title, and right-side refresh / mark-all-read / overflow actions.
- Removed the redundant unread status strip and Activity Snapshot card, including their now-unused styling.
- Consolidated filters to All, Unread, Mentions, Social, and Important. Live counts are rendered as small inline badges from the loaded notification rows; system, security, wallet, and announcement events are grouped under Important.
- Kept the filter strip as a horizontally scrollable, scrollbar-hidden row with non-wrapping chips and touch scrolling.
- Rebuilt search as one full-width bordered pill with inline search icon, flexible input, and an in-container clear button.
- Replaced the empty-state emoji with a muted-purple outline bell SVG. Filter/search no-result states include a reset action.
- Added bottom-nav and safe-area clearance, narrow-screen header compaction, text wrapping, and horizontal overflow containment.
- Added `css/spike-notifications-mobile-refactor.css` as the final page-specific override layer.

## Preserved behavior
- Supabase remains the only backend; no Firebase integration, database schema changes, migrations, or RLS changes.
- Existing notification load, read updates, delete actions, realtime insert/update/delete handling, notification detail modal, and message/friend request destination routing are preserved.
- Existing bottom navigation destinations are unchanged.

## Validation
- `npm test`: 199 passed, 0 failed.
- `npm run check`: passed; 73 JavaScript files, 30 HTML pages, and 80 CSS files checked.
- `node --check js/spike-notifications.js`: passed.
- Notifications HTML ID scan: 31 IDs, no duplicates.
- New page-specific stylesheet parsed with no CSS syntax errors.
- ZIP integrity checked after packaging.

## Deployment
Not deployed. Use the existing Cloudflare project configuration: root `/`, no build command, deploy command `npx wrangler deploy`. Keep the existing Supabase configuration and secrets unchanged.

Physical-device verification at 360px and 430px remains recommended after deployment; automated checks do not replace testing on the target Android devices.
