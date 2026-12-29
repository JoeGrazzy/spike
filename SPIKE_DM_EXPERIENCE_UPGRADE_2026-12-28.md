# SPIKE DM Experience Upgrade — 2026-12-28

## Scope
Visual and interaction polish for the existing direct-message experience. No new database objects, migrations, grants, RLS policies, or production data changes were made.

## Changes
- Added a final-loaded SPIKE DM visual layer so the Conversation Tools panel styling is not overridden by older conversation theme sheets.
- Refined Conversation Tools with a premium dark/emerald surface, improved spacing, segmented navigation, search field and empty/result states.
- Added Shared Files filters for All, Photos, Videos, Audio and Documents. The existing private `chat-attachments` bucket and short-lived signed URL flow remain in use.
- Replaced the browser-native audio controls with a custom accessible audio player while retaining the native HTML audio element as the playback engine. Includes play/pause, waveform seeking, elapsed/duration display, and 1×/1.5×/2× speed selection.
- Refined the live voice recording tray with recording status, timer, visual waveform and discard action. Existing MediaRecorder capture, microphone permission handling, upload handoff and send flow remain in place.
- Preserved the existing DM header entry point and avoided duplicate tools or call controls.

## Verification
- `npm test`: 74 tests passed.
- `npm run check`: passed; 61 JavaScript files, 28 HTML pages and 64 CSS files checked.
- `node --check js/spike-messages.js`: passed.
- `message.html`: 46 IDs checked; no duplicate IDs.
- ZIP integrity checked after packaging.

## Not performed
- No live authenticated browser/device test was available in this run.
- No Supabase migration was applied.
- No staging branch was created.
