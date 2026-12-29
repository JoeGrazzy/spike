# SPIKE Authentication Architecture — 29 December 2026

## Canonical authentication pages

SPIKE now uses three dedicated entry and password-recovery pages:

- `index.html` — sign-in, account creation, OAuth entry, and the post-authentication destination.
- `password_reset.html` — password-recovery email request, neutral inbox confirmation, and controlled resend.
- `recovery_password.html` — recovery-link verification, new-password validation, one-time password update, and return to sign-in.

`mfa.html` remains as a separate second-factor challenge page. It is not a duplicate sign-in or password-recovery page and must remain available for accounts with MFA enabled.

## Ownership boundaries

- `js/spike-auth.js` owns sign-in, registration, OAuth and safe post-auth routing only.
- `js/spike-password-request.js` owns recovery email requests, input validation, resend throttling and request feedback.
- `js/spike-recovery-password.js` owns recovery callback verification, recovery-session authorization, password validation and the single password update.
- `css/spike-password-request.css` and `css/spike-recovery-password.css` style the two dedicated recovery pages independently.

The old embedded recovery panel was removed from `index.html`, and its old page-only stylesheet was removed. The old `reset-password.html` file was removed.

## Backward compatibility

Existing Supabase redirect allowlists and already-issued recovery emails may still point to `/reset-password.html`. A Cloudflare Pages redirect now forwards that legacy path to `/recovery_password.html` while preserving callback query parameters. New recovery requests now send Supabase directly to `/recovery_password.html`, which must be present in the Supabase Auth Redirect URLs allowlist. The legacy `/reset-password.html` redirect remains only for recovery emails issued before this change; it can be retired after those links expire.

## Security and behaviour

- Generic OAuth PKCE `code` values are not interpreted as recovery callbacks on `index.html`.
- Explicitly typed recovery callbacks that reach the entry page are forwarded to `recovery_password.html`.
- Recovery page does not show the password form until the recovery callback establishes a verified user session.
- An ordinary signed-in session or a forged session-storage marker cannot authorize a password update.
- The current user is checked again before `updateUser({ password })`.
- Password and confirmation requirements are validated before submit; duplicate submissions are blocked.
- A successful update signs out the local recovery session and returns to the sign-in page with a success message.
- Recovery requests display neutral inbox guidance and do not reveal whether an account exists.
- No database migration, Supabase project setting change, or production deployment was performed as part of this source rebuild.

## Verification performed

- `npm test` — 100 tests passed, including recovery request to the canonical callback URL, callback routing, token verification, invalid-link handling, single-update behaviour and the existing messages smoke tests.
- `npm run check` — passed. JavaScript syntax, local references, duplicate IDs, duplicate includes, CSS references, Worker configuration and the known migration baseline were checked.
- Browser-based live Supabase email delivery and authenticated device testing still require a deployed environment and a real recovery email.
