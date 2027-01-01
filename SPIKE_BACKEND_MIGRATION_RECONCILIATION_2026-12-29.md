# SPIKE backend migration and security review — 29 December 2026

## Production changes applied in this continuation

The connected Supabase project is `Spikemediachat`. The user explicitly asked to skip leaked-password protection and fix the other identified backend items. The following additive migrations were applied successfully:

- `20261229182646_spike_security_moderation_room_hardening_v1`
- `20261229182757_spike_security_definer_search_path_repair_v2`
- `20261229182848_spike_security_definer_search_path_repair_v2` (an idempotent repeat of the repair)
- `20261229183054_spike_admin_owner_mfa_enforcement_v1`

### SECURITY DEFINER search-path hardening

- The final live catalog contains 99 `SECURITY DEFINER` functions in `public` and `private`.
- A live catalog verification returned **99 total, 0 missing `pg_catalog` first, and 0 missing `pg_temp` last**.
- Existing schema order was preserved. Each schema is quoted as an individual identifier; the search-path string is not quoted as one schema name.
- The first live hardening pass initially serialized the entire comma-separated path as one quoted schema name. The issue was caught by the catalog verification and corrected immediately by the two idempotent repair migrations; final catalog verification is clean. The checked-in first migration source uses the corrected identifier-by-identifier syntax for clean replays.
- The local-only migration `20261228160000_spike_security_definer_search_path_hardening.sql` was corrected to use the same safe identifier-by-identifier construction.

### Owner authorization and MFA

`private.is_admin()` now requires all existing owner conditions (designated owner email, active account, and `admin` profile role) plus `private.mfa_access_allowed()`.

This preserves opt-in MFA: owners without a verified MFA factor remain able to use the existing admin workflow; owners with a verified factor must have an AAL2 session. Because admin RPCs and admin RLS policies use `private.is_admin()`, the check is centralized rather than implemented inconsistently in individual client pages.

### Report moderation audit history

- Added `private.spike_report_review_events`, an append-only review-history table with report, actor, previous/new status, reason and timestamp.
- Direct table access is revoked from `PUBLIC`, `anon` and `authenticated`.
- Added owner/MFA-guarded `spike_admin_review_report` and `spike_admin_get_report_review_events` RPCs.
- Review decisions lock the report row, validate the state transition, require a 3–1000 character reason, update the report and append the event atomically.
- Admin UI now requires a reason for every decision and displays the review history.

No existing report records were altered or fabricated during migration.

### Room appearance validation

`spike_room_update_appearance` now rejects non-object or oversized appearance JSON, invalid cover URL types, URLs over 2048 characters, whitespace/control characters, backslashes, non-HTTPS schemes and credential-bearing/invalid hosts. The existing room table RLS/permission boundary remains responsible for deciding whether the caller can edit that room.

A database-side, no-data-change test verified rejection of `javascript:`, plain HTTP and credential-bearing URLs, and verified that a valid HTTPS URL passes validation and reaches the expected missing-room permission result.

## Security linter findings and intentional residuals

- Leaked-password protection remains disabled **by explicit user instruction**; it was not changed.
- The security linter still reports 51 public `SECURITY DEFINER` functions executable by `authenticated`. This is a generic role-level warning, not evidence that all 51 are unguarded. Catalog review classified 28 as owner-guarded and 31 as caller-identity-scoped (47 overlap); the remaining four are read-only public catalog functions or thin wrappers delegating to separately guarded caller-scoped functions. No blanket `EXECUTE` revocation was made because the frontend legitimately invokes these RPCs.
- All admin functions relying on `private.is_admin()` now inherit the centralized MFA check.
- RLS-disabled/no-policy backend tables and unused-index notices were not changed without evidence that direct access or index removal was safe.

## Migration history reconciliation still outstanding

The live migration history now contains 109 versions; the local archive contains 106 SQL migration files. Six live-only versions still have no original SQL source in the archive:

- `20261228192432` — `allow_post_location_for_all_visibility`
- `20261228192640` — `grant_notification_read_state_update`
- `20261228192718` — `remove_calling_backend_safely`
- `20261228222102` — `spike_web_push_notifications`
- `20261228222848` — `revert_spike_web_push_activation`
- `20261229154201` — `spike_muted_users_fk_performance_index_v1`

Three local-only historical versions remain absent from the live history: `20261124110000`, `20261228120000`, and `20261228160000`. They were not marked applied, removed or fabricated. Recover the original SQL and compare it with the live schema before future `supabase db push` or migration repair operations.

## Explicitly not performed

- Leaked-password protection was not enabled.
- No real payment, purchase, wallet, withdrawal, identity-verification or gift transaction was created or altered.
- No report data was changed during validation.
- No broad grants were revoked.
- No missing migration SQL was guessed.
- No production deployment of the frontend was performed.

## Verification boundary

Supabase migration application and catalog checks above were live. Frontend source tests and static project validation are separate checks. A live authenticated browser session is still needed to verify owner MFA challenges and the Admin moderation workflow end-to-end.

## 1 January 2027 — live history and advisor recheck

The connected project `Spikemediachat` was re-read using the Supabase project tools on 1 January 2027. The project is `ACTIVE_HEALTHY`.

- Live migration history: **109 versions**.
- Current archive: **106 SQL migration files**.
- Matching versions: **103**.
- Live-only versions: **6** — `20261228192432`, `20261228192640`, `20261228192718`, `20261228222102`, `20261228222848`, `20261229154201`.
- Local-only versions: **3** — `20261124110000`, `20261228120000`, `20261228160000`.

The six live-only migrations still have no original SQL source in this archive. The three local-only historical migrations remain absent from the live ledger. No reconciliation mutation was made: marking a version applied, deleting a local migration, or synthesizing replacement SQL without source review could conceal schema drift or change production state. Recover the original six SQL files and inspect the three local-only files against the live catalog before any migration-history repair or `db push`.

The live Supabase issue check completed for security, performance and health categories. It reported **no critical-severity issues**. Warning-level findings include leaked-password protection disabled (left unchanged per the existing explicit decision) and 51 authenticated-executable `SECURITY DEFINER` functions. The latter warning requires per-function authorization review; it is not safe to blanket-revoke `EXECUTE`, because legitimate authenticated RPC workflows depend on some of these functions. The previous catalog review and centralized owner/MFA checks remain the relevant controls; re-audit any newly introduced function before changing grants.

**Verification boundary:** this is a live migration-ledger and advisor snapshot, not a full live schema diff, authenticated end-to-end browser test, or production release approval.

### Additional read-only catalog check — local-only migration safety

A read-only catalog query compared the effects implied by the local-only migrations with the current live schema:

- `notifications_type_check` already contains the same supported notification-type allowlist as local-only `20261124110000`.
- The live `public.spike_call_sessions` table is absent.
- The three remaining functions whose names contain `call` are actually `private.spike_friends_presence_for_caller`, `private.spike_messaging_presence_for_caller`, and `private.spike_touch_presence_for_caller`.
- The live catalog reports **0** `SECURITY DEFINER` functions in `public`/`private` without the expected pinned `pg_temp`-last search path.

**Important migration hazard:** local-only `20261228120000_spike_remove_calling_permanently.sql` uses `p.proname ilike '%call%'` when dropping functions. That pattern also matches the substring `call` inside `caller`, so it would match the three legitimate presence functions listed above. This local migration must **not** be applied as written. The live schema already lacks the call-session table and has only the three caller-presence functions under that broad name filter; do not infer that dropping them is safe. Recover and compare the original live `20261228192718_remove_calling_backend_safely` SQL before deciding whether the local historical file should be quarantined, superseded, or repaired in a separately reviewed migration. Do not edit migration history or mark versions applied as a shortcut.

This catalog check is read-only and does not prove every effect of the six missing remote migrations. It narrows the specific risk above and leaves the migration-history mismatch open.

## 1 January 2027 — migration safety cleanup and Storage helper privilege fix

### Migration source handling

Four local-only/pending SQL sources were moved out of `supabase/migrations/` into `supabase/migrations-unapplied-review/`. This prevents ordinary Supabase CLI migration discovery from treating them as pending production work:

- `20261124110000`: its notification allowlist effect is already present live, but the version is not in the live ledger.
- `20261228120000`: unsafe broad calling cleanup; `%call%` also matches `*_caller` presence functions.
- `20261228160000`: local-only search-path hardening whose intended catalog invariant is already satisfied live.
- `20270101180000`: account-deletion preflight, intentionally not applied.

The active migration directory now contains only the 103 previously shared migration sources plus the newly applied Storage least-privilege migration. Six live-applied historical sources remain missing locally and are still documented as unresolved. A machine-readable production baseline and `scripts/migration-safety.js` now check that active migration sources match the reviewed set. The deploy script runs project validation and this preflight before Wrangler deployment.

### Live Storage helper privilege correction

Live catalog inspection found that the three `private.*_path` helper functions used by authenticated Storage read policies inherited `EXECUTE` from `PUBLIC`, making `has_function_privilege('anon', ...)` true. Although the schema is not intended as a client-facing API, this was unnecessary privilege.

Applied migration `20270101182130_spike_storage_private_helper_execute_least_privilege_v1` revokes inherited `PUBLIC` execution on:

- `private.can_view_conversation_path(text)`
- `private.can_view_post_media_path(text)`
- `private.can_view_room_path(text)`

It explicitly preserves `authenticated` execution and verifies both role outcomes inside the migration. Post-application live catalog verification confirmed all three helpers report `anon_execute=false` and `authenticated_execute=true`. Their fixed search paths and the Storage RLS policy definitions were not changed. Owner/MFA logic was not altered.

### Verification boundary

This is a narrow privilege correction, not a complete authenticated end-to-end upload/download test. No Storage objects, user records, or migration history rows were manually changed. The migration was applied through the Supabase migration mechanism and is now represented by its exact local SQL source.
