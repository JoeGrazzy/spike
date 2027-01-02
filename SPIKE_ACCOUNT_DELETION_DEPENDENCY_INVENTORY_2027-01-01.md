> **Historical record only:** This document describes an earlier backend environment. Its project identity, remote migration state, deployment claims, and live-catalog observations are not configuration or evidence for a newly provisioned Supabase project. Re-verify every requirement against the fresh project before deployment.

# SPIKE account deletion dependency inventory — 2027-01-01

## Scope and method

Read-only catalog inspection of the historical backend environment (not authoritative for fresh provisioning) `[historical project reference redacted]` on 2027-01-01. No rows, policies, functions, migrations, users, or Storage objects were changed. The inventory enumerates live foreign keys referencing `public.profiles` and `auth.users`, plus Storage buckets and `storage.objects` policies. It is a dependency inventory, not approval to delete data.

## Findings: references to `public.profiles`

The live catalog contains **35 foreign keys** referencing `public.profiles`:

- **22 CASCADE** — social graph, content, conversation membership/messages, room membership/media, notification ownership, wallet account, and similar dependent rows. Cascade effects must still be reviewed against retention and user expectations; they are not automatically safe to execute.
- **10 RESTRICT** — these block profile deletion until each relationship is retained, reassigned, or anonymized under an approved rule:
  - `private.spike_coin_purchase_lots.user_id`
  - `public.conversations.created_by`
  - `public.referrals.referrer_id`
  - `public.reports.reporter_id`
  - `public.rooms.owner_id`
  - `public.spike_purchase_events.actor_id`
  - `public.spike_purchase_orders.reviewed_by`
  - `public.spike_purchase_orders.user_id`
  - `public.spike_verified_subscriptions.user_id`
  - `public.wallet_ledger.user_id`
- **3 SET NULL** — `public.notifications.actor_id`, `public.reports.reviewed_by`, and `public.rooms.active_host_id`.

## Findings: references to `auth.users`

The live catalog contains **44 foreign keys** referencing `auth.users`:

- **21 CASCADE** — includes Supabase identity/session/MFA records and application profile/activity/device/preferences/push/moderation records.
- **19 NO ACTION** — these are blockers unless the referencing rows are safely retained with actor/subject identity anonymized or the FK is deliberately redesigned:
  - `private.spike_creator_earnings.creator_id`
  - `private.spike_financial_request_events.actor_id`
  - `private.spike_gift_events.recipient_id`
  - `private.spike_gift_events.sender_id`
  - `private.spike_identity_verification_requests.reviewed_by`
  - `private.spike_monetization_settings.updated_by`
  - `private.spike_withdrawal_requests.reviewed_by`
  - `public.profiles.suspension_issued_by`
  - `public.spike_account_deletion_requests.actor_id`
  - `public.spike_account_deletion_requests.reviewed_by`
  - `public.spike_account_deletion_requests.target_user_id`
  - `public.spike_account_suspension_events.actor_id`
  - `public.spike_account_suspension_events.target_user_id`
  - `public.spike_admin_action_events.actor_id`
  - `public.spike_admin_action_events.target_user_id`
  - `public.spike_admin_verification_events.actor_id`
  - `public.spike_admin_verification_events.target_user_id`
  - `public.spike_user_moderation_controls.updated_by`
  - `public.spike_user_moderation_events.actor_id`
- **3 RESTRICT** — `private.spike_identity_verification_requests.user_id`, `private.spike_report_review_events.actor_id`, and `private.spike_withdrawal_requests.user_id`.
- **1 SET NULL** — `auth.scim_users.user_id`.

Important: the account deletion request and admin audit tables themselves have NO ACTION references to `auth.users`. A future erasure workflow cannot simply delete the Auth identity and then write a completion audit row referencing the deleted actor or target. It needs a privacy-safe completion record that does not recreate that FK dependency, while preserving legally required audit evidence.

## Storage inventory

Five live buckets were found:

| Bucket | Public | Max object size |
|---|---:|---:|
| `avatars` | Yes | 10 MiB |
| `chat-attachments` | No | 50 MiB |
| `identity-documents` | No | 10 MiB |
| `post-media` | No | 100 MiB |
| `room-media` | No | 50 MiB |

The `storage.objects` catalog has owner-path policies for upload/update/delete in these buckets, plus member-read helpers for chat, post, and room media. `identity-documents` has owner upload and owner-or-admin read policies; no matching user delete policy was present in the inspected policy set. These policies do not by themselves provide a privileged, complete account-erasure worker. The actual object inventory, naming conventions, references from rows, and external Cloudinary assets still require a separate verified plan. Cloudinary remains explicitly out of scope per project instruction.

## Required design decisions before implementation

1. Define retention/anonymization/reassignment for every `NO ACTION` and `RESTRICT` reference, especially financial ledgers, creator earnings, gifts, purchases, withdrawals, identity verification, reports, and admin/moderation audit trails.
2. Resolve room ownership and conversation ownership without deleting other users' shared resources or history unexpectedly.
3. Decide how deletion request and audit records survive without retaining a direct FK to the deleted identity.
4. Inventory object keys and row references for all five buckets; design server-side deletion with service credentials held only in Edge Function secrets.
5. Verify all work on a disposable test account, including partial failure/retry, idempotency, session revocation, and owner/MFA authorization.

## Release decision

**Permanent account erasure remains NOT IMPLEMENTED and NOT DEPLOYED.** This inventory exposes more Auth-level retention blockers than the earlier profile-FK-only audit. No destructive SQL, FK changes, cascade changes, storage deletion, or production account deletion was attempted. Keep the current admin wording as a deletion-review workflow, not a permanent-delete success action.
