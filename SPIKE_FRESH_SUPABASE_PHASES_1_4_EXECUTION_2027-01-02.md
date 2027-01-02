# SPIKE fresh Supabase build — Phases 1–4 execution record

**Target project:** `becydkeobeascweqagde` (Grazzy's Project, `eu-west-1`)
**Build source:** `SPIKE_FRESH_SUPABASE_PROFILE_ACCESS_CLASSIFICATION_2027-01-02.zip`
**Execution date:** 2 January 2027
**Release status:** NO-GO — no application schema or functions deployed.

## Verified target state

A live read-only inspection confirmed the target project is `ACTIVE_HEALTHY`, Postgres 17.12, with no application tables in `public` or `private`, no recorded Supabase migrations, and no deployed Edge Functions. This matches the clean-project requirement. No schema, data, Auth users, Storage objects, migrations, or functions were changed in the target project.

## Phase 1 — source inspection and isolation

- Inspected the latest 586-entry project archive.
- Verified the generated source map reports 26 application table references, 74 RPC references, and 4 Storage bucket references.
- Verified the generated column contract records 169 distinct selected/filter/order column names across the 26 table references.
- Found 29 SQL files in the active `supabase/migrations/` directory. These are historical project migrations, not an approved clean-install baseline. They MUST NOT be pushed to the new project.
- Existing readiness check correctly reports NO-GO because historical source gaps and quarantined placeholders remain. This gate must remain closed until a reviewed fresh baseline replaces the historical migration set.
- Six historical source gaps are not to be guessed or recovered from the old Supabase account. The new baseline must be designed from the current SPIKE application contract and independently reviewed.

## Phase 2 — database schema contract

- The 26-table application inventory and 169-column evidence map are available as requirements input.
- The `profiles` domain contract documents 22 observed profile columns and explicitly identifies unresolved type, uniqueness, lifecycle, visibility, storage-path, and privilege decisions.
- Remaining work: produce a typed specification for every table, define relationships and deletion semantics, constraints, indexes, enum/check values, grants, RLS policies, and a clean-install SQL baseline.
- No schema SQL is approved for deployment yet. Frontend field references alone do not establish safe types, foreign keys, retention rules, or row-access semantics.

## Phase 3 — RPC and security contract

- 74 RPC references are inventoried.
- Remaining work: document each function's exact signature, return shape, caller roles, `auth.uid()` ownership checks, owner/MFA checks where required, transaction/locking behavior, side effects, error contract, grants, and tests.
- Do not mass-generate permissive RPCs or use `SECURITY DEFINER` as a shortcut. Any genuinely privileged routine must be isolated, narrowly granted, search-path hardened, and reviewed for authorization inside its body.
- No RPCs or policies have been deployed.

## Phase 4 — Storage and Edge Functions

- Two function source files are present: `spike-account-erasure` and `send-web-push`.
- Neither function is deployed to the fresh project.
- Account erasure remains permanently disabled in source. Its current implementation is a fail-closed gate, not an erasure executor; it must not be represented as complete.
- Web Push depends on database RPCs/tables and server-held secrets that do not yet exist in the fresh project. It cannot be deployed until those contracts, secret names, webhook authentication, CORS needs, retry behavior, and failure handling are verified.
- Four Storage bucket references are found in the current generated source map. The fifth bucket (`room-media`) appears in older retention documentation but is not confirmed by this current reference map. Bucket creation must be based on a complete current source and upload-flow audit, not assumed.
- Remaining work: define bucket privacy, MIME/size limits, object-key conventions, owner metadata, per-operation Storage RLS, signed URL behavior, and integration tests; then review each Edge Function against the new backend contracts and deploy only after verification.

## Validation evidence

- `npm run check`: passed.
- `npm test`: 387 passed, 0 failed; messaging page smoke test passed.
- `npm run supabase:readiness`: correctly failed closed with NO-GO.
- Live target project inspection: healthy and application-schema empty.

## Deployment gate

Do not run `supabase db push`, apply historical migrations, deploy Edge Functions, enable account erasure, or expose API access until the clean baseline, all 74 RPC contracts, RLS/grants, Storage rules, and isolated integration tests have passed review. This record is a build/inspection artifact, not proof of production readiness.
