# SPIKE Notifications 2.0 — 2026-12-29

## Scope
Rebuilt the Notifications surface using the latest SPIKE project archive produced for the Friends runtime-render fix. This is a focused page/controller upgrade that preserves the existing SPIKE design system, Supabase client bootstrap, Web Push setup, shared notification formatting, and bottom navigation.

## Changes
- Added a dedicated **Social** filter so the category navigation covers All, Unread, Mentions, Social, Announcements, and System.
- Expanded the Announce label to the clearer **Announcements** label.
- Made the notification status line an accessible live status region and gave the notification list a clear accessible name.
- Extended the existing authenticated, user-filtered Supabase Realtime subscription to reconcile INSERT and UPDATE events immediately. INSERT retains the existing sound/toast behavior; UPDATE refreshes read state and content in place.
- Added a guarded DELETE reconciliation handler. The current `notifications` table uses PostgreSQL's default replica identity (`d`), and Supabase documents that DELETE events filtered by a non-primary-key column such as `user_id` are not delivered unless replica identity is `FULL`. No database change was made; local deletes still update immediately, and cross-device changes reconcile on refresh/resume.
- Preserved RLS-scoped inbox reads and user-scoped update/delete operations, existing confirmation dialogs, search, date grouping, push notification delivery, and Realtime reconnect refresh.

## Supabase verification
Read-only inspection confirmed `public.notifications` is included in `supabase_realtime`. Its replica identity is currently PostgreSQL default (`d`). No schema, policy, publication, trigger, secret, or migration changes were made.

## Verification
- `npm test`: **191 tests passed, 0 failed**; messages page smoke tests passed.
- `npm run check`: SPIKE validation passed (73 JavaScript files, 30 HTML pages, 79 CSS files).
- Added regression tests for category coverage, accessible status/list semantics, all-event subscription reconciliation, and authenticated user scoping.

## Deployment status
Project ZIP only. No GitHub push, Cloudflare deployment, Supabase migration, or production database mutation was performed. Signed-in mobile browser testing is still required to verify actual Realtime events, permission behavior, and device rendering.

## Follow-up routing and request highlight patch
- Friend-request and follow-request notifications now mark the item read and route directly to `friends.html?tab=requests&highlight=<userId>` using the notification actor ID (or a user/profile/member entity ID when appropriate).
- The Friends Requests tab now locates, scrolls to, focuses, and briefly highlights the matching incoming request. Existing friend-request actions remain unchanged.
- Removed raw `entity_id`/UUID display from the notification detail context; human-readable entity type labels remain available.
- Added regression coverage for direct notification routing, request highlighting, and UUID-safe presentation.

## Follow-up verification
- `npm test`: **193 tests passed, 0 failed**; messages page smoke tests passed.
- `npm run check`: SPIKE validation passed (73 JavaScript files, 30 HTML pages, 79 CSS files).
- No Supabase schema or policy changes, GitHub pushes, Cloudflare deployments, or production mutations were performed.
