# SPIKE Supabase account-isolation audit

Audit date: 2027-01-02

## Result

The source archive is detached from any configured Supabase project. Browser configuration is blank, `supabase/config.toml` has no `project_id`, and the Cloudflare Wrangler config contains no embedded Supabase endpoint or credential. No project-specific Supabase URL, publishable/secret key, or JWT credential was found by the source scan (the vendor SDK and deliberately fake test fixtures are excluded from credential interpretation).

## Intentionally retained

- Supabase JavaScript SDK and SPIKE client integration.
- Supabase SQL migration source files.
- `spike-account-erasure` and `send-web-push` Edge Functions.
- Generic server-side environment variable names such as `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. These are runtime interfaces, not credentials; values must be set only in the fresh project's secret manager/deployment environment.
- Historical engineering reports, now marked as historical-only and with project identifiers redacted. They are not valid deployment instructions or evidence of the fresh project's state.

## Corrections made

- Removed the validator's hard-coded historical remote migration-version baseline. It now checks the local migration source set and does not assume a remote ledger.
- Rewrote the fresh-project setup guide to prohibit blind migration application and require isolated clean-install validation.
- Rewrote the migration source-gap note so missing source files are quarantined and explicitly block production provisioning until recovered or safely reconstructed and tested.
- Added automated isolation tests for browser config, CLI linkage, Wrangler config, migration validation scope, and retained Edge Functions.

## Remaining release blockers

1. Six referenced migration SQL source files are absent from the archive; see `supabase/migrations-unapplied-review/README.md`.
2. The original migration folder contained 107 SQL files. I moved 58 no-op/missing-body placeholders and 19 retired placeholders out of CLI discovery, and separately quarantined one unsafe calling-removal migration. The active directory now has 29 SQL files, but six referenced source files are still absent and the remaining sequence is not proven as a complete baseline. Exact filenames and SHA-256 checksums are in `supabase/FRESH_PROJECT_MIGRATION_INVENTORY.json`. See `SUPABASE_FRESH_PROJECT_READINESS.md`.
3. The complete migration sequence has not yet been proven against a disposable local Supabase/Postgres instance. `npm run supabase:readiness` is an explicit NO-GO gate until the source inventory is resolved; it performs no network access.
4. New-project Auth, OAuth, Storage, Realtime, Edge Function secrets, and Cloudflare environment values must be configured and tested after the project is created.
5. No live fresh-project integration or destructive account-erasure test can be claimed before those resources and disposable test data exist.

## Verification performed

- Source scan for project-specific Supabase URLs and common JWT/secret-key patterns: no matches outside excluded vendor/test fixtures.
- `node scripts/validate-project.js`: passed.
- `npm test`: 367 tests passed, 0 failed.
- `node tests/messages-pages-smoke.mjs`: passed.

These checks validate the source archive only. They do not certify a remote database, migration ledger, or production deployment.
