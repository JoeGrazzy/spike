# SPIKE SECURITY DEFINER audit — 2026-12-28

## Scope and method

Read-only inspection of the connected Supabase project's PostgreSQL catalog, function definitions, grants, schema privileges, and current Security Advisor findings. No live database objects, grants, policies, or data were changed during this audit.

## Results

- **51** `SECURITY DEFINER` functions exist in the `public` schema.
- **49** of those are executable by `authenticated`; **0** are executable by `anon`.
- **26** callable `spike_admin_*` routines contain an explicit `private.is_admin()` owner check. No authenticated-callable `spike_admin_*` routine was found without that guard.
- The owner check itself binds the caller to `auth.uid()`, requires the matching auth email to be the configured SPIKE owner, requires `profiles.role = 'admin'`, and requires an active account.
- The other callable functions are user-scoped by `auth.uid()`, delegate to a guarded helper, or return active public catalog data. Examples checked include friend-request operations, own purchase/earnings reads, device registration, identity verification submission, and room gifting. The room-gift private helper checks `auth.uid()` and verifies room membership, recipient eligibility, and wallet balance.
- Authenticated and anonymous roles cannot `CREATE` objects in `public`. This materially reduces the risk from the nine friend-related functions whose existing `search_path` was only `public`.
- Twenty Security Advisor `rls_enabled_no_policy` findings concern internal tables. The audited set had no SELECT/INSERT/UPDATE table privileges for `authenticated` or SELECT privilege for `anon`; with RLS enabled and no policies, direct API access is denied. These are intentional deny-by-default internal tables, not evidence of a data leak.

## Findings and disposition

### 1. Security Advisor warning: authenticated users can execute SECURITY DEFINER functions

**Disposition: reviewed; no blanket EXECUTE revocation recommended.** The app intentionally exposes user-facing RPCs and owner-only administration RPCs. Revoking EXECUTE from all authenticated users would break expected application features. The admin RPCs checked enforce `private.is_admin()` inside the privileged function body, while user operations bind their work to the caller's authenticated identity. The Security Advisor warning is therefore a review prompt, not proof that each RPC is exploitable.

### 2. Function search_path hardening

**Disposition: migration prepared; not applied to production.** The catalog showed 95 app-owned `SECURITY DEFINER` routines in `public` and `private`; none had `pg_temp` explicitly at the end of its function-local search path. Nine public RPCs used only `search_path=public`. The additive migration `20261228160000_spike_security_definer_search_path_hardening.sql` preserves each routine's existing schema order, explicitly includes `pg_catalog`, moves any existing `pg_temp` entry to the final position, and safely handles the one routine whose stored setting is the empty path (`search_path=\"\"`). It SQL-quotes the complete setting value and verifies that all app `SECURITY DEFINER` routines retain a function-local path with `pg_temp` last.

### 3. Internal tables flagged for RLS without policies

**Disposition: no policy added.** These tables are internal ledgers, moderation events, verification requests, presence, and financial records. Direct authenticated/anonymous table privileges are absent in the live catalog, so adding broad policies would weaken rather than improve the boundary. Access should continue through narrowly scoped, reviewed RPCs.

## Production boundary

This is a source/catalog audit and a prepared migration, not a production patch. The migration must be applied through the normal reviewed Supabase migration process, then verified against the live catalog and application smoke tests. No live changes were made in this task.

## Remaining checks

- Confirm the project's PostgREST exposed-schema configuration in the Supabase Dashboard; the database session did not expose a readable `pgrst.db_schemas` setting.
- The connected project currently has no development branches. A staging database test therefore remains pending; creating a branch may incur charges and requires cost approval if Supabase requests it.
- After applying the migration in staging, verify all 95 app `SECURITY DEFINER` routines have explicit `pg_temp` last.
- Exercise owner and non-owner accounts against admin RPCs in a staging environment.
- Keep password-leak protection and the broader Security Advisor findings as separate platform-hardening tasks.


## Later production verification — 1 January 2027

The original local-only migration source is retained under `supabase/migrations-unapplied-review/` because its version is absent from the live migration ledger. The live catalog has since been independently verified to satisfy the pinned `pg_catalog`-first, `pg_temp`-last invariant. Do not replay the archived migration to repair history. A separate live migration, `20270101182130_spike_storage_private_helper_execute_least_privilege_v1`, removed inherited PUBLIC execution from three private Storage path helpers while preserving authenticated execution.
