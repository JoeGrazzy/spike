> **Historical record only:** This document describes an earlier backend environment. Its project identity, remote migration state, deployment claims, and live-catalog observations are not configuration or evidence for a newly provisioned Supabase project. Re-verify every requirement against the fresh project before deployment.

# SPIKE private Admin table RLS hardening — 1 January 2027

## Change implemented

Added migration `20270101195508_spike_private_admin_tables_rls_v1.sql`.

It enables Row Level Security on:

- `private.spike_user_activity`
- `private.spike_report_review_events`

It explicitly revokes all direct table privileges from `PUBLIC`, `anon`, and `authenticated`, intentionally creates no client policies, and verifies both RLS flags and direct SELECT privilege denial. This is the narrowest safe boundary because live catalog inspection confirmed that the tables are owned by `postgres`, direct table grants exist only for `postgres`, and the Admin RPCs which consume the tables are `SECURITY DEFINER` functions owned by `postgres`. RLS is enabled but not forced, so those guarded owner RPCs retain their existing behavior.

## Production status — applied and catalog-verified

Migration `20270101195508` (`spike_private_admin_tables_rls_v1`) was applied to historical backend project (not authoritative for fresh provisioning) `[historical project reference redacted]` on 2027-01-01. Supabase migration history records version `20270101195508` with the expected name. A post-deployment catalog query confirmed for both tables:

- `relrowsecurity = true` and `relforcerowsecurity = false`.
- `anon` and `authenticated` have no `SELECT` or `INSERT` privileges.
- No client policies were added.

Live definitions of the Admin activity and report-review RPCs were also inspected: they are `SECURITY DEFINER`, owned by `postgres`, and invoke the central `private.is_admin()` check. That helper independently verifies the configured owner identity, active admin profile, and `private.mfa_access_allowed()`. An authenticated owner-session UI smoke test was not available in this tooling session and remains a deployment follow-up; the database-level boundary is verified.

The migration file in this package uses the exact production migration version, avoiding local/remote version mismatch.

## Erasure status

This does not implement permanent account erasure. The foreign-key retention, anonymisation, reassignment, storage-cleanup, and retry-safe worker decisions remain release blockers. No production rows or identities were deleted.
