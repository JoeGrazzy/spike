# Phase 2 — database contract and fresh baseline

Status: **blocked — contract inventory exists, but no deployable fresh-install baseline has been approved**.

## Verified frontend contract

Static source inspection currently identifies:

- 26 distinct Postgres table references.
- 74 distinct RPC references.
- 4 Storage bucket references: `avatars`, `chat-attachments`, `identity-documents`, and `post-media`.
- The complete per-object reference counts are recorded in `supabase/SPIKE_DATABASE_CONTRACT_INVENTORY.json`.

These are frontend references, not proof that the corresponding database objects exist or that their access policies are correct.

## Additional source-contract work completed

- Added `scripts/build-fresh-db-column-contract.js` and generated `supabase/FRESH_DATABASE_COLUMN_CONTRACT.json`.
- The report traces 169 distinct frontend-selected or filtered columns across all 26 referenced tables back to source files and line numbers.
- Added regression tests for full table coverage and evidence traceability.
- This report is deliberately **not** treated as a schema: it does not establish SQL types, nullability, defaults, constraints, foreign keys, indexes, triggers, grants, RLS policy semantics, or complete RPC signatures.

## RPC caller evidence expansion — 2027-01-02

- Added `scripts/build-rpc-callsite-contract.js` and generated `supabase/FRESH_RPC_CALLSITE_EVIDENCE.json`.
- Captured 86 source callsites across all 74 inventoried RPC names, including raw argument expressions and exact file/line evidence.
- Added three regression tests for complete inventory coverage, traceable callsites, and explicit evidence-only semantics.
- This does **not** infer SQL parameter types, defaults, return types, privileges, authorization, or behavior; the 52 missing SQL definitions remain unresolved.
- Rebuild with `npm run supabase:rpc-callsite-contract`.

## Migration source audit

- 29 active SQL files are present in `supabase/migrations/`.
- 77 historical no-op/retired placeholders remain quarantined outside CLI migration discovery.
- 6 historical SQL source files are absent from this archive.
- 1 unsafe historical migration remains quarantined.
- The active SQL files have not been proven to form a complete, correctly ordered fresh-install schema.

The six absent historical sources are not to be recreated as fake historical migrations. If original sources cannot be obtained from trusted source control, build new, clearly versioned baseline migrations from the current product contract and label them as reconstructed.

## Live fresh-project inspection

Project `becydkeobeascweqagde` is active and healthy. The checked project has zero application tables, routines, triggers, policies, Storage buckets, custom Realtime publications, and zero applied migrations. No application schema or function has been deployed by this work.

## Latest local verification

- `npm test`: 377 tests passed; Messages page smoke test passed.
- `npm run check`: passed.
- `npm run supabase:readiness`: correctly exits NO-GO because 77 placeholders remain quarantined and 6 historical sources are missing.
- Active migration directory currently contains only 6 `CREATE TABLE` statements, 33 function definitions, 16 policies, 2 triggers, and 6 indexes; this is not a sufficient standalone application baseline.

## Exit criteria

1. Review the 26 table contracts, all 74 RPC signatures and their callers, and all 4 bucket ownership/access models.
2. Author a new, ordered baseline from verified source requirements; do not replay incomplete historical placeholders.
3. Test a clean install in a disposable local Postgres/Supabase environment. This runtime currently has no Docker, Supabase CLI, or `psql`, so that test has not been performed.
4. Verify catalog shape, RLS grants/policies, invoker/definer boundaries, triggers, indexes, Storage policies and Realtime authorization.
5. Run cross-user, anonymous, owner/AAL2, Storage, Edge Function, and feature integration tests.
6. Only after independent review and all gates pass, apply the baseline to the new remote project.

**Safety rule:** keep the remote project empty until all exit criteria pass. Do not enable permanent account erasure; its executor and destructive integration tests remain unimplemented.
