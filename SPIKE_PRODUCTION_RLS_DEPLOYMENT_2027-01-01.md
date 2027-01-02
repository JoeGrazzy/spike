> **Historical record only:** This document describes an earlier backend environment. Its project identity, remote migration state, deployment claims, and live-catalog observations are not configuration or evidence for a newly provisioned Supabase project. Re-verify every requirement against the fresh project before deployment.

# SPIKE production private Admin RLS deployment — 1 January 2027

## Deployment result

Applied Supabase migration `20270101195508_spike_private_admin_tables_rls_v1` to project `[historical project reference redacted]` using the Supabase migration deployment operation. The operation returned success. A subsequent `list_migrations` check returned:

- Version: `20270101195508`
- Name: `spike_private_admin_tables_rls_v1`

## Post-deployment catalog verification

A live SQL catalog query returned the following for both private Admin tables:

| Table | RLS enabled | FORCE RLS | anon SELECT / INSERT | authenticated SELECT / INSERT |
|---|---:|---:|---:|---:|
| `private.spike_report_review_events` | true | false | false / false | false / false |
| `private.spike_user_activity` | true | false | false / false | false / false |

The migration adds no client policies. The tables remain owned by `postgres`. Live definitions of the four consuming Admin RPCs (`spike_admin_get_platform_overview`, `spike_admin_get_report_review_events`, `spike_admin_review_report`, and `spike_admin_get_user_activity`) were inspected; they are `SECURITY DEFINER` functions owned by `postgres`. The three deletion-review RPCs were also inspected and call `private.is_admin()`. The live helper verifies configured owner email, active admin profile, and `private.mfa_access_allowed()`.

## Verification limits

- Catalog and migration-history verification succeeded.
- An authenticated owner-session UI smoke test could not be performed in this tool session.
- No user data, Auth identity, storage object, or audit record was deleted.
- The account-erasure worker is still not implemented. Retention, anonymisation, reassignment, and storage-cleanup decisions remain mandatory blockers.

## Remaining project-level security items

- Enable and verify leaked-password protection in Supabase Auth settings (not a SQL migration).
- Triage the remaining SECURITY DEFINER linter warnings individually; do not blanket-revoke legitimate guarded RPCs.
- Complete account-erasure retention policy and disposable-account integration tests.
