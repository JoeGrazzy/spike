# SPIKE Feed Header & Layout Fix — 1 January 2027

## Implemented
- Added a Feed-only final-authority stylesheet loaded after the existing global header and brand styles.
- Set the Feed header to `top: 0`, zero top margin and zero top padding; removed the extra safe-area band above the header.
- Kept the brand, Feed title and action controls in a single non-wrapping flex row. Controls have fixed non-shrinking dimensions; menu contrast and opacity are explicit.
- Removed header clipping/glow overflow and prevented header controls from being clipped.
- Tightened the Feed status/For You/Following spacing without changing tab markup or behaviour.
- Left post/composer markup, feed-card styles and bottom navigation markup/behaviour unchanged.
- Added regression tests for stylesheet authority, header geometry/controls and preserved feed/dock structure.
- Corrected two existing brand-icon test assertions to ignore cache-busting query strings in valid asset URLs; no product asset behaviour was changed by this test-only correction.

## Verification
- `npm test`: **286 passed, 0 failed**, including the messages-page smoke tests.
- `npm run check`: **passed** — 75 JavaScript files, 30 HTML pages and 85 CSS files; local references, Worker configuration and checked-in migration manifest consistent.

## Scope and limitations
- No backend, database, authentication, post-card, composer, or bottom-navigation logic was modified.
- No production deployment was performed.
- Automated source checks passed; final appearance still requires a real Android device/browser visual check at the target viewport and with the user's device safe-area settings.
