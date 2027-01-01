# Unapplied / unreconciled migration sources — account erasure

This folder is deliberately outside `supabase/migrations/` so ordinary Supabase CLI migration discovery cannot treat review notes as deployable SQL.

## Live-only workflow migrations absent from the supplied ZIP

The connected production migration ledger reports these five applied versions, but the ZIP snapshot does not contain their original SQL sources:

- `20270101202958_spike_account_erasure_workflow_foundation_v1`
- `20270101203020_spike_account_erasure_enqueue_rpc_v1`
- `20270101203236_spike_account_erasure_preflight_v1`
- `20270101203257_spike_account_erasure_preflight_status_guard_v2`
- `20270101203618_spike_self_service_account_erasure_request_v1`

The live ledger also includes `20270101182130_spike_storage_private_helper_execute_least_privilege_v1`, which is documented as a remote-only source gap in the preceding migration reconciliation report. Do not fabricate or apply replacements for any of these versions.

## Required recovery procedure

1. Recover the exact original SQL from the repository history/authoritative source archive, or produce a reviewed `supabase db diff` against an isolated clone after inspecting every object.
2. Compare each migration's table definitions, constraints, indexes, grants, RLS policies, triggers and function bodies with the live catalog.
3. Record exact checksums and map each source to the corresponding live version.
4. Keep unresolved source versions quarantined; never use migration repair to conceal missing source.
5. Only create new migration files after the schema contract has been reviewed and the change has passed an isolated disposable-database test.

No deployable migration is added by this change. The live schema already has workflow tables and routines, but their source history is incomplete in the supplied archive. Creating speculative DDL would risk duplicate or divergent production objects.
