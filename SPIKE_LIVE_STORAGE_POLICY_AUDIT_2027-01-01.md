# SPIKE Live Storage Policy Audit — 2027-01-01

## Scope and method

Read-only inspection of the connected Supabase project `Spikemediachat` (project ref `veagqanfilmbchlvlpcc`). Queried `pg_policies`, `storage.buckets`, selected private helper-function definitions, the migration ledger, and aggregate Storage object metadata. No policy, bucket, object, user, or migration was changed.

## Result

The earlier repository-only conclusion was incomplete: the live project **does have bucket-specific Storage policies**. The current live policy state is materially more complete than the checked-in migration files suggest.

### Live buckets

| Bucket | Public | Max size | Live MIME restriction |
|---|---:|---:|---|
| `avatars` | Yes | 10 MiB | JPEG, PNG, WebP, AVIF |
| `chat-attachments` | No | 50 MiB | Image, video, audio, PDF, archive, text, JSON, and Office document types |
| `identity-documents` | No | 10 MiB | JPEG, PNG, PDF |
| `post-media` | No | 100 MiB | Image, video, audio |
| `room-media` | No | 50 MiB | Image, audio |

### Live policy coverage

- `chat-attachments`: authenticated upload, read, update, and delete policies exist. Upload/update/delete are scoped to the user's first path folder. Reads permit the owner's folder or the conversation-membership helper.
- `post-media`: authenticated upload, read, update, and delete policies exist. Reads permit the owner's folder or the post-visibility helper.
- `identity-documents`: authenticated upload is scoped to the user's first path folder. Reads are scoped to the user's folder or the admin helper. No client delete/update policy was present in the inspected policy set.
- `room-media`: authenticated upload, read, update, and delete policies exist. Reads permit the owner's folder or the room-membership helper.
- `avatars`: public bucket, with public read policy and authenticated owner-scoped upload/update/delete policies.
- A global MFA enforcement policy also applies to authenticated Storage operations.

The helper functions used by the shared-media policies are in the non-exposed `private` schema and are `SECURITY DEFINER`; their definitions use fixed search paths. Their authorization logic delegates to conversation, post, room, admin, and MFA checks. This is a sensitive boundary and should remain covered by dedicated tests and privilege review.

## Aggregate object inventory

The read-only aggregate query returned four objects in `chat-attachments`; all four had a non-null `owner_id`, a UUID-shaped first path folder, and a first-folder value matching `owner_id`.

No rows were returned for `post-media`, `identity-documents`, `room-media`, or `avatars` in the same query. This is an inventory snapshot only, not a guarantee that objects cannot be added later. No object names, paths, or user identifiers were retrieved for this report.

## Important repository / production drift

The live database migration ledger and checked-in migration directory are not identical. For example, the live ledger includes versions/names not represented by the same local files, and the local tree contains a local-only account-deletion preflight migration that was not present in the live ledger at audit time. The live Storage policy definitions also cannot be reconstructed from the checked-in migration set reviewed in this audit.

**Recommendation:** do not create or apply a new broad Storage policy migration to "fix" this. First reconcile the complete migration history and identify the original source of each live policy and helper function. Then bring the live policy definitions under version control with a reviewed, idempotent migration or a documented baseline, preserving current access semantics.

## Follow-up risks and recommendations

1. Keep `chat-attachments`, `post-media`, `identity-documents`, and `room-media` private. Do not make them public as a shortcut for signed-URL failures.
2. Keep identity-document reads restricted to the user and the existing Owner/MFA-protected admin helper. Never add a general authenticated read policy.
3. Preserve membership-aware read checks for shared conversation/post/room media; a simple `auth.uid() = first_folder` read rule would break legitimate shared access.
4. Confirm whether `owner_id` is consistently populated on future Storage uploads; the current four chat objects passed this check.
5. Review exact execute privileges on all `private.*` helper functions and test them as authenticated users, not only as the SQL owner.
6. Reconcile local and live migration ledgers before any schema/policy change. No production migration was applied as part of this audit.

## Verification limits

This was a read-only catalog and aggregate-data inspection. It did not perform end-user upload/download/delete attempts with real JWTs, inspect every object, test signed URLs end-to-end, or verify Cloudinary assets. Those require controlled account-level integration tests and a separate Cloudinary asset registry plan.

## Follow-up — private helper execution least privilege

A second live catalog check found that the three membership-aware Storage helper functions (`private.can_view_conversation_path`, `private.can_view_post_media_path`, and `private.can_view_room_path`) inherited function execution from `PUBLIC`. Their policies are for authenticated Storage access, so anonymous execution was unnecessary.

Applied migration `20270101182130_spike_storage_private_helper_execute_least_privilege_v1` revokes `PUBLIC` execution and explicitly preserves `authenticated` execution. Live verification after application confirmed, for all three functions, `anon_execute=false` and `authenticated_execute=true`. Function bodies, fixed search paths, Storage policies, and bucket privacy were unchanged.

This is a least-privilege correction, not an end-to-end anonymous/authenticated file access test. The project still needs controlled JWT-based integration tests for actual uploads, downloads, signed URLs, and membership edge cases.
