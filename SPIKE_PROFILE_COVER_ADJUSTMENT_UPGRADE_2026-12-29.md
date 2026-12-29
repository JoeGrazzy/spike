# SPIKE Profile Cover Adjustment Upgrade — 2026-12-29

## What changed
- Rebuilt the cover adjustment preview around a fixed 2.5:1 frame, matching the crop ratio used when exporting the saved cover. This removes the mobile preview/export mismatch.
- Added a working, accessible zoom slider with a live percentage readout; pinch zoom and drag repositioning remain supported.
- Kept reset, cancel, and save actions in the existing editor and retained the existing Cloudinary upload and Supabase profile update path.
- Added a guard against repeated save submissions while a cover is being uploaded.
- Refined the editor's responsive layout, safe-area guide, contrast, and touch sizing without adding duplicate profile controls.

## Verification
- `node --check js/spike-profile-runtime.js` passed.
- `npm test` passed: 88 tests, including the new cover-editor regression test; messaging smoke tests passed.
- `npm run check` passed: 61 JavaScript files, 28 HTML pages, and 65 CSS files validated.

## Not verified
No authenticated live-browser/device session was available, so actual Cloudinary upload, Supabase persistence, and visual rendering on physical devices still require live testing after deployment.
