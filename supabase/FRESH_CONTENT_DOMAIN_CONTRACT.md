# SPIKE fresh database — content domain contract

Status: source contract reviewed; SQL deployment not approved.

## Scope
Posts, comments, likes, saved posts, media attachments and optional post locations. This contract records frontend-observed fields and operations; it is not permission to infer missing PostgreSQL types or deploy guessed DDL.

## Core behavior
- Publishing inserts a post with a client-generated UUID, authenticated author id, body, visibility, comments-enabled flag and published status.
- Media metadata records owner, object path, media type, MIME type, byte size and deterministic position. Objects are uploaded to the `post-media` bucket and must remain private.
- Location is stored only when the user explicitly opts in. Coordinates are range-validated before submission.
- Feed and profile views load published posts, media, likes, published-comment counts and saved state.
- Likes and saved-post rows are owned by the authenticated user; toggles currently use direct table insert/delete callsites.
- Post deletion uses `delete_own_post`; the database workflow must also clean dependent rows and storage objects safely.

## Required security and integrity
- Enforce post visibility in database reads, not only in client filtering.
- Enforce author ownership for post/comment mutations and self-ownership for likes/saves/media/location inserts.
- Add uniqueness for `(post_id,user_id)` in likes and saves.
- Ensure comments require an accessible post with comments enabled, and hide unpublished comments from public counts/views.
- Validate storage object ownership, path namespace, MIME type and size. Never expose private object paths as public URLs.
- Apply explicit foreign keys and deletion behavior to all post-dependent records.
- Ensure multi-step publish/rollback cannot leave orphaned media objects or database rows.

## Source uncertainty
Exact SQL types, nullability, defaults, complete comment write paths, final visibility rules, storage policies, indexes and full RLS/grants are not established by frontend callsites. These remain validation requirements, not invented implementation details.

## Gate
`BLOCKED_UNTIL_TYPED_SCHEMA_RLS_STORAGE_AND_CLEAN_INSTALL_VERIFIED`.
