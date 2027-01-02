# SPIKE fresh database contract work — 2 January 2027

## Implemented in this pass

- Added a reproducible frontend column-contract generator: `scripts/build-fresh-db-column-contract.js`.
- Generated `supabase/FRESH_DATABASE_COLUMN_CONTRACT.json` with 169 distinct selected/filter/order column names across all 26 application table references, each linked to source file and line evidence.
- Added `scripts/fresh-database-column-contract.test.js` to verify complete table coverage and traceable evidence.
- Added `npm run supabase:column-contract`.
- Updated Phase 2 documentation with the current source evidence and the exact deployment gate.

## Verification

- Full frontend suite before adding the two new tests: 377 passed, 0 failed; Messages page smoke test passed.
- New column-contract tests: 2 passed, 0 failed.
- Project structural validation: passed.
- Fresh-project migration readiness: correctly remains NO-GO.

## Why no SQL was deployed

The active migration directory contains only 6 `CREATE TABLE` statements, 33 function definitions, 16 policies, 2 triggers, and 6 indexes. The source audit records 77 quarantined historical placeholders and 6 missing historical source files. The frontend column contract is evidence for requirements, not proof of types, constraints, foreign keys, grants, RLS, or function behavior. Fabricating those details and applying guessed SQL to the new project would risk data exposure and broken features.

The new Supabase project remains unchanged and empty at the application-schema level. No old-project data or schema was imported. Production deployment and permanent account erasure remain blocked pending a reviewed, clean-install-tested baseline.
