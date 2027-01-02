# Migration source gaps — review required before fresh-project provisioning

This directory is intentionally outside `supabase/migrations/`, so Supabase CLI migration discovery cannot treat review notes as deployable SQL.

## Source files absent from this archive

The following migration source files are referenced by the retained engineering records but are not present in this archive:

- `20270101202958_spike_account_erasure_workflow_foundation_v1`
- `20270101203020_spike_account_erasure_enqueue_rpc_v1`
- `20270101203236_spike_account_erasure_preflight_v1`
- `20270101203257_spike_account_erasure_preflight_status_guard_v2`
- `20270101203618_spike_self_service_account_erasure_request_v1`
- `20270101182130_spike_storage_private_helper_execute_least_privilege_v1`

These names are source-history clues only. They do not assert that any migration is installed on, applied to, or should be repaired against a remote project.

## Required recovery procedure

1. Recover the exact original SQL from authoritative source control or a trusted source archive. If it cannot be recovered, reconstruct it only from a reviewed schema contract and a disposable local database.
2. Compare table definitions, constraints, indexes, grants, RLS policies, triggers, and function bodies against the intended SPIKE backend design.
3. Record checksums and review each migration's dependencies and ordering.
4. Keep unresolved sources quarantined. Do not fabricate historical SQL, reuse a remote migration ledger, or use migration repair to conceal missing source.
5. Build and test a clean bootstrap sequence in an isolated local Supabase environment before any fresh project is provisioned.

No deployable migration is added by this note. A source archive alone cannot prove that the complete database schema is reproducible. Production provisioning remains blocked until every required object has an authoritative, tested migration source.
