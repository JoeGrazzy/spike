# Fresh Supabase project readiness — migration source audit

Audit date: 2027-01-02  
Scope: local source archive only. No remote Supabase project was queried or modified.

## Decision

**NO-GO for applying the current migration directory to a fresh Supabase project.** Old project credentials/configuration are detached, but this source archive is not a complete, verified bootstrap history.

## Measured findings

- SQL files in the original migration directory: **107**.
- Active SQL migrations after quarantine: **29**.
- Historical no-op/missing-body placeholders quarantined: **58**.
- Retired migration placeholders quarantined: **19**.
- Additional unsafe legacy migration quarantined: **1** (`20261228120000_spike_remove_calling_permanently.sql`).
- Referenced historical migration sources absent from this archive: **6**.

The exact filenames and SHA-256 checksums are in `supabase/FRESH_PROJECT_MIGRATION_INVENTORY.json`. All quarantined SQL is outside `supabase/migrations/`, so normal Supabase CLI migration discovery will not apply it.

## Why provisioning remains blocked

The no-op files preserved migration filenames but not their original schema changes. Replaying them on a new empty database would silently omit the original tables, routines, policies, triggers, indexes, grants, or constraints. The retired files are historical records, not deployable migrations. The known calling-removal migration uses an unsafe broad `%call%` name match and remains quarantined.

The six missing source names are historical clues only. They are not automatically required for the fresh account, and they must not be reconstructed as if they were the original scripts. The remaining active migrations have not been proven as a complete, correctly ordered clean-install baseline either.

## Required safe path

1. Establish a canonical fresh-project schema contract from SPIKE application requirements and reviewed SQL sources.
2. Recover original SQL only from trusted source control/deployment artifacts. If unavailable, create a **new baseline** with new migration versions and label it as a reconstructed baseline—not recovered history.
3. Keep every no-op, retired, and unsafe migration in quarantine. Do not copy them back into `supabase/migrations/`.
4. Rebuild the schema in a disposable local Supabase/Postgres environment, including extensions, schemas, tables, indexes, constraints, triggers, functions, grants, RLS policies, Storage buckets/policies, and Realtime publication requirements.
5. Run catalog assertions and application integration tests against that clean database. Verify all application features before provisioning production.
6. Only then create/link the new remote project and apply the reviewed baseline. Keep credentials out of source control.

## Account-erasure safety

The current `spike-account-erasure` Edge Function is fail-closed. It does not implement the permanent-erasure executor and returns a blocked/not-implemented response. Do not enable destructive execution as part of account migration. Financial retention, shared-content disposition, Storage API cleanup, external-media ownership, worker leases/checkpoints, and final Auth deletion ordering remain separate release gates.

## Scope boundary

This audit does not connect to, read, change, or delete the former Supabase project. It does not configure or provision the new Supabase project. It preserves SPIKE's Supabase SDK, client integration, Edge Functions and reviewed source SQL while preventing historical placeholders from being treated as a verified bootstrap.

## Current source-reference traceability

`supabase/FRESH_DATABASE_SOURCE_MAP.json` is generated from current JavaScript, module, and HTML call sites by `npm run supabase:source-map`. It records exact source file/line references for the 26 Data API tables, 74 RPCs, and four Storage buckets, and fails when its names drift from `SPIKE_DATABASE_CONTRACT_INVENTORY.json`.

This map is a traceability aid only. A call-site reference does not establish a column type, relationship, transaction invariant, RLS policy, grant, or safe function implementation. The baseline remains blocked until each contract is specified, independently reviewed, and clean-installed in a disposable Supabase/Postgres environment.
