> **Historical record only:** This document describes an earlier backend environment. Its project identity, remote migration state, deployment claims, and live-catalog observations are not configuration or evidence for a newly provisioned Supabase project. Re-verify every requirement against the fresh project before deployment.

# SPIKE account erasure security gate — 1 January 2027

## Current decision

**Do not deploy or expose a physical-erasure action yet.** The historical backend project (not authoritative for fresh provisioning) has no account-erasure Edge Function or permanent-erasure RPC. The current owner action starts a deletion review; approval is not physical erasure. The existing review-only wording must remain until the complete workflow passes disposable-account integration tests.

## Fresh live checks

Project: `[historical project reference redacted]` (`[historical project name redacted]`, `[historical region redacted]`). All checks in this pass were read-only.

- The project is active and healthy.
- Deployed Edge Functions are `send-web-push` and `metered-turn-credentials`; neither is an account-erasure worker.
- Live FK inspection continues to show 35 references to `public.profiles` and 44 references to `auth.users` (see `SPIKE_ACCOUNT_DELETION_DEPENDENCY_INVENTORY_2027-01-01.md` for the complete inventory and delete rules).
- In addition to the erasure blockers, the live catalog confirms that `private.spike_user_activity` and `private.spike_report_review_events` have RLS disabled. A direct policy-catalog query returned no policies for either table.
- Supabase security checks also report leaked-password protection disabled and multiple authenticated-executable `SECURITY DEFINER` functions. Existing owner/admin RPCs must continue to be checked for their internal owner + active-account + MFA guards; a linter warning about `authenticated` EXECUTE is not by itself proof that a guarded RPC is exploitable.

## RLS issue — do not apply blindly

Supabase's table inspection flags the two private application tables as critical RLS findings. The minimal DDL to enable RLS is:

```sql
ALTER TABLE private.spike_user_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.spike_report_review_events ENABLE ROW LEVEL SECURITY;
```

**Do not run these statements alone.** RLS enabled without suitable policies will deny access to callers that currently rely on direct table access. First identify all legitimate consumers and choose narrow policies (or revoke client roles and expose only guarded RPCs). Then add the policies and test the Admin activity timeline and report-review history as owner, ordinary authenticated user, and anonymous user. No RLS changes were made in this pass.

## Erasure implementation blockers

Physical deletion is not a safe single `auth.admin.deleteUser()` call. The live database contains restrictive profile references for coin purchase lots, conversation ownership, referrals, reports, room ownership, purchase event actors, purchase orders, verified subscriptions, and wallet ledger entries. Auth-level `NO ACTION` / `RESTRICT` references also include financial, gift, identity-verification, withdrawal, moderation, and audit records.

The deletion worker must fail closed until each dependency has an explicit rule:

1. **Delete** disposable user-owned state only where loss is intended and no other user's resource depends on it.
2. **Reassign** shared resources such as owned rooms/conversations only with an explicit, validated successor and deterministic ownership transfer.
3. **Anonymise / retain** legally or financially required ledger, gift, purchase, withdrawal, report, and moderation evidence without retaining a live Auth FK to the erased identity.
4. **Retain** a privacy-safe completion receipt with no FK to the erased target or initiating actor. Existing deletion request and audit rows themselves reference `auth.users`, so they cannot simply survive an Auth deletion unchanged.
5. **Remove storage** objects across the five buckets only after confirming exact ownership, object references, and retention obligations. `identity-documents` requires special handling; Cloudinary remains out of scope as instructed.
6. **Revoke access** before cleanup; account for outstanding JWT validity, not only refresh-token deletion.
7. **Make retries safe** with an immutable request identifier, explicit phase/state transitions, per-phase idempotency, and a reconciliation path after partial failure.

## Required release gates

- Written retention/anonymisation/reassignment decisions for every FK blocker.
- A server-only worker with service credentials stored only as Edge Function secrets; never expose service credentials to browser code.
- Independent JWT validation and checks for configured owner identity, active account, AAL2/MFA, approved request, and target-not-owner.
- Transactional database preparation, deterministic storage cleanup, and Auth deletion only after blockers are resolved.
- Disposable-account integration tests for denial, pending approval, self/owner protection, repeat invocation, concurrent invocation, partial failure/retry, all restrictive FKs, storage cleanup, and final Auth removal.
- Post-deletion verification that no forbidden user-identifying rows or objects remain, while required anonymised financial/audit evidence remains intact.

## Production changes

None. No user rows, Auth identities, storage objects, RLS policies, functions, or migrations were changed or deployed.


## Follow-up deployment addendum — 2027-01-01

The private Admin table RLS issue identified above has since been resolved in production. Migration `20270101195508_spike_private_admin_tables_rls_v1` was applied successfully and appears in the remote migration history. Post-deployment catalog verification confirms RLS enabled on both `private.spike_user_activity` and `private.spike_report_review_events`, with direct `anon`/`authenticated` SELECT and INSERT privileges denied. No client policies were created. The owner/MFA-guarded `SECURITY DEFINER` consumers and `private.is_admin()` were inspected in the live catalog. An authenticated owner-session UI smoke test is still outstanding.

The remaining Supabase security advisor warning about leaked-password protection being disabled is a project Auth configuration task; this source migration does not change Auth settings. The generic SECURITY DEFINER linter warnings must be triaged function-by-function rather than blanket-revoking EXECUTE from legitimate guarded RPCs.
