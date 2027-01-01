# SPIKE Admin Overview Polish — 1 January 2027

## Changes
- Removed the technical owner-statistics/automatic-refresh caption from the dashboard.
- Removed the registration-period selector; the registration card now consistently reports the current Nigeria-time calendar day.
- Removed the routine overview-success message and the last-updated timestamp/timezone display.
- Kept the existing 60-second visibility-aware background polling.
- Moved the single global overview refresh control beside the Platform Overview heading and gave it an accessible label.
- Kept real errors visible and retained unsupported-metric handling; no values are estimated.
- Updated the Admin controller cache version so clients request the revised script.

## Verification
- Added three focused Admin overview regression tests.
- `npm test`: 335 tests passed; Messages page smoke tests passed.
- `npm run check`: passed (78 JavaScript files, 30 HTML pages, 84 CSS files).
- Live authenticated browser interaction and deployment were not performed by this local package build.
