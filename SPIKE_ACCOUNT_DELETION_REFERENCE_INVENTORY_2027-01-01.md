# SPIKE Account Deletion — Broader Reference Inventory

Date: 2027-01-01  
Scope: static review of the 107 checked-in Supabase migration files and application source in this ZIP. This is a source-code inventory, not a claim about live database contents.

## Result

The existing read-only deletion preflight was incomplete for Storage. It counted `storage.objects.owner_id` only, while application upload paths also encode the user UUID as the first path segment. A missing or inconsistent Storage owner field could therefore hide a user-owned object from the preflight.

### Implemented in this checkpoint

`supabase/migrations-unapplied-review/20270101180000_spike_admin_account_deletion_preflight_v1.sql` now inventories the union of:

- `storage.objects.owner_id = target_user_id`
- `storage.objects.name LIKE target_user_id || '/%'`

It reports owner-metadata matches, UUID-path-prefix matches, their deduplicated union, and per-bucket counts. Any matched objects remain a blocker for manual/reviewed handling. The routine still only counts rows; it does not list object names, read file content, delete files, or mutate records.

## Confirmed references requiring explicit policy

| Area | Evidence in source | Deletion implication |
|---|---|---|
| Auth foreign keys | `spike_android_device_lock.user_id`, `spike_muted_users.user_id/muted_user_id`, `spike_push_subscriptions.user_id`, `spike_notification_preferences.user_id` reference `auth.users` with cascade | Cascades may remove operational data, but must be understood and tested before any Auth deletion. |
| Financial review audit | `private.spike_financial_request_events.actor_id` references `auth.users(id)` without cascade | A reviewed financial event may block Auth deletion; retention and actor anonymization rules are needed. |
| Moderation review audit | `private.spike_report_review_events.actor_id` references `auth.users(id) ON DELETE RESTRICT` | Moderation audit retention can intentionally block deletion; do not cascade away the evidence. |
| Identity documents | `identity-documents` objects use `<user UUID>/<random filename>` paths; request rows retain `document_storage_path` | Both database references and private documents need a retention decision and verified disposal workflow. |
| Private chat media | `chat-attachments` objects use `<user UUID>/<conversation UUID>/...` paths | Storage owner metadata alone is insufficient; the new path-prefix inventory covers this pattern. Conversation retention and shared-message semantics remain unresolved. |
| Post media | App code uses private `post-media` Storage objects and `post_media.object_path`; some public profile media uses Cloudinary | Must distinguish Supabase objects from Cloudinary assets. Cloudinary is external to the database preflight and cannot be claimed erased by this RPC. |
| Avatars/profile/cover media | Avatar/profile/cover upload code uses Cloudinary in several flows; avatar reads also reference the Supabase `avatars` bucket | Existing media may have mixed historical origins. Inventory and account-owner mapping must be verified with the provider before claiming erasure. |
| Sessions/tokens | Client bootstrap persists Auth sessions and manages local sign-out; source review found no secure server-side session-revocation worker in this deletion path | A future erasure worker must define revocation/session invalidation explicitly. Deleting an Auth row alone is not sufficient proof that every issued token is immediately unusable. |

## Important boundaries

- The preflight now detects Storage objects by owner metadata or a UUID path prefix, but this is not a complete inventory of every possible legacy path convention.
- Static source review cannot discover arbitrary IDs embedded in JSON, text, external analytics, backups, logs, caches, exports, or third-party providers.
- `spike_financial_request_events` and `spike_report_review_events` are audit evidence. Do not delete or rewrite them until a documented retention/legal policy determines the permitted treatment.
- Identity documents are sensitive. No content was opened or copied during this audit.
- The Cloudinary provider integration is external; no provider API call or deletion was attempted. The browser uploader currently places assets under `spike/{folder}/{userId}` and receives `public_id` in its response, but profile/cover persistence stores the secure URL rather than a durable Cloudinary `public_id`/asset identifier. This gives a useful provider-side folder convention for inventory, but URL-only rows make exact per-asset reconciliation and safe deletion harder. The Cloudinary Admin API must be used server-side; never add its API secret to browser code.
- No live migration was applied, no production query was executed, and no user, row, session, or object was deleted.

## Follow-up — Cloudinary upload ownership contract

A second-pass source review found that the shared browser uploader accepted a missing or malformed `userId`. In that case it could construct an asset folder without a dependable account owner segment. The uploader now requires a syntactically valid UUID and always constructs `spike/{folder}/{user UUID}`; it no longer falls back to an unowned shared folder.

The normalized upload result also preserves Cloudinary `asset_id`, `public_id`, `resource_type`, `version`, `created_at`, and `folder` alongside the existing URL and media metadata. This is groundwork for future server-side reconciliation; current profile and cover persistence still stores URLs, so the new identifiers are not yet durably recorded in database rows. No provider deletion or cleanup is performed by the browser.

Regression coverage now checks the UUID requirement, stable user-folder convention, returned provider identity fields, and absence of provider deletion credentials. The change does not authenticate a user by itself: callers must continue to obtain the user ID from the verified Supabase session, and Cloudinary upload presets must remain appropriately constrained.

## Next safe engineering steps

1. Add a server-side Cloudinary asset inventory contract keyed by the existing `spike/{folder}/{userId}` folder convention, and persist returned `public_id`/resource type on future uploads so every asset can be reconciled exactly. Do not rely on URL substring guessing or expose the provider API secret in browser code.
2. Define retention and pseudonymization rules for financial and moderation audit actors before designing deletion execution.
3. Build a server-side, idempotent erasure job only after every database, Storage, and external-provider dependency has an explicit disposition.
4. Test the full plan against disposable staging users with retained-audit and shared-content cases.
5. Keep the current browser flow as request/review only; never move privileged Auth deletion into client JavaScript.


## Migration safety disposition — 1 January 2027

The account-deletion preflight SQL remains intentionally unapplied and is now stored under `supabase/migrations-unapplied-review/`, outside the Supabase CLI migration discovery directory. It must not be deployed until the Owner/MFA authorization, exact production schema dependencies, and a controlled integration test are reviewed. The migration safety preflight explicitly checks that this source stays quarantined.
