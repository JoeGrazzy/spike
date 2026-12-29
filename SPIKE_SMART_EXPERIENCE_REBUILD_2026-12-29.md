# SPIKE Smart Experience Rebuild — 2026-12-29

## Scope and implementation

This is an integrated source update based on the latest SPIKE Signal Loader archive. It deliberately preserves existing Supabase tables, RLS policies, OAuth/recovery routes, profile editor and cover framing workflows, messaging RPCs, realtime subscriptions, and the single feed composer.

### 1. SPIKE Loader and loading rules
- Upgraded the shared loader lifecycle to v3.
- Added `SpikeLoader.withOperation(name, task, options)` for consistent async operation state, `aria-busy`, optional button copy, and start/end lifecycle events.
- Kept the independent `launch.html` pre-index session check and MFA/recovery-safe routing.
- Existing page-level loaders remain limited to intentional first-load contexts; composer/button actions remain local rather than triggering full-screen overlays.

### 2. Smart Feed
- Strengthened the existing For You ranking using separate freshness, engagement, and discussion signals (likes, comments, saves).
- Retained chronological fallback if ranking metrics cannot be fetched.
- Preserved the Following filter, muted-keyword preference, paginated loading, and realtime refresh.

### 3. Smart Messaging
- Preserved the existing inbox search and Inbox/Unread/Online filters, conversation tools, shared-file search, presence, typing state, and realtime lifecycle.
- Kept newest-activity ordering; no duplicate messaging controls or schema changes were introduced.

### 4. Profile Identity
- Preserved the existing profile identity system: SPK ID, cover framing studio, profile editor, presence/privacy strip, exact counts, and Posts/Media/About views.
- Existing preview-before-upload and framing persistence remain the single cover workflow.

### 5. Notification Intelligence
- Added accessible Today, Yesterday, and Earlier notification sections.
- Existing filters, search, read state, realtime refresh, privacy preferences, and delete actions remain intact.

### 6. Creator Studio
- Added per-account text-draft autosave and restore to the existing single composer.
- Drafts are cleared only after successful publish or explicit discard; media files and location permissions are not persisted in local storage.
- Preserved the existing single audience selector and media picker; no duplicate composer controls were added.

## Verification
- `npm test`: 123 tests passed, including message-page smoke tests.
- `npm run check`: passed (70 JavaScript files, 30 HTML pages, 71 CSS files).
- No database migration was added or applied.
- No staging branch was created.
- No production deployment was performed.

## Deployment note
Deploy this package through the existing Cloudflare Worker deployment process. After deployment, verify the startup/session routes, For You ranking, notification grouping, draft restoration, profile cover flow, and messaging on a real mobile device. OAuth provider credentials and live Supabase behaviour require the configured production environment for end-to-end verification.
