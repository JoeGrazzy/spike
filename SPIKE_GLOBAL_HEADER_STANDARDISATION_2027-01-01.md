# SPIKE Global Header Standardisation — 1 January 2027

## Objective
Correct inconsistent top positioning and mobile safe-area handling across SPIKE's HTML pages so primary page headers begin at the top edge of the available viewport, remain aligned, and do not obscure page content or interfere with camera/display cutouts.

## Implemented
- Added `css/spike-global-header-standard.css` as the shared header geometry contract.
- Loaded the shared stylesheet on all 30 HTML pages, including authentication, legal, utility, messaging, rooms, wallet and admin surfaces. Pages without a matching primary header are unaffected by the scoped selectors.
- Standardised primary header top positioning to `position: sticky` and `inset-block-start: 0` so headers remain in normal document flow rather than covering page content.
- Removed the arbitrary minimum 18px top inset from the new global contract; the top clearance now comes from `env(safe-area-inset-top, 0px)` only, avoiding unnecessary blank space and duplicate safe-area padding.
- Applied a consistent mobile/desktop content-height baseline and horizontal safe-area padding.
- Scoped changes to primary page header structures. Camera/scanner/media overlay chrome is not forcibly repositioned by this stylesheet and retains its dedicated overlay safe-area handling.
- Added regression tests for page coverage and header positioning contract.

## Covered primary header structures
- Feed/profile/general `.header`
- Notifications header inside `.app`
- Messages `.msg-topbar`
- Rooms `.rooms-topbar`
- Wallet and Admin `.wallet-top`
- Settings `.top`
- Other matching top-level page header variants

## Verification
- `npm test`: **277 passed, 0 failed**.
- Messaging page smoke tests: **passed**.
- `npm run check`: **passed** — 75 JavaScript files, 30 HTML pages and 83 CSS files checked; local references, Worker configuration and checked-in migration manifest consistent.
- ZIP archive integrity: verified after packaging.

## Limitations
This is source-level CSS/HTML and automated regression verification. No live production deployment, authenticated browser session, physical Android device, or camera-cutout hardware test was performed. Actual rendered alignment should be confirmed on the user's Android device after deploying this ZIP. If any individual page uses a custom nested header not matching the audited structures, it requires a targeted follow-up rather than a broad global override.
- Final selector review also confirmed that pages without a `data-spike-page` attribute are covered by structural header selectors; this avoids leaving standalone pages outside the shared contract.
