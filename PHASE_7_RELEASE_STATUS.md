# Phase 7 — release status

This archive is a **fresh-project integration work-in-progress**, not a production-ready release.

Included: SPIKE application source, existing test suite, fresh Supabase endpoint/publishable-key configuration, database contract inventory, phase gate reports, and quarantined historical SQL evidence.

Not approved: database migration deployment, Storage/Auth production configuration, Edge Function deployment, Cloudflare production deployment, and permanent account deletion.

The release becomes eligible only after a newly reconstructed baseline passes disposable clean-install tests, RLS/security tests, feature integration tests, Storage and Edge Function tests, and owner-session verification. The current fresh Supabase project has not been modified with application schema changes.

The Phase 2 database contract and baseline gate is documented in `PHASE_2_DATABASE_CONTRACT_AND_BASELINE.md`; the continuation audit is `SPIKE_REPAIR_AND_RELEASE_AUDIT_2027-01-02.md`.


## Latest local verification

- `npm test`: 375 tests passed, 0 failed; Messages page smoke passed.
- `node scripts/validate-project.js`: passed.
- `node scripts/check-supabase-bootstrap-readiness.js`: expected NO-GO (29 incremental active SQL files, 77 quarantined legacy placeholders, 6 historical source gaps).
