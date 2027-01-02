> **Historical record only:** This document describes an earlier backend environment. Its project identity, remote migration state, deployment claims, and live-catalog observations are not configuration or evidence for a newly provisioned Supabase project. Re-verify every requirement against the fresh project before deployment.

# SPIKE account-erasure implementation and verification report

**Date:** 1 January 2027  
**Source archive:** `SPIKE_ACCOUNT_ERASURE_UPDATED_2027-01-01.zip`  
**Supabase project inspected read-only:** `[historical project reference redacted]`  
**Release state:** NOT READY — permanent erasure remains disabled.

## Executive result

This pass adds a server-only Edge Function execution gate and stronger Storage ownership-manifest validation, and expands the retention policy into a live FK/trigger/bucket disposition matrix. It does **not** implement destructive execution. The live database still reports `safe_to_erase=false` and `permanent_erasure=false`, and the exact SQL source for five newer live workflow migrations is absent from the supplied archive. The database has restrictive financial and audit references that require schema redesign before Auth deletion can succeed. No production user, financial row, Storage object, Auth identity, migration or Edge Function was modified.

## Exact source changes

- `supabase/functions/spike-account-erasure/index.ts` — new server-only fail-closed gate. It validates the caller JWT, configured owner UUID/email, AAL2, a verified MFA factor, exactly one active admin profile, an approved request, non-owner target, and active holds; it calls the existing read-only preflight under the caller JWT. It has a hard-coded `EXECUTION_ENABLED = false` and contains no Auth deletion, Storage removal or database deletion path.
- `scripts/account-erasure-storage-cleanup.js` — adds `buildVerifiedStorageManifest()`. Each target object must have exact Storage `owner_id` metadata and an exact target-owned application reference; unknown bucket/owner, missing references and mismatches throw before removal. Existing safe-path validation, bounded batches and checkpoint-after-success remain.
- `scripts/account-erasure-storage-cleanup.test.js` — adds coverage for all five buckets and rejects incomplete, mismatched, unowned and unreferenced objects.
- `scripts/account-erasure-execution-gate.test.js` — verifies the worker's server-only, AAL2/MFA, approval and permanent-disabled contracts, plus the live dependency inventory.
- `SPIKE_ACCOUNT_ERASURE_RETENTION_POLICY_2027-01-01.md` — adds per-FK decisions for the 44 Auth and 35 profile FK references, trigger dispositions, and exact handling requirements for all five Supabase Storage buckets.
- `supabase/migrations-unapplied-review/README.md` — records the five live-only erasure workflow migration sources absent from this ZIP and prohibits speculative replacement DDL or migration-history repair.
- `SPIKE_ACCOUNT_ERASURE_TEST_MATRIX_2027-01-01.md` — records every required integration scenario and its honest NOT RUN status.

## Live Supabase reconciliation

- Project status: `ACTIVE_HEALTHY`.
- Live migration ledger: 116 applied versions. The latest five are the erasure foundation, enqueue, preflight, preflight status guard and self-service request migrations.
- Live erasure tables: `private.spike_account_erasure_jobs`, `private.spike_account_erasure_holds`, and `private.spike_account_erasure_receipts`.
- Live owner routines include `spike_admin_account_erasure_preflight(uuid)` and `spike_admin_enqueue_account_erasure(uuid)`. The preflight is read-only and explicitly reports `safe_to_erase=false` and `permanent_erasure=false`; enqueueing does not erase.
- Live Edge Functions: `metered-turn-credentials` and `send-web-push`; no erasure worker is deployed.
- Live FK inventory: 35 references to `public.profiles` and 44 references to `auth.users`, including financial and audit `RESTRICT` / `NO ACTION` blockers.
- Live Storage buckets: `avatars`, `chat-attachments`, `identity-documents`, `post-media`, `room-media`.
- Live Storage delete trigger `storage.protect_delete()` blocks direct SQL deletes; use Storage API only.

## Verification results

Baseline before edits:

- `npm test`: 358 passed, 0 failed; Messages page smoke passed.
- `npm run check`: passed (78 JavaScript files, 30 HTML pages, 84 CSS files).
- `npm run smoke:owner-session`: NOT RUN; `SPIKE_SUPABASE_URL`, `SPIKE_SUPABASE_ANON_KEY`, and `SPIKE_OWNER_ACCESS_TOKEN` unavailable.

Post-change verification:

- `npm test`: **362 passed, 0 failed**; Messages page smoke passed.
- `npm run check`: **passed** (78 JavaScript files, 30 HTML pages, 84 CSS files).
- `npm run smoke:owner-session`: **NOT RUN** (required owner URL, anon key and access token are unavailable).
- No Deno/Supabase Edge Function runtime check or isolated integration run was possible in this environment. The test-by-test disposition is in `SPIKE_ACCOUNT_ERASURE_TEST_MATRIX_2027-01-01.md`.

## Explicitly not completed / blockers

1. The five live workflow migration SQL sources are missing from the archive. Recover and reconcile exact source before adding dependent DDL or repairing migration history.
2. The 19 live Auth `NO ACTION` and three `RESTRICT` references, plus 10 profile `RESTRICT` references, need reviewed pseudonymous reference columns / FK changes. No schema migration was applied or invented.
3. The complete trigger inventory and side effects during anonymisation have not been exercised in a disposable database. Triggers must not be disabled wholesale.
4. The live Storage object inventory has not been enumerated. The actual object ownership metadata and all application references are not yet proven complete across the five buckets; no deletion adapter is connected.
5. Shared conversations and rooms need a tested successor/archival operation that preserves other participants' content.
6. Pending payout, identity verification, disputes and holds need a tested gate against actual disposable data.
7. No isolated disposable Supabase project/branch, owner test identity, or deployed test endpoint was supplied. Full integration tests for authorization, FK restrictions, shared content, five-bucket deletion, concurrency, retry/partial failure, retained financial evidence and Auth removal therefore remain NOT RUN.
8. Owner-session Admin smoke test remains NOT RUN because valid owner credentials are unavailable.

## Production safety

No production records, policies, functions, migrations, Auth identities or Storage objects were changed. No migration or Edge Function was deployed. Permanent deletion is disabled in the new source and must remain unavailable until every blocker above is resolved and the isolated integration suite and owner-session smoke test pass.
