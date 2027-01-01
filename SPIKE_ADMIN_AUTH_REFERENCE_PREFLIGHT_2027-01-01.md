# SPIKE account-deletion preflight — Auth reference coverage

## Finding

The prior read-only deletion preflight inventoried foreign keys targeting `public.profiles`, but SPIKE also has direct foreign keys targeting `auth.users`. Restrictive references can block Auth deletion independently of profile deletion. Relevant migrations include security/moderation actor records and identity-withdrawal review audit records.

## Implemented

- Extend the existing owner/MFA-guarded, read-only preflight to inspect single-column foreign keys targeting both `public.profiles` and `auth.users`.
- Include the referenced parent table in dependency and blocker metadata.
- Fail closed for composite foreign keys referencing either parent.
- Keep counts-only output and preserve the no-erasure boundary.
- Add regression coverage for both parent tables and composite-reference handling.

## Verification

- 6 focused deletion tests passed.
- 88 test files, 347 tests passed individually; 0 failures.
- Messages-page smoke test passed.
- Project validation passed: 79 JavaScript files, 30 HTML pages, 86 CSS files.
- JavaScript syntax checks passed.

## Limitations / deployment

This remains a preflight, not a deletion worker. Non-FK references, JSON references, object paths, external systems, retention obligations, and session revocation still require separate audit and policy. The migration remains local-only and must be reviewed/reconciled against the live migration ledger before deployment. No production account or data was modified or deleted.
