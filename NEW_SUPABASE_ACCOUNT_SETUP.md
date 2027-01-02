# SPIKE — provision a fresh Supabase project

This source archive is configured to use the approved fresh Supabase project in browser runtime configuration (`js/spike-config.js`). The Supabase CLI is intentionally not linked to a remote project in committed configuration. No previous project schema, data, Auth users, Storage objects, or migration ledger is to be recovered.

## What remains in the application

- Supabase client SDK and SPIKE integration for Auth, Postgres, Realtime, and Storage.
- Checked-in SQL migrations and the account-erasure and web-push Edge Functions.
- Application features and their local tests.

These are SPIKE application dependencies, not account credentials. Do not remove them as part of account separation.

## Provisioning sequence

1. Create a fresh Supabase project in the intended account.
2. Verify that `js/spike-config.js` points to the approved fresh project and contains only its publishable key. Change these values only when intentionally switching to another newly provisioned project. Never put a secret or service-role key in frontend files.
3. Keep the Supabase CLI unlinked while the baseline is under construction. If a future task explicitly requires linking, verify the project reference before every remote command and keep local CLI state out of the archive.
4. Read `SUPABASE_FRESH_PROJECT_READINESS.md` and `supabase/FRESH_PROJECT_MIGRATION_INVENTORY.json`. The current migration directory is **not approved for fresh-project application**: it contains incremental historical migrations, quarantined placeholders, and missing source files. Do not run `supabase db push`, `supabase db pull`, or migration repair against the new project. Build and test a separate clean baseline first.
5. Deploy Edge Functions only after their database objects and required secrets have been provisioned. Store server secrets in the new project's secret manager; never commit them.
6. Configure Auth redirect URLs and OAuth callbacks, Storage buckets and policies, Realtime publication, and external provider callbacks for the fresh project.
7. Configure Cloudflare Worker secrets/environment for the same fresh project using secure deployment settings.
8. Run the complete local test suite, migration/bootstrap tests, RLS/security checks, and destructive account-erasure tests against disposable test data before production release.

## Important boundaries

This is source-code detachment and provisioning guidance, not a data migration. It does not copy Auth users, database rows, Storage objects, or deployed functions from any other project. It also does not delete or alter any remote project.

A successful frontend source check does not prove that a fresh database can be provisioned. The current readiness audit returns NO-GO. The CLI migration automation is explicitly disabled in `supabase/config.toml` as an additional safeguard; this does not replace the rule against manually running remote migration commands. Do not link or deploy migrations to the new project until a clean baseline has been reconstructed, independently reviewed, and passed in a disposable local Supabase environment.
