# SPIKE Phase Two — fresh database baseline continuation

Date: 2 January 2027  
Target: Supabase project `becydkeobeascweqagde`  
Execution mode: source-only reconciliation; remote project remains read-only and empty.

## Work completed in this continuation

- Reopened the latest SPIKE source archive and inspected the existing baseline contract, frontend inventory, active migration directory, staged SQL, migration inventory, and phase manifest.
- Added `scripts/audit-fresh-baseline-coverage.py`, a reproducible read-only comparison of the frontend table/RPC inventory against active migration DDL.
- Generated `supabase/FRESH_BASELINE_COVERAGE_AUDIT_2027-01-02.json`.
- Confirmed the inventory still contains 26 frontend table references and 74 frontend RPC references.
- Confirmed active migration SQL defines 6 tables and 30 functions total; of the frontend contract, only 3 of 26 tables and 22 of 74 RPCs have matching definitions in the active migration directory. The remaining 23 table definitions and 52 RPC definitions are absent from that directory.
- Active migration SQL currently contains 16 policy definitions, 2 triggers, and 6 indexes. These counts are not evidence of complete security or feature coverage.
- Confirmed the staged verified-domain slice is outside `supabase/migrations/` and is not deployable as a full baseline.

## Reconciliation findings

- The 26-table frontend contract and 169-column evidence inventory are not typed SQL schema definitions: unresolved types, nullability, defaults, constraints, relationships, indexes, and ownership rules must be specified before baseline approval.
- The 74 RPC inventory is not a complete function contract. Parameter types, defaults, return types, transaction behavior, auth/authorization checks, `search_path`, grants, and error semantics remain to be established. The caller evidence must be used as input, not treated as a substitute for SQL definitions.
- The 6 missing historical migration sources must not be fabricated as historical files. Any replacement must be a newly versioned reconstructed baseline backed by current product contracts and review.
- The 77 quarantined historical placeholders and the separate unsafe migration remain excluded from CLI migration discovery.

## Verification

Run:

```bash
python scripts/audit-fresh-baseline-coverage.py
```

The script asserts the inventory counts and expected current coverage gap (23 tables and 52 RPCs missing active definitions). If source coverage changes, the assertion forces a fresh review rather than silently accepting drift.

## Deployment boundary

No remote SQL was executed. No migration was applied. No Auth, Storage, Realtime, Edge Function, or production setting was changed. The fresh Supabase project remains untouched. Do not push migrations or apply the staged slice until a complete, ordered, clean-install-tested baseline and security review exist.

**Phase Two status: IN PROGRESS — contract reconciliation started; baseline not yet deployable.**
