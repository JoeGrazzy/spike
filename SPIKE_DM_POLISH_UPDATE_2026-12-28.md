# SPIKE Direct Messages Polish Update

Date: 2026-12-28
Base package: `SPIKE_Deep_Review_Upgrade.zip`

## Implemented

- Added one shared `css/spike-dm-polish.css` layer to `messages.html` and `message.html`, loaded once after the base messaging stylesheet.
- Refined inbox spacing, search focus treatment, filter chips, conversation cards, unread emphasis, avatar sizing, metadata and empty-state presentation.
- Repositioned the contact picker and message/attachment action panels to the visual centre of the screen, with bounded height, internal scrolling, backdrop blur and mobile safe-area spacing.
- Improved touch feedback, keyboard focus visibility and reduced-motion behavior.
- Added cache-busting versions to the messaging runtime references on both pages.
- Added regression tests for stylesheet loading, centred dialogs, mobile scroll containment and preservation of the single inbox/search/filter controls.

## Preserved

- Inbox search and Inbox / Unread / Online filters.
- New conversation flow, All / Following / Followers contact tabs and optional group naming.
- Message replies, copy, share, reactions, report and delete actions.
- Private media attachments, voice notes, message pagination, presence and realtime subscriptions.
- Existing message rendering and data/controller behavior; no database schema, RLS policy, permissions or production data were changed.

## Verification

- `npm test`: passed (53 tests; messaging page smoke checks passed).
- `npm run check`: passed (61 JavaScript files, 28 HTML pages and 62 CSS files checked).
- Duplicate HTML IDs and local asset references are checked by the existing messaging smoke test.

## Remaining live-test boundary

This package-level verification does not replace an authenticated browser/device test with two real accounts. Live message delivery, presence, read receipts, voice-note recording/playback, media upload/download, and actual deployed rendering still need that end-to-end check. No production deployment was performed.


## Deeper DM reliability pass

- Added MIME fallback detection for common image, video and audio extensions when Android document providers return an empty or generic `application/octet-stream` type. The server-side allowlist remains unchanged; unsupported formats are still rejected.
- Added a cache-busting version to the private media-routing script so clients fetch the updated MIME fallback logic.
- Added a regression test for the extension fallback.

### Verification after deeper pass

- `npm test`: 54 tests passed, including the added Android MIME fallback regression test.
- `npm run check`: passed (61 JavaScript files, 28 HTML pages and 62 CSS files).
- Two-account live tests and production deployment remain unperformed.

## DM security and privacy audit — 2026-12-28

Read-only production inspection was performed against the Supabase project referenced by the existing Messages V1 audit. The following were confirmed:

- `chat-attachments` is private (`public = false`), capped at 50 MiB, and its Storage SELECT policy permits the uploader or a member of the conversation encoded in the object path. Upload, update, and delete policies are scoped to the uploader's user folder.
- `messages` SELECT and INSERT policies require conversation membership and the authenticated sender identity. Message soft-delete/update policy is sender-scoped.
- `conversation_members` UPDATE column privileges do not allow changing `conversation_id` or `user_id`; only read-receipt/mute fields are updatable. This closes a possible membership-reassignment concern.
- The deployed `can_message_spike_user` and `private.create_conversation` logic check account state, message privacy, and both-direction blocks when starting a conversation.

Two production permission gaps were found and recorded in `security/DM_SECURITY_PATCH_2026-12-28.sql`:

1. The deployed `messages_insert_member` policy checks membership but does not re-check block relationships for an existing direct conversation. A restrictive INSERT policy is prepared to reject new direct messages when either participant has blocked the other. Group conversations are intentionally unaffected by this specific rule.
2. `authenticated` currently has table-level INSERT on `public.reports`, including the ability to supply moderation columns (`status`, `reviewed_by`, `reviewed_at`). The prepared patch removes table-level INSERT and grants only `reporter_id`, `target_type`, `target_id`, `reason`, and `details`; existing RLS still requires the caller as reporter and `status = 'open'`.

**Important deployment boundary:** The SQL patch is a reviewed, unapplied patch file. No live database policy or privilege was changed. The Supabase CLI is not installed in this project environment, so this was not added to the migration history or executed against production. Apply through the project's reviewed Supabase migration/SQL process, then run the verification block included in the patch and perform two-account blocked-DM/report tests.

Automated verification after adding the patch: `npm test` passed (57 tests, 0 failures); `npm run check` passed (61 JS files, 28 HTML pages, 62 CSS files and local project references). The security patch tests validate the intended SQL policy and privilege boundaries, not the production effect of an unapplied patch.

## Conversation header tools follow-up

- Added one compact conversation-tools entry point beside the existing refresh action; existing composer attachment, voice-note, per-message action, inbox search/filter, and message refresh controls were preserved and not duplicated.
- Added conversation-scoped message search using the existing authenticated Supabase client and RLS-protected `messages` table. Results exclude deleted messages, show sender/time/context, and are capped to the 40 most recent matches.
- Added a Shared files view for attachments in the active conversation. It uses the existing private `chat-attachments` bucket and short-lived signed URLs; it does not expose raw storage paths or add public storage access.
- Added responsive panel styling, accessible tabs, Escape/backdrop dismissal, focus restoration, debounced search, stale-search response protection, and a single-flight shared-file loader.
- Deliberately did not add call/video-call, pinning, mute, block, report, or a second attachment composer entry point because those are not supported as distinct thread-header tools in this page/runtime. Existing message-level report and composer features remain where they already belong.
- No database schema, policies, migrations, production data, or staging branches were changed.
