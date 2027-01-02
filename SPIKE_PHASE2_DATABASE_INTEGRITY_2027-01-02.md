# SPIKE Phase Two — shared database integrity review

Status: **contract review completed; implementation remains open**.

- Frontend tables reviewed: **26**
- Evidence-backed frontend column references: **169**
- FK clauses found in active incremental migrations: **11**
- FK clauses found in quarantined historical SQL: **0**
- Deployment gate: **NO-GO**

## Scope

This pass records primary-key, foreign-key, uniqueness, CHECK, index, timestamp and account-erasure dependency requirements. It deliberately does not infer SQL types or cardinalities from frontend query syntax.

## Important interpretation

Active migration FK clauses are incremental evidence, not a complete baseline. Quarantined historical FK clauses are explicitly non-authoritative research material and are not promoted into active migrations. The full evidence is in `supabase/FRESH_DATABASE_INTEGRITY_CONTRACT_V1.json`.

## Remaining implementation gates

1. Resolve exact SQL types, nullability, defaults and primary keys for every table.
2. Review every FK target and ON DELETE action, especially profile/account erasure paths.
3. Add required uniqueness and CHECK constraints from verified business invariants.
4. Add workload-justified indexes for FK and common access paths.
5. Standardize server-managed `created_at` / `updated_at` semantics and test trigger behavior.
6. Validate the complete schema on a disposable clean PostgreSQL/Supabase instance before any remote deployment.

No remote database, Auth, Storage, Realtime, secrets or production configuration was changed in this pass.
