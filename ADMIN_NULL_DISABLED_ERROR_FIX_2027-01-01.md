# Admin null-button error fix — 2027-01-01

## Root cause
Admin account actions awaited a reason/confirmation dialog before reading `event.currentTarget`. Browsers clear `currentTarget` after the event dispatch completes, so the subsequent `.disabled` assignment could target `null`.

## Changes
- Capture the verification and deletion-review buttons synchronously at the start of their click handlers, before awaiting dialogs.
- Fail closed with a visible status message if an action button is unexpectedly unavailable.
- Guard the account-status action against a missing button reference.
- Guard the optional Phase 14 gifting toggle before setting its disabled state.
- Add `scripts/admin-null-button-regression.test.js` to prevent regressions.

## Verification
- `npm test`: 333 tests passed; messages-pages smoke tests passed.
- `npm run check`: passed (78 JavaScript files, 30 HTML pages, 84 CSS files).
- Targeted null-button regression and JavaScript syntax checks: 4/4 passed.

## Deployment note
This is a source-package fix only. It has not been deployed to the live site or verified against a live browser session/Supabase project.
