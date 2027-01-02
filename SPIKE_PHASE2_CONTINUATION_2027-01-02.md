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

- `npm run supabase:source-map`: passed; 231 source files, 26 tables, 74 RPCs, 4 Storage buckets.
- `npm run supabase:column-contract`: passed; 26 tables and 169 columns.
- `npm run supabase:profile-read-contract`: passed; 28 direct profile reads, 15 projections, 0 wildcard reads.
- `npm run supabase:rpc-callsite-contract`: passed; 74 RPCs and 86 callsites.
- `npm run supabase:table-contract-review`: passed; 26 tables and 169 columns.
- `npm run supabase:rpc-argument-evidence`: passed; 74 RPCs and 86 callsites.
- `npm run check`: passed; 80 JavaScript files, 30 HTML pages and 86 CSS files validated.
- `npm run supabase:readiness`: expected NO-GO; confirms 29 active SQL files, 77 quarantined placeholders, 6 historical source gaps, and no retired files active.
- `npm run supabase:isolation`: passed; runtime target, publishable-only browser key, unlinked CLI, migration automation, Cloudflare config, and local secret/state exclusions verified.
- `npm test`: passed; 402 tests, 0 failures; Messages page smoke test passed.

Run:

```bash
python scripts/audit-fresh-baseline-coverage.py
```

The script asserts the inventory counts and expected current coverage gap (23 tables and 52 RPCs missing active definitions). If source coverage changes, the assertion forces a fresh review rather than silently accepting drift.

## Deployment boundary

No remote SQL was executed. No migration was applied. No Auth, Storage, Realtime, Edge Function, or production setting was changed. The fresh Supabase project remains untouched. Do not push migrations or apply the staged slice until a complete, ordered, clean-install-tested baseline and security review exist.

**Phase Two status: IN PROGRESS — contract reconciliation started; baseline not yet deployable.**

## Continued execution — profiles domain contract (2027-01-02)

- Added `supabase/FRESH_PROFILES_DOMAIN_CONTRACT_V1.json`, a machine-readable source contract for the profiles identity boundary, self-service editable fields, privacy fields, server-managed fields, privileged moderation fields, observed application validation rules, and public-read security boundary.
- Added four regression tests in `scripts/fresh-profiles-domain-contract.test.js`. They verify the self-service/privileged write boundary, observed validation rules, fail-closed public read posture, and the explicit no-deploy gate while database facts remain unresolved.
- Expanded `supabase/FRESH_PROFILES_DOMAIN_CONTRACT.md` with the exact machine-checked decisions.
- Full project test suite now reports **406 passed, 0 failed**; Messages pages smoke test passed.
- No SQL was deployed and no remote Supabase state was changed. The profiles SQL gate remains blocked pending the documented identity, projection, schema, grants, storage, admin authorization and integration-test decisions.

## Auth identity lifecycle contract — 2027-01-02

- Added `supabase/FRESH_AUTH_IDENTITY_LIFECYCLE_CONTRACT_V1.json` and its readable companion.
- Verified the current password-signup callsite: only `display_name` is sent as user metadata; no client-side profile insert appears in that flow; after signup the UI reads `profiles.spike_id` by the Auth user ID.
- Specified the required trusted Auth-to-profile identity relationship, metadata allowlist, server-owned privileged fields, profile creation atomicity, and separation of scheduled self-service deletion from immediate administrator deletion.
- Added four regression tests. Full suite: **410 passed, 0 failed**; Messages page smoke test passed; `npm run check` passed.
- No SQL migration was generated and no remote Supabase changes were made. Exact SQL types, OAuth parity, trigger/function signatures, SPIKE ID generation, and idempotent retry semantics remain unresolved.

## Social relationships contract pass — 2027-01-02

- Added `supabase/FRESH_SOCIAL_RELATIONSHIPS_CONTRACT_V1.json` and its readable companion.
- Reviewed `follows` as directed edges and mutual accepted edges as friendship; captured pending request direction, cancellation/decline semantics, unfriend behavior, and symmetric block checks.
- Reconciled the retained friend-request RPC argument evidence against frontend callsites.
- Recorded two concrete frontend write-path conflicts: direct client-side follows deletion as an unfriend fallback, and direct blocks insertion from the post action while the Friends controller uses a block RPC.
- Added four regression tests. Full suite: 414 passed, 0 failed; Messages page smoke test passed. `npm run check` passed (80 JS, 30 HTML, 86 CSS).
- Read-only remote check confirmed `public.follows` and `public.blocks` do not yet exist in the fresh project. No remote changes were made.
- Social SQL deployment remains blocked pending base table definitions, exact types/FKs/constraints/indexes, complete RLS/grants, block RPC signatures, and resolution of the client write-path conflicts.

## Notifications, preferences and delivery contract pass — 2027-01-02

- Added `supabase/SPIKE_NOTIFICATION_DELIVERY_CONTRACT.json` and `SPIKE_PHASE2_NOTIFICATION_DELIVERY_CONTRACT_2027-01-02.md`.
- Reconciled the notification inbox, unread badge, recipient-scoped read/delete mutations, Realtime updates, ten preference categories, cloud preference sync, device push subscription lifecycle, and the existing Web Push dispatch trigger.
- Recorded the observed notification type allowlist without treating it as a complete producer inventory.
- Documented server-only Vault credential access, service-role-only secret retrieval, endpoint single-account ownership, and the requirement that push provisioning failure must not prevent in-app notification persistence.
- Added four regression tests in `scripts/notification-delivery-contract.test.js`.
- Full suite: **426 passed, 0 failed**; Messages pages smoke tests passed. `npm run check` passed (80 JavaScript files, 30 HTML pages, 86 CSS files).
- Read-only remote check confirmed the fresh project has no `notifications`, `spike_notification_preferences`, or `spike_push_subscriptions` tables, policies, or push trigger.
- Notification SQL remains NO-GO: base `notifications` DDL is missing from the active migration set; all notification producers and emitted types need reconciliation; the `send-web-push` Edge Function runtime needs independent verification; and the ordered clean-install baseline is incomplete.
- No remote SQL, migration, Auth, Storage, Realtime, Edge Function, or production setting was changed.

## 2027-01-02 continuation — rooms/live sessions contract

Added `SPIKE_PHASE2_ROOMS_LIVE_SESSIONS_CONTRACT_2027-01-02.md`, its machine-readable companion `supabase/SPIKE_ROOMS_LIVE_SESSIONS_CONTRACT.json`, and four regression tests. The contract reconciles the four frontend-observed room tables, 16 room/gift RPCs, room lifecycle, membership, invitations, moderation, private Realtime and presence requirements. It explicitly flags direct client-side membership insert/rejoin writes for backend RLS/atomic-capacity validation and keeps quarantined historical migrations out of active discovery. No remote database changes or migrations were applied. Domain remains source-reconciled and not deployable until schema, constraints, grants, RLS and Realtime authorization are verified.

## Financial domain contract — 2027-01-02

Added `supabase/SPIKE_FINANCIAL_DOMAIN_CONTRACT_V1.json`, `SPIKE_PHASE2_FINANCIAL_DOMAIN_CONTRACT_2027-01-02.md`, and `scripts/financial-domain-contract.test.js`.

The contract reconciles wallet account and ledger reads, verified subscriptions, creator earnings, withdrawal intake/status, room gift settlement, and the active purchase/review SQL evidence. It records append-only ledger, atomic settlement, idempotency, concurrency, restricted payout details, owner review, and private identity-document requirements. It deliberately does not invent unresolved SQL types or claim the financial schema is complete.

Verification: 434 automated tests passed; Messages page smoke test passed; project validation passed. A read-only remote check returned zero wallet tables, zero purchase/subscription tables, zero relevant financial RPCs, and zero related public policies. No remote schema changes were made. Financial deployment remains NO-GO pending the typed fresh schema, complete RPCs, RLS/grants, and concurrency/replay/isolation tests.

## Account, device and identity contract continuation — 2027-01-02

- Added `SPIKE_PHASE2_ACCOUNT_DEVICE_IDENTITY_CONTRACT_2027-01-02.md` and `supabase/FRESH_ACCOUNT_DEVICE_IDENTITY_CONTRACT_V1.json`.
- Reconciled the five-label local account manager, Android-only device binding, private identity-document upload/review, and separate self-service/admin erasure paths against current source.
- Added four regression tests in `scripts/account-device-identity-contract.test.js`.
- Full suite: **441 tests passed, 0 failed**; Messages smoke test passed; project validation passed.
- Read-only fresh-project catalog check: device-lock table, identity-verification table, deletion-request table, erasure-hold table and the four checked lifecycle routines all absent (zero). No remote changes were made.
- Account erasure remains fail-closed. No physical deletion was enabled or attempted. Leaked-password protection and Cloudflare secrets/environment verification remain excluded and are not actionable tasks.

## 2027-01-02 continuation — shared database integrity

Completed a reproducible source audit for primary-key, foreign-key, uniqueness, CHECK, index, timestamp and account-erasure dependency requirements. Added `scripts/audit-fresh-database-integrity.py`, `supabase/FRESH_DATABASE_INTEGRITY_CONTRACT_V1.json`, and a regression test. The report covers all 26 frontend tables and 169 frontend column references; it records active incremental FK evidence separately from quarantined historical evidence and does not promote either into a deployable baseline.

Validation: `npm run check` passed; `npm test` passed (442 tests); Messages page smoke test passed. A read-only remote query confirmed 0 public application tables, 0 foreign keys, 0 unique constraints, 0 CHECK constraints and 0 triggers. No remote changes were made. Phase Two remains NO-GO until a complete clean baseline is authored, tested on disposable PostgreSQL/Supabase, reviewed and then safely deployed.
