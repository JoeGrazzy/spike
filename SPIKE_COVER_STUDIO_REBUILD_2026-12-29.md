# SPIKE Cover Studio — Clean Rebuild

Date: 2026-12-29

## What changed

The previous cover editor was embedded in `js/spike-profile-runtime.js` and shared image-framing helpers with unrelated profile/avatar behaviour. The replacement separates cover responsibilities into three focused modules:

- `js/spike-cover-framing.js` — one normalized framing model and the shared image-fit/focal-position calculation used by both the editor preview and the saved profile banner.
- `js/spike-cover-service.js` — the only cover upload and persistence path. It uploads the original image, writes `profiles.cover_path`, stores the framing in existing Supabase user metadata, and attempts to restore the previous cover if framing persistence fails.
- `js/spike-cover-studio.js` — the Cover Studio interface, preview lifecycle, drag/pinch gestures, zoom control, reset, cancel, save state, focus handling and profile-banner rendering.

The old cover editor methods and cover-specific state were removed from `js/spike-profile-runtime.js`. Avatar framing remains in that runtime and is not coupled to Cover Studio. `js/spike-media-routing.js` now handles avatar uploads only; cover upload is no longer routed through a second generic upload path.

## User-facing behaviour

- One cover picker opens one Cover Studio.
- New photos are previewed locally; no network upload starts until the user chooses **Upload & save cover**.
- Drag, pinch zoom, zoom slider and reset update the preview.
- The preview and profile banner use the same geometry function and saved focal coordinates.
- Cancel keeps the existing profile cover and framing.
- The existing cover remains in place until the new image and framing are saved.
- Failed framing persistence triggers an attempt to restore the previous `cover_path`.
- The duplicate cover-photo picker was removed from the general profile editor; cover management lives in Cover Studio.
- The original image is uploaded without client-side canvas re-encoding.

## Data and deployment safety

- Existing `profiles.cover_path` remains the cover image field.
- Existing `spike_cover_frame` Supabase user metadata remains the framing store.
- No database migration was created or applied.
- No staging branch was created.
- No production deployment was performed.

## Verification

- `npm test`: 100 tests passed, 0 failed; messaging page smoke tests passed.
- `npm run check`: passed; 64 JavaScript files, 28 HTML pages and 66 CSS files checked.
- HTML parser: all 28 HTML pages parsed with zero errors.
- Added dedicated Cover Studio tests for separation of responsibilities, old metadata compatibility, clamping, drag/pinch geometry, shared preview/banner calculations and rollback behaviour.

Live authenticated Cloudinary/Supabase uploads and physical Android pinch gestures still require browser/device verification against the deployed app; static tests do not claim that live check was performed.
