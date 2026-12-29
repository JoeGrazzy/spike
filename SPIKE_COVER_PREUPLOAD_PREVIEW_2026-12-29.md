# SPIKE Cover Pre-upload Preview — 2026-12-29

## Behaviour
- Selecting a cover photo from either the profile banner or profile editor opens the existing centred cover editor. It does not start an upload.
- The preview uses a local object URL and the same cover framing renderer used by the profile banner. The preview viewport adopts the live cover container aspect ratio.
- Drag, one-finger pan, two-finger pinch zoom, zoom slider and Reset framing work before upload.
- Cancel/close revokes the temporary object URL and discards the selected file.
- Save cover validates the image, verifies the signed-in owner, uploads the original image without canvas re-encoding, updates the profile cover URL, and persists scale/focal offsets in Auth user metadata.
- The existing cover remains in place until the new upload and framing metadata have both succeeded. If framing metadata fails, the code attempts to restore the previous cover URL and reports whether restoration itself failed.
- Existing cover framing can still be adjusted and saved without re-uploading.

## Files changed
- `profile.html` — copy, image formats, cache-busted script references.
- `js/spike-media-routing.js` — cover inputs now dispatch a preview event instead of using the immediate-upload path; avatar upload path is unchanged.
- `js/spike-profile-runtime.js` — local preview lifecycle, touch/mouse gestures, zoom, reset, explicit upload/save and persisted framing.
- `scripts/profile-upgrade.test.js` — regression coverage for preview-before-upload.

## Verification
- JavaScript syntax checks passed.
- `npm test`: 98 passed, 0 failed; messaging smoke tests passed.
- `npm run check`: passed (61 JavaScript files, 28 HTML pages, 65 CSS files).
- Live authenticated browser/device upload testing has not been performed.
