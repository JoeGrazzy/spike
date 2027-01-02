# Fresh Supabase baseline — `profiles` domain contract

**Status: specification in progress; not deployable SQL.** This document is derived from the current SPIKE frontend call sites and the generated `FRESH_DATABASE_COLUMN_CONTRACT.json`. It is not copied from an old Supabase project and does not authorize applying historical migrations.

## Observed frontend column surface

The frontend references these 22 columns on `public.profiles`:

| Column | Observed use / evidence | Contract confidence |
|---|---|---|
| `id` | Filters by the authenticated user's ID; profile identity | UUID FK to `auth.users(id)` is strongly implied, but must be confirmed against the auth lifecycle design |
| `username` | Profile display, search, unique-conflict handling (`23505`) | Unique and case-normalized by app; DB uniqueness/case-insensitive strategy still needs decision |
| `display_name` | Profile display and search | Required by editor; app limit 1–80 chars |
| `spike_id` | Public SPIKE identifier | Generation, uniqueness and mutability rules not yet established |
| `bio` | Profile editor | App limit 500 chars |
| `avatar_path` | Avatar rendering and media update | Storage key/path semantics and bucket ACL not yet established |
| `cover_path` | Cover rendering and media update | Storage key/path semantics and bucket ACL not yet established |
| `website` | Profile editor | Nullable; normalized to HTTP(S) URL by app |
| `location` | Profile editor | Nullable; app limit 100 chars |
| `is_private` | Profile visibility setting | Boolean semantics; must be enforced in row/data access, not only UI |
| `presence_visible` | Presence setting | Boolean semantics; presence exposure policy required |
| `message_privacy` | Message audience setting | Allowed values observed: `everyone`, `followers`, `nobody` |
| `role` | Owner/admin and moderation checks | Privileged field; never user-writable; source of truth and owner assignment must be server-controlled |
| `account_status` | Active/suspended/banned/deletion-pending filters and guards | Privileged field; never user-writable; exact enum/state machine needs specification |
| `is_verified` | Verification badge and purchase checks | Privileged field; never user-writable |
| `status` | Referenced in some profile/admin UI paths | Meaning and valid values unresolved |
| `created_at` | Admin directory ordering and joined date | Server-generated timestamp expected; exact default/immutability needs confirmation |
| `updated_at` | Updated by profile, avatar and cover writes | Server-managed timestamp expected; trigger strategy needs confirmation |
| `suspension_started_at` | Admin account detail | Privileged moderation metadata |
| `suspension_expires_at` | Admin account detail | Privileged moderation metadata |
| `suspension_reason` | Admin account detail | Privileged moderation metadata; privacy/retention rules unresolved |
| `suspension_issued_by` | Admin account detail | Privileged moderation metadata; likely FK to profiles/auth users, confirm lifecycle |

## Confirmed write shapes from current source

- Profile editor updates `display_name`, `username`, `bio`, `website`, `location`, `updated_at` (`js/spike-profile-editor.js`).
- Privacy settings update `presence_visible`, `message_privacy`, `is_private` (`js/spike-settings-controller.js`).
- Avatar upload updates `avatar_path`, `updated_at` (`js/spike-profile-runtime.js`, `js/spike-media-routing.js`).
- Cover upload and rollback update `cover_path`, `updated_at` (`js/spike-cover-service.js`).

The browser currently issues direct updates for some of these fields. The database must still enforce ownership, allowed values, length/format constraints, and immutable privileged fields. A client-supplied `updated_at` must not be trusted as an authorization or audit timestamp.

## Required security decisions before SQL

1. **Identity lifecycle:** define profile creation on auth signup, deletion behavior, FK cascade/restrict behavior, and handling of users without profiles. `id` should be tied to the authenticated identity, but exact trigger/transaction behavior needs a tested design.
2. **Private versus public reads:** the app currently queries `profiles` directly for search, feeds, messaging, comments and social lists, while it also has a `get_public_profiles` RPC. A blanket public `SELECT` policy on the full profile row would expose private and moderation fields. Design a minimal public projection (view with `security_invoker = true`, or tightly scoped RPC) and migrate public call sites to it. Until then, public profile reads are a release blocker.
3. **Self updates:** allow authenticated users to update only their own editable profile fields. Do not permit writes to `role`, `account_status`, `is_verified`, suspension fields, `created_at`, or identity keys. Use both `USING` and `WITH CHECK` for UPDATE, plus a matching SELECT policy.
4. **Owner/admin authorization:** frontend email checks and profile role checks are not sufficient database authorization. Admin operations must be checked server-side using trusted claims/records; never use user-editable `raw_user_meta_data`. Privileged actions should enforce MFA assurance at the backend boundary where applicable.
5. **Username uniqueness:** choose and test case-insensitive uniqueness and normalization under concurrent updates; frontend lowercasing alone is insufficient.
6. **Storage:** establish whether `avatar_path` and `cover_path` store object keys or URLs, define owner-scoped object paths, and align Storage policies with the profile write contract.
7. **Data API grants:** explicitly grant only the minimum required table/view/function privileges to the intended API roles. Do not rely on automatic public-schema exposure; pair every grant with RLS or a safe public projection, and keep privileged functions uncallable by `PUBLIC` unless explicitly required.
8. **RLS tests:** prove own-profile read/update succeeds; cross-user private-field read and update fail; attempts to change privileged columns fail; public projection returns only allowed fields; username collisions fail deterministically.

## Known source inconsistencies / blockers

- `profiles` direct selects are used for public-facing author/search/contact data, but the same row contains admin role, account status and suspension metadata. The current frontend query shape must be refactored or the backend must expose a safe public projection. Do not solve this with `USING (true)` on `profiles`.
- `get_public_profiles` is called by profile runtime, but its SQL definition and exact return contract are not currently established from the active fresh-project source set.
- The admin controller reads moderation columns and writes administrative state through separate RPCs; the exact RPC contracts, authorization checks and audit behavior must be specified independently.
- The `status` column's meaning is unclear and must not be conflated with `account_status`.

## Acceptance gate

Do not deploy this domain until the identity lifecycle, public projection, write allowlist, admin authorization, storage key model and pgTAP cross-user tests are complete. Install the baseline on a disposable clean Supabase/Postgres instance first, run pgTAP and application integration tests, then independently review the generated SQL. The new project remains intentionally schema-empty until that gate passes.

## Implemented client-side privacy hardening (2027-01-02)

- Removed the `user-profile.html` fallback that queried `profiles.select('*')` when `get_spike_view_profile` returned no row or failed. The public profile page now fails closed and renders no profile unless the protected RPC returns a profile record.
- Added `scripts/profile-public-read-fail-closed.test.js` to prevent reintroduction of a direct wildcard read and to verify the failure check occurs before profile rendering.
- This is a frontend defense-in-depth correction only. It does not replace backend authorization: the RPC must still enforce viewer/owner access, return an explicit safe projection, and be granted only to intended roles.

## Direct-read projection inventory (2027-01-02)

`FRESH_PROFILES_READ_CONTRACT.json` is generated by `scripts/build-profile-read-contract.js`. It currently records 28 direct `profiles` reads across 15 distinct column projections, with file/line evidence. It confirms there are no direct `profiles.select('*')` reads in the scanned JavaScript/HTML sources. The inventory now classifies each call site by access intent: 12 public-facing, 3 administrative, and 13 self-or-session reads; no call sites remain unclassified. It also checks for restricted role, account-status, and suspension fields in public-facing projections; none are currently requested by those 12 classified public-facing reads.

This is a static source inventory only: it does not prove that each projection is safe for every viewer, and it does not authorize a broad table SELECT policy. In particular, the public-facing reads still need to be moved behind a single approved minimal projection or a narrowly scoped RPC, with privacy filtering enforced by the database. Administrative reads need an independently enforced owner/MFA backend boundary; frontend checks are not sufficient. Self-or-session classification is based on source-file intent and must be validated against actual authenticated-user predicates and RLS during backend implementation.

Regenerate with `npm run supabase:profile-read-contract`; regression coverage is in `scripts/profile-read-contract.test.js`. Tests fail if a public-facing projection requests restricted columns or if a direct profile read is left unclassified.

## Machine-checked contract decisions (2027-01-02)

`FRESH_PROFILES_DOMAIN_CONTRACT_V1.json` now records the source-backed write boundary and application validation rules in machine-readable form. The current editor allows only `username`, `display_name`, `bio`, `website`, and `location`; privacy settings separately write `is_private`, `presence_visible`, and `message_privacy`. Identity, server-managed timestamps/SPIKE ID, and privileged moderation/verification fields are explicitly outside the self-service allowlist. The observed message privacy values and editor length/format checks are captured exactly.

A regression test now prevents the self-service allowlist from overlapping privileged, server-managed, or immutable fields; verifies the observed application validation rules; and ensures the public-read contract remains fail-closed. This does **not** assert PostgreSQL types, constraints, grants, trigger behavior, or deployment readiness. The contract intentionally remains blocked until the unresolved database and integration decisions above are completed.
