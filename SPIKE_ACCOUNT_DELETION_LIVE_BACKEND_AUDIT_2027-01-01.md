> **Historical record only:** This document describes an earlier backend environment. Its project identity, remote migration state, deployment claims, and live-catalog observations are not configuration or evidence for a newly provisioned Supabase project. Re-verify every requirement against the fresh project before deployment.

# SPIKE account deletion live backend audit — 2027-01-01

## Scope
Inspected the latest source archive and the historical backend environment (not authoritative for fresh provisioning) `[historical project reference redacted]` in read-only mode. No production rows, policies, functions, migrations, users, or storage objects were modified.

## Confirmed implementation gap
- The Admin Control Center currently exposes **Start permanent deletion review** only.
- `spike_admin_request_account_deletion(uuid,text)` changes `profiles.account_status` to `deletion_pending`, writes a request and audit event, and explicitly returns `permanent_erasure=false`.
- `spike_admin_review_account_deletion(uuid,text,text)` can approve a request as `approved_for_erasure` or cancel it. Approval explicitly returns `permanent_erasure=false`; it does not erase anything.
- The historical backend environment (not authoritative for fresh provisioning) has no permanent-deletion RPC and no deployed account-deletion Edge Function. Its deployed Edge Functions are `metered-turn-credentials` and `send-web-push`.
- Therefore, a frontend-only permanent-delete button would be misleading and unsafe. It must not be presented as successful until a protected server-side erasure workflow exists and is verified.

## Live authorization review
- `private.is_admin()` checks the authenticated user ID against `auth.users`, the configured owner email, `profiles.role='admin'`, `profiles.account_status='active'`, and `private.mfa_access_allowed()`.
- The live inventory returned 29 `spike_admin_*` public functions. Every function body checked either calls `private.is_admin()` directly or delegates to `private.spike_admin_get_audit_centre_impl`, which calls it. The audit wrapper itself is intentionally SQL/invoker and the private implementation is security-definer with the owner/MFA guard.
- The current model is explicitly owner-only. Do not broaden authorization to generic admin profiles without a separate, deliberate policy change.

## Referential-integrity blockers to physical deletion
Live FK inspection found restrictive references that prevent a simple `auth.admin.deleteUser()` from reliably completing the account lifecycle:
- `private.spike_coin_purchase_lots.user_id` → `profiles.id` (`RESTRICT`)
- `conversations.created_by` → `profiles.id` (`RESTRICT`)
- `referrals.referrer_id` → `profiles.id` (`RESTRICT`)
- `reports.reporter_id` → `profiles.id` (`RESTRICT`)
- `rooms.owner_id` → `profiles.id` (`RESTRICT`)
- `spike_purchase_events.actor_id` → `profiles.id` (`RESTRICT`)
- `spike_purchase_orders.reviewed_by` and `user_id` → `profiles.id` (`RESTRICT`)
- `spike_verified_subscriptions.user_id` → `profiles.id` (`RESTRICT`)
- `wallet_ledger.user_id` → `profiles.id` (`RESTRICT`)

Some financial and audit records need retention or actor anonymization, not blind cascade deletion. Storage objects and all account-owned resources also need a complete bucket/table inventory before erasure can be safe.

## Required implementation sequence
1. Inventory every FK, trigger, account-owned table, storage bucket/object policy, wallet/coin lot, purchase/refund record, report, room ownership, and audit-retention obligation.
2. Define explicit per-table retention, anonymization, reassignment, or deletion rules. Do not cascade-delete financial ledgers or audit evidence.
3. Implement a server-only erasure function using service credentials unavailable to the browser. It must independently validate the caller's JWT, active owner profile, AAL2/MFA, approved request, target-not-owner invariant, and one-time/idempotent request state.
4. Remove/reassign storage and dependent resources according to the approved inventory; fail closed on any unknown dependency or partial cleanup.
5. Delete the Auth identity only after database cleanup can safely commit, then record a privacy-safe completion result without recreating an FK to the deleted profile.
6. Add integration tests for authorization denial, pending/not-approved requests, owner protection, repeated requests, partial failure, restrictive-FK handling, storage cleanup, and successful deletion. Verify on a disposable test account before production use.

## Verification
- Baseline source archive: `npm test` — 335 tests passed, Messages smoke tests passed.
- `npm run check` — passed (78 JavaScript files, 30 HTML pages, 84 CSS files).
- Live Supabase checks above were read-only. No live deletion was attempted.

## Explicitly not claimed
Permanent account deletion is **not implemented or deployed**. The existing review workflow is not equivalent to erasure. Cloudinary and the six missing historical migrations remain excluded per project instruction.
