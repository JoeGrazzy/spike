# SPIKE Phases 2–4 continuation — 2027-01-02

## Work completed in this continuation

### Phase 2 — database contract
- Generated `supabase/FRESH_BASELINE_CONTRACT_V1.json` from the 26-table, 74-RPC frontend inventory and the 169-column evidence contract.
- Recorded source evidence for every known column. SQL type, nullability, defaults, keys, constraints, indexes, routine signatures and authorization remain explicitly unresolved rather than guessed.
- Preserved the clean-install rule: no old migration history or old project data is imported.

### Phase 3 — security/RLS design
- Generated `supabase/FRESH_RLS_SECURITY_MATRIX_V1.json` with conservative per-table policy design notes.
- Explicitly blocks broad public profile SELECT, direct wallet balance writes, cross-conversation message access, client-controlled admin operations, and unauthenticated Storage access.
- Captured the live Supabase warning: leaked-password protection is disabled.

### Phase 4 — Storage and Edge Functions
- Generated `supabase/FRESH_SERVICES_CONTRACT_V1.json` covering all four referenced buckets, two source Edge Functions, Realtime domains and required server-only secrets.
- Confirmed `chat-attachments` path shape and private membership-scoped access from the frontend source.
- Confirmed identity document path, 10 MB client limit, accepted MIME types and short-lived signed read flow.
- Flagged the `post-media` mismatch: feed/profile use Supabase Storage signed reads while the current publish path routes public media through Cloudinary. This must be resolved before bucket provisioning.
- Confirmed account erasure remains hard-disabled and must not be deployed as a functioning deletion service.
- Push function depends on the notifications/preferences/subscriptions schema and a privileged Vault-backed RPC; it is not deployable against the empty project.

## Live project inspection
- Project `becydkeobeascweqagde` is `ACTIVE_HEALTHY`.
- `public` and `private` have no SPIKE application tables.
- No migrations are applied.
- No Edge Functions are deployed.
- Supabase issues report one warning: leaked-password protection disabled; security/performance/health checks completed.

## What was deliberately NOT done
- No schema, function, policy, trigger, bucket, secret, or Realtime publication was deployed.
- No old Supabase data or migration history was restored.
- No speculative SQL types, foreign keys, RPC signatures, or RLS rules were invented.

## Release decision
**NO-GO for remote deployment.** Phase 2–4 contract work advanced, but implementation is not complete. Next required work: resolve the 26 table contracts and 74 RPC signatures; reconcile the profile public projection and `post-media`/Cloudinary mismatch; author a clean ordered baseline; run disposable local Supabase/Postgres tests; then deploy migrations, policies, Storage and functions in dependency order.

## Validation performed in this continuation
- `npm test`: **390 tests passed**, 0 failed; Messages page smoke tests passed.
- `npm run check`: passed (80 JavaScript files, 30 HTML pages, 86 CSS files checked).
- `npm run supabase:source-map`: passed; 223 source files scanned and source-map names match 26 tables, 74 RPCs and 4 bucket references.
- `npm run supabase:column-contract`: passed; 26 tables and 169 distinct column references regenerated.
- `npm run supabase:profile-read-contract`: passed; 28 direct reads, 15 projections, zero wildcard reads.
- New phase contract gate tests: **3 passed**, covering all 26 tables, 74 RPCs, RLS safeguards, Storage contracts and fail-closed erasure.
- `npm run supabase:readiness`: intentionally **NO-GO** (29 active SQL files are incomplete as a fresh baseline; 77 quarantined placeholders and 6 missing historical SQL sources remain documented).

The remote project was re-inspected after this work and remains unchanged: healthy, zero application tables, zero applied migrations and zero deployed Edge Functions. The single Auth warning remains leaked-password protection disabled.

## Continuation update — RPC evidence and full regression (2027-01-02)

### Additional Phase 2 work
- Added `scripts/build-rpc-callsite-contract.js` and `supabase/FRESH_RPC_CALLSITE_EVIDENCE.json`.
- Captured 86 frontend callsites covering all 74 inventoried RPC names, with raw argument expressions and source file/line traceability.
- Added three regression tests proving complete inventory-name coverage, source traceability, and explicit evidence-only semantics.
- No PostgreSQL parameter types, return types, defaults, privileges, authorization behavior, or SQL signatures were inferred.

### Verification after this change
- `npm test`: **398 tests passed**, 0 failed; Messages page smoke tests passed.
- `npm run check`: passed (80 JavaScript files, 30 HTML pages, 86 CSS files).
- `npm run supabase:source-map`: passed (226 source files; 26 tables, 74 RPCs, 4 Storage buckets).
- `npm run supabase:column-contract`: passed (26 tables, 169 distinct frontend column references).
- `npm run supabase:profile-read-contract`: passed (28 direct reads, 15 projections, zero wildcard reads).
- `npm run supabase:rpc-callsite-contract`: passed (74 RPC names, 86 callsites).
- `npm run supabase:readiness`: intentionally **NO-GO**; 29 active SQL files remain incomplete, 77 legacy placeholders remain quarantined, and 6 historical SQL sources are absent.

### Remote project recheck (read-only)
- Project `becydkeobeascweqagde`: `ACTIVE_HEALTHY`.
- `public` and `private` application table inventory: empty.
- Applied migrations: zero.
- Deployed Edge Functions: zero.
- Current issue: leaked-password protection is disabled (warning).
- No remote schema, migration, function, policy, bucket, secret, or Realtime changes were made.

### Remaining hard blockers
1. Verify complete SQL contracts for all 26 tables and all 74 RPCs; 52 RPC definitions remain absent from the supplied SQL source set.
2. Resolve the profile public projection and the `post-media` Storage/Cloudinary ownership mismatch.
3. Review/reconstruct a clean, ordered baseline without importing old migration history.
4. Test clean installation and authorization behavior on disposable local Supabase/Postgres; this runtime still lacks Docker, Supabase CLI, and `psql`.
5. Only after independent review and passing install/security tests, consider deployment to the new empty project.

**Release decision remains NO-GO.** Account erasure remains disabled. The remote project remains intentionally empty.
