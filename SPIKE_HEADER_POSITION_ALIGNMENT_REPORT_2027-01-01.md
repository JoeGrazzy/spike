# SPIKE Header Position Alignment — Verified Update

Date: 1 January 2027

## Scope

The Feed header remains the reference for the top-edge placement and safe-area treatment of primary page headers. This update does not copy Feed menu contents, alter page-specific menu functionality, or redesign the Feed header.

## Changes

- Updated the shared `css/spike-global-header-standard.css` to V2.
- Extended the shared sticky top-edge/safe-area contract to primary page header variants that were previously outside the selector: referrals, friends, followers, the standalone room page, and Help.
- Kept the same shared header sizing variables, zero top offset, safe-area handling, and in-flow sticky behaviour.
- Preserved page-specific header contents, actions, and menu functionality.
- Kept camera/scanner and fullscreen media overlay chrome outside the primary-header rule so those controls retain their dedicated safe-area handling.
- Bumped the shared stylesheet cache version on all 30 HTML pages.
- Added regression coverage for the additional header variants.

## Verification

- `npm test`: **278 passed, 0 failed**.
- Messaging page smoke tests: **passed**.
- `npm run check`: **passed** — 75 JavaScript files, 30 HTML pages, and 83 CSS files checked; local references, Worker configuration, and checked-in migration manifest consistent.

## Limitations

This is source-level and automated verification. A live visual check on physical Android devices and production pages was not available in this run. Device-specific browser safe-area rendering should still be confirmed after deploying the ZIP to a preview environment.

No production deployment or database changes were performed.
