# Phase 3 — security and RLS gate

Status: **requirements defined; fresh-project application security is not deployed**.

## Current fresh-project findings

- `public` and `private` contain no SPIKE application tables, so there are currently no SPIKE table policies to exercise.
- Supabase security advisor: no critical findings; one warning remains — leaked-password protection is disabled.
- Performance and health advisors returned no warnings at the time of inspection.
- No application migration or Edge Function is deployed.

## Required controls for the reconstructed baseline

1. Enable RLS on every exposed application table before granting Data API access.
2. Define per-operation SELECT/INSERT/UPDATE/DELETE policies from verified product ownership rules. Authentication alone is not authorization.
3. UPDATE policies must include both `USING` and `WITH CHECK`; corresponding SELECT policies must support intended updates.
4. Do not authorize from user-editable `raw_user_meta_data`. Store trusted roles in server-controlled app metadata or protected database records.
5. Keep owner/admin checks independent of frontend visibility; preserve owner MFA/AAL2 gates on privileged operations.
6. Default database routines to invoker security. Any unavoidable `SECURITY DEFINER` routine must live in a non-exposed schema, validate the caller, pin `search_path`, and have explicit EXECUTE grants.
7. Secure views with `security_invoker = true` where supported, or keep them inaccessible to untrusted roles.
8. Grant only required table, sequence, and function privileges. Never ship service-role/secret keys to the browser.
9. Enforce object ownership in Storage policies and validate bucket, MIME, size, and path rules.
10. Test anonymous, user A, user B, owner without MFA, owner with AAL2, and unauthenticated calls against every sensitive surface.

## Blocked release controls

- Leaked-password protection needs to be enabled in the Supabase Dashboard; no connected Auth-settings mutation action is available in this session.
- No RLS policy can be responsibly deployed until the table/column/relationship model is approved.
- No destructive account-erasure execution may be enabled. Its Edge Function explicitly remains fail-closed and its executor is not implemented.
