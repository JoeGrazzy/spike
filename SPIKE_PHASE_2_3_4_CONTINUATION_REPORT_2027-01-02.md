# SPIKE Phases 2–4 continuation report — 2027-01-02

## Work completed in this continuation

### Phase 2 — Database contract
- Reconfirmed the source inventory: 26 referenced application tables, 169 frontend-selected/filtered columns, and 74 RPC references.
- Added `supabase/staged/20270102_spike_phase2_verified_domain_slice.sql` with a reviewed candidate implementation for four auth-owned domains: Android device lock, muted users, push subscriptions, and notification preferences.
- The staged SQL is deliberately outside `supabase/migrations/`; it is not remotely deployed and is not represented as the complete baseline.
- Push subscription grants are column-scoped so authenticated clients cannot forge `failure_count` or `last_success_at` delivery metadata.

### Phase 3 — RPC and security inventory
- Added `supabase/SPIKE_RPC_CONTRACT_MATRIX.json` for all 74 RPC names, frontend reference counts, available SQL definition evidence, and caller file/line locations.
- Supplied SQL sources contain definitions matching 22 of the 74 referenced RPC names; 52 still need verified implementations or trusted source recovery.
- Existing security gate remains: no application RLS policies can be installed remotely until the complete table/relationship model and per-operation authorization semantics are approved.

### Phase 4 — Storage and Edge Functions
- Added `supabase/SPIKE_STORAGE_CONTRACT_MATRIX.json` covering all four referenced buckets and their source call sites.
- Existing Edge Function source reviewed: `spike-account-erasure` remains permanently fail-closed and has no deletion executor; `send-web-push` authenticates its private webhook token and relies on the push tables, notification trigger, Vault secrets, and project configuration.
- Neither Edge Function was deployed because its database and secret dependencies are not yet present on the clean project.

## Verification
- `npm test`: 395 tests passed, zero failures; messaging page smoke test passed.
- `npm run check`: passed (80 JavaScript files, 30 HTML pages, 86 CSS files).
- `npm run supabase:readiness`: expected NO-GO; the full fresh-install baseline is still incomplete, historical SQL sources are missing, and quarantined placeholders remain outside CLI discovery.

## Remote project safety
- New project `becydkeobeascweqagde` was not modified by this continuation.
- No schema, RPC, RLS policy, Storage bucket/policy, trigger, or Edge Function was deployed.
- This is intentional: deploying a four-table slice would create a misleading partial backend while 22 table definitions and 52 RPC definitions remain unresolved.

## Remaining blockers
1. Complete verified type/default/constraint/relationship contracts for all 26 tables.
2. Reconstruct or reimplement 52 missing RPCs from current product behavior and verified callers; review all 74 signatures and authorization boundaries.
3. Finish per-table RLS/grant matrix and cross-user tests.
4. Resolve Storage ownership/path/MIME/size/publication rules for all buckets.
5. Add the push dispatch trigger only after the `notifications` schema, Vault setup, and function secret contract are approved.
6. Implement and independently test permanent account erasure before any execution path is enabled.
7. Run disposable clean-install and authenticated integration tests before applying a complete baseline remotely.
