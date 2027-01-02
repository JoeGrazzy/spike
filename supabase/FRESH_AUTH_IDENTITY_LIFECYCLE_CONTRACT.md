# Fresh Auth → Profile Identity Lifecycle Contract

Status: **source contract reviewed; SQL not approved**.

## Verified frontend behavior

- Password signup trims and lowercases the email, requires a password of at least eight characters, and sends only `display_name` in signup user metadata.
- The signup client does not directly insert a profile in this flow.
- After signup, the UI reads `profiles.spike_id` using the returned Auth user's ID.
- The current UI requires an immediate session and displays an error if signup returns no session. This is a frontend expectation, not proof of the correct project email-confirmation setting.
- The profile contract requires `profiles.id` to be the immutable Auth identity key.

Evidence: `js/spike-auth.js` lines 251–252 and 299–311.

## Required trusted behavior

1. Profile creation must occur transactionally with Auth signup or through an equivalently trusted server-side flow.
2. `profiles.id` must equal `auth.users.id`; clients cannot choose or mutate it.
3. Signup metadata must be allowlisted. In particular, role, account status, verification, suspension and other privileged attributes must never be copied from user-controlled metadata.
4. SPIKE ID generation and username initialization must be server-controlled and collision-safe. Their exact algorithms remain unresolved and are not invented here.
5. A failed profile creation must not leave a partially provisioned identity. Retry behavior must be idempotent or conflict-safe.
6. Database-managed timestamps and profile constraints must be defined in the approved schema contract.

## Deletion lifecycle boundary

Self-service deletion and administrator deletion are separate flows. Self-service requests are scheduled after three working days and can be cancelled before execution. The administrator User Management path is immediate. The deletion executor and destructive integration tests are not approved by this contract and must not be enabled as part of the fresh baseline without their own reviewed implementation.

## Explicitly unresolved

SQL types, trigger/function signatures, OAuth parity, username bootstrap, SPIKE ID format, email-confirmation configuration, idempotent retry strategy, deletion queue schema and executor behavior remain unresolved. No migration is generated from this document.

## Exit condition

Do not deploy until the trusted signup/profile-creation path is implemented, tested for password and OAuth signup, tested for duplicate/retry/failure cases, and reviewed for privilege escalation and cross-user isolation.
