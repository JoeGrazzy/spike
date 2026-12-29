# SPIKE DM Voice Player Fix — 2026-12-29

## Changes
- Added sender identity above each voice note: profile avatar and display name; own voice notes are labeled “You”.
- Kept the existing custom waveform player and native audio playback engine.
- Added per-object signed-URL fallback when a batch signing response omits a URL or returns an individual file error.
- Added a retry action that requests a fresh short-lived private URL when playback fails or an earlier URL expires.
- Added clear loading/error recovery states while preserving playback speed, waveform seeking, and single-player-at-a-time behavior.
- Added OGG/Opus audio MIME and extension handling for compatible voice recordings.
- Added regression coverage for sender identity and signed-URL recovery.

## Validation
- `node --check js/spike-messages.js` — passed.
- `node --check js/spike-media-routing.js` — passed.
- `npm test` — 172 tests passed.
- `npm run check` — passed (72 JavaScript files, 30 HTML pages, 79 CSS files).

## Remaining verification
No authenticated two-account browser/device test or production deployment was performed. Actual playback still depends on the deployed Supabase Storage policies allowing conversation members, including the uploader, to create signed URLs for the private `chat-attachments` objects. This source update does not weaken bucket privacy or change RLS/storage policies.
