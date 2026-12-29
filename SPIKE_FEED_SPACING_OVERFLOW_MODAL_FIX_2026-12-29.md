# SPIKE Feed spacing and post overflow modal update

## Changes
- Increased the feed header-to-content breathing room and added safe-area-aware top/bottom spacing.
- Increased separation between the feed filters, composer, and post cards; the post list now uses a consistent 16px grid gap.
- Moved post overflow menus into a body-level, centered modal with a dimmed/blurred backdrop, safe-area padding, bounded height, internal scrolling, Escape/backdrop dismissal, keyboard navigation, and focus restoration.
- Preserved the existing owner/viewer action handlers and data operations, `⋯` triggers, `🌐 Public` badges, Like/Liked counts, and compact action rows.
- Kept the fifth bottom navigation label as `MeYou` and normalized it on feed load.
- Carried forward the latest separate composer controller/view files already present in the project library.

## Verification
- `node --check js/spike-social-actions.js` passed.
- `npm test` passed: 149 tests, 0 failures; messages page smoke tests passed.

## Files changed
- `js/spike-social-actions.js`
- `css/spike-feed-final-polish.css`
- `feed.html`
- `js/spike-feed-composer.js` (updated to the latest supplied controller)
- `js/spike-feed-composer-view.js` (updated to the latest supplied view)
- `scripts/feed-overflow-modal.test.js` (new focused regression checks)
- `scripts/spike-regression.test.js` (adjusted stale assertion to match the latest intentional no-auto-focus composer behavior)
