# Phase 1 — source cleanup and new-account isolation

Status: **source-level isolation and deployment preflight pass; external Cloudflare account/secret verification and workstation-state review remain open.**

## Implemented

- Preserved the SPIKE frontend, existing feature controllers, tests, Cloudflare Worker, Supabase SDK, and Edge Function source.
- Confirmed browser runtime configuration targets only the approved fresh project `becydkeobeascweqagde` and uses a publishable key only.
- Confirmed no committed Supabase CLI project reference is present.
- Added an explicit `[db.migrations] enabled = false` safety gate so Supabase branching automation does not auto-apply the current incomplete migration set. This does **not** make manual `supabase db push` safe; remote migration commands remain prohibited until Phase 2 produces an approved baseline.
- Kept Cloudflare Worker configuration free of Supabase URLs and credentials; server credentials must be configured through Cloudflare's secret manager.
- Added ignore rules for local Supabase CLI state (`supabase/.temp`, `supabase/.branches`) and existing local environment/secret files.
- Corrected the fresh-project setup guide so it accurately describes the already-configured browser project and explicitly prohibits pulling or restoring prior project schema/history.
- Added `npm run supabase:isolation` and a regression test to verify project targeting, browser key class, absence of committed CLI linking, migration automation gate, Cloudflare config hygiene, and local secret/state exclusions.
- Added `npm run deploy:preflight`; `npm run deploy` now requires project validation and fresh-project isolation checks to pass before invoking Wrangler. The preflight does not run or apply database migrations.

## Source validation

- `npm run supabase:isolation` — PASS.
- `npm run check` — PASS (80 JavaScript files, 30 HTML pages, 86 CSS files).
- `npm test` — PASS (402 tests, 0 failures; Messages smoke test passed).
- `npm run deploy:preflight` — PASS (project validation and fresh-project isolation both pass).
- Targeted isolation/phase contract tests — PASS (15 tests, 0 failures).
- Exact project URL scan outside the bundled Supabase SDK shows only the approved project URL and synthetic test URLs.
- No `.env`, `.dev.vars`, Supabase `.temp`, or `.branches` files were found in the archive source tree.

## Live project verification (read-only)

The connected project `becydkeobeascweqagde` reports `ACTIVE_HEALTHY`, PostgreSQL 17.12, zero application tables returned for `public` and `private`, zero applied migrations, and zero deployed Edge Functions. A live Supabase advisory review reported leaked-password protection disabled. Per explicit user instruction, leaked-password protection is **SKIPPED / NOT VERIFIED** and is not part of the active Phase 1 work queue. No remote schema, Auth, Storage, Realtime, function, secret, or migration changes were made.

## Remaining Phase 1 limitations

- Cloudflare dashboard secrets and account-level deployment settings cannot be proven from the local archive or the local preflight; verify them in the deployment control plane before release.
- Leaked-password protection: **SKIPPED / NOT VERIFIED** by explicit user instruction. Do not resume unless the user explicitly requests it.
- The Supabase CLI is not linked in committed configuration. Local machine CLI state is excluded, but the archive cannot prove the state of every developer workstation.
- The current `supabase/migrations` directory still contains 29 incremental SQL files. Migration automation is disabled for branching, but manual remote migration commands are not technically disabled by that setting. Do not run them.
- `npm run supabase:readiness` remains NO-GO: the existing migration set is not a clean-install baseline. Phase 2 must reconstruct and independently test a clean baseline without importing old remote history.

## Boundary

No old Supabase project was queried for recovery, and no old data, schema, Auth users, Storage objects, secrets, deployed functions, or migration history were copied. The new Supabase project remains untouched.
