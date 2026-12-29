# SPIKE DM Interaction Audit — 2026-12-28

## Scope
Audited the actual DM inbox and conversation runtime in `js/spike-messages.js`, `messages.html`, `message.html`, and the final DM experience stylesheet. Kept existing message, media, voice-note, reaction, report, delete, presence, realtime, and private-storage flows.

## Confirmed fixes
- Search results are now actionable. Selecting a result loads older pages as needed (bounded to 30 pages), scrolls the matching message into view, and briefly highlights it. Search remains scoped to the active conversation and excludes deleted messages.
- Shared Files now renews private signed URLs after four minutes instead of keeping five-minute URLs cached indefinitely. This avoids stale links when a user leaves the panel open or revisits it later.
- Conversation Tools now traps keyboard focus while open, while preserving Escape dismissal and focus restoration.
- Clearing a search invalidates pending debounced/in-flight search results so an older request cannot repopulate the cleared results panel.
- Added mobile-first focus/hover/highlight treatment for actionable search results.
- Updated asset query versions on both DM pages to ensure the browser loads the audited runtime.

## Preserved
- Existing inbox and thread entry points; no duplicate tools or call controls.
- Existing search permissions/scope, private `chat-attachments` bucket, signed URL approach, and 300-second URL lifetime.
- Existing MediaRecorder voice capture, microphone permission handling, upload handoff and send flow.
- Existing custom audio player and native media playback engine.
- Existing message actions, typing/presence and realtime channels.

## Verification
- `node --check js/spike-messages.js`: passed.
- `npm test`: 77 tests passed, including 3 new interaction regression tests.
- `npm run check`: passed; 61 JavaScript files, 28 HTML pages and 64 CSS files checked.
- `tests/messages-pages-smoke.mjs`: passed.
- No database migrations applied; no staging branch created.

## Not performed
- No live authenticated browser/device session was available. Microphone permission prompts, real upload/playback, signed-link renewal against the live private bucket, and real-time message navigation still require a live-device check.
