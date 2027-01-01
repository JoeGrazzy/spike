# SPIKE account-erasure implementation progress — 1 January 2027

## Scope

Only the five requested items are in scope:

1. Permanent account erasure.
2. Financial and audit retention decisions.
3. Storage cleanup and retry-safe deletion.
4. Disposable-account integration tests.
5. Owner-session Admin smoke test.

## Completed in this source pass

- Recovered and inspected the SPIKE source archive and the existing account-erasure retention policy, dependency inventory, security gate, Storage helper, and owner-session smoke test.
- Hardened `scripts/account-erasure-storage-cleanup.js` to reject ambiguous paths, empty path segments, dot segments, absolute paths, backslashes, control characters, whitespace-padded paths, overlong keys, and encoded traversal/separator sequences. Existing bounded batching, path deduplication, and checkpoint-after-success semantics remain intact.
- Added regression coverage for malformed and encoded-traversal object keys.
- Strengthened `scripts/admin-owner-session-smoke.mjs`: JWT parsing now handles base64url padding correctly; the smoke test verifies the configured owner has exactly one active `admin` profile before calling the owner/MFA-guarded Admin overview RPC.
- Updated static smoke-test assertions for the active-owner profile check.

## Verification in this pass

- `npm test`: **358 tests passed, 0 failed**; Messages page smoke test passed.
- `npm run check`: **passed** — 78 JavaScript files, 30 HTML pages and 84 CSS files checked.
- Live Supabase remains active and healthy.
- Live catalog recheck: **35 foreign keys** reference `public.profiles`; **44 foreign keys** reference `auth.users`.
- Live Storage currently reports four object rows across its buckets. No object paths were enumerated in the report, and no objects were changed.
- Live account-deletion request table currently has zero rows.

## Still not complete — permanent erasure remains disabled

- No permanent-erasure Edge Function or finalisation RPC is deployed.
- The Storage helper is an adapter-based helper, not a deployed worker; it is not connected to a trusted ownership manifest or production Storage removal adapter.
- The live schema still has 35 profile and 44 Auth foreign-key relationships. Financial/audit rows, identity verification, withdrawal requests, gifts, reports and shared room/conversation ownership require per-table anonymisation, retention or reassignment before Auth deletion.
- Disposable-account end-to-end tests have not run because there is no deployed erasure endpoint or test workflow yet.
- `npm run smoke:owner-session` was attempted but exited with code 2 because `SPIKE_SUPABASE_URL`, `SPIKE_SUPABASE_ANON_KEY`, and `SPIKE_OWNER_ACCESS_TOKEN` are not available in this build environment. The smoke test is therefore **not passed**.
- Cloudinary remains excluded. Six missing historical migration sources remain untouched.

## Production safety

No production user, profile, financial/audit record, Storage object, or Auth identity was deleted or modified. No new production migration or Edge Function was deployed. The existing Admin action remains a deletion-review workflow and must not claim that physical erasure has completed.
