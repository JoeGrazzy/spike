# SPIKE Header Position Fix — 1 January 2027

## Reference and intent
The Feed header shown above the open Feed menu is the visual geometry reference. The menu sheet and its contents are not being copied to other pages. Each page keeps its own header controls, title, menu content and functionality.

## Implemented
- Set the shared primary-header geometry to the Feed reference: 76px total height, top offset 0, centered alignment and 7px vertical inset.
- Applied the same geometry to the shared primary header variants used by Feed, profiles, messages, rooms, wallet, Admin, connections, Help, legal/policy and tools pages.
- Increased selector specificity so page-level CSS cannot casually override the shared top placement or height.
- Kept header contents and actions page-specific; no menu features were copied or removed.
- Kept camera/scanner and fullscreen media overlay chrome outside the primary-header selectors.
- Ensured all 30 HTML pages load the shared stylesheet and bumped its cache key to `20270101-header-v3`.
- Added regression tests for the 76px top-edge geometry and shared stylesheet coverage.

## Verification
- `npm test`: 280 passed, 0 failed (includes messaging smoke tests).
- `npm run check`: passed; 75 JavaScript files, 30 HTML pages and 83 CSS files checked.
- No production deployment or live-device visual verification was performed. Final confirmation on the user's Android browser requires loading this ZIP in a preview/deployed environment and checking representative pages.
