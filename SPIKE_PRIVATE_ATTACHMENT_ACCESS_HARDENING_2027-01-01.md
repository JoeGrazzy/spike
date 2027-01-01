# SPIKE Private Attachment Access Hardening — 2027-01-01

## Change delivered

`js/spike-media-routing.js` now constrains `createPrivateUrl` to the `chat-attachments` bucket, validates the expected three-segment `<owner UUID>/<conversation UUID>/<filename>` path, requires a live Supabase identity, limits signed URL lifetime to 60–600 seconds, and rejects empty signed URL responses.

The helper deliberately does not require the caller to own the first path segment: a conversation participant may legitimately view an attachment uploaded by another participant. Supabase Storage RLS must make the final authorization decision for the requested object. The browser-side identity/path checks are input hardening, not an authorization boundary.

## Verification

- Focused account-deletion/media regression suite: 11 tests passed.
- All script test files: 88 files and 352 tests passed (parallel execution).
- `node scripts/validate-project.js`: passed; 79 JavaScript files, 30 HTML pages, 86 CSS files checked.
- `node tests/messages-pages-smoke.mjs`: passed.

## Important unresolved deployment verification

The checked-in migration set does not contain a bucket-specific `chat-attachments` Storage policy definition. This does not prove that the live project lacks such policies; they may have been configured outside the checked-in migrations. Before treating private attachment access as fully verified, inspect the live Storage policies and confirm that SELECT/INSERT are limited to authenticated conversation members, with appropriate object-path ownership and membership checks. Do not add a permissive policy or assume that the user-ID folder prefix alone is sufficient.

No database migration was created or applied. No live database changes, data deletion, or Storage object deletion were performed.
