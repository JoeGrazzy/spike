# SPIKE implementation hardening — 1 January 2027

## Completed in this pass

1. Applied live Supabase migration `20270101182130_spike_storage_private_helper_execute_least_privilege_v1`.
   - Removed inherited `PUBLIC` execution from the conversation, post, and room Storage path helper functions.
   - Preserved `authenticated` execution required by existing RLS policies.
   - Verified live: all three report `anon_execute=false`, `authenticated_execute=true`.
2. Reconciled migration source handling without falsifying migration history.
   - Four local-only/pending migration files moved to `supabase/migrations-unapplied-review/`.
   - The unsafe calling cleanup remains quarantined because its `%call%` match also matches legitimate `*_caller` helpers.
   - Six live-applied migration sources remain missing locally; no replacement SQL was fabricated.
3. Added `supabase/production-migration-baseline.json` and `scripts/migration-safety.js`.
   - Active migration sources match the reviewed shared production baseline.
   - Unapplied and unreconciled sources are prevented from ordinary CLI migration discovery.
4. Updated deployment and test scripts.
   - `npm run deploy` runs project validation and migration safety preflight before Wrangler.
   - `npm test` runs tests serially to avoid resource contention and nondeterministic timeouts.
5. Updated backend and Storage audit reports and regression coverage.

## Verification

- `node scripts/validate-project.js`: passed.
- `node scripts/migration-safety.js`: passed; 104 active SQL sources, six remote-only source gaps documented, four local-only sources quarantined.
- `npm test`: 358 tests passed, zero failures; messaging smoke tests passed.
- Live migration ledger after applying the new migration: 110 versions.
- Live privilege verification: anonymous execution denied and authenticated execution retained for all three Storage helpers.

## Not performed

- No Cloudflare deployment was performed.
- No account, profile, post, message, media object, payment, or identity record was deleted or modified.
- No broad Storage policy replacement was applied.
- No Owner/MFA guard was weakened.
- No migration-history repair was used to hide missing sources.

## Remaining external / evidence-dependent work

1. Recover the original SQL for the six live-only migrations and compare each with the live schema before considering migration-history repair.
2. Add end-to-end Storage tests using real authenticated JWTs for owner uploads, conversation/post/room member reads, signed URLs, and denial cases. Static tests and catalog inspection cannot prove those runtime paths.
3. Durable Cloudinary asset erasure is not ready to implement safely from current evidence. The current browser upload flow returns Cloudinary identifiers, but profile persistence stores URL paths; there is no trusted server-side asset registry or verified Cloudinary deletion worker. A client-writable registry alone would not be a safe deletion authority. Implement this only with a server-side signed-upload/verification flow, provider credentials held in server secrets, and ownership verification before any deletion.
4. Account deletion remains a review workflow, not physical erasure. The read-only preflight migration remains quarantined until separately approved and tested.

The production changes in this pass are additive and narrowly scoped. Existing application behavior and Owner/MFA controls were preserved.
