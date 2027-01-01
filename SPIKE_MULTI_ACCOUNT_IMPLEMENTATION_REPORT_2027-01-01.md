# SPIKE Multi-Account Manager — Implementation Report

**Date:** 1 January 2027  
**Source baseline:** `SPIKE_ACCOUNT_ERASURE_FAIL_CLOSED_SOURCE_UPDATE_2027-01-01.zip`  
**Scope:** Add account-management flow around the existing Supabase Auth client without replacing SPIKE's authentication, MFA, RLS, or session guard.

## Implemented in source

- Added a device-local saved-account manager with a hard limit of five account labels.
- Stores only email, display name, provider name, and an HTTPS avatar URL. It does not store passwords, Supabase sessions, access tokens, refresh tokens, or user IDs.
- Saves/updates a label after successful password sign-in, signup, or when an existing session is seen on the entry page.
- Adds a saved-account list to the sign-in page. Email accounts prefill the email field; Google/GitHub accounts start the existing OAuth flow with `prompt=select_account`.
- Adds a **Switch / add account** action to the existing logout confirmation dialog. It signs out the current local session first, then opens the explicit account-management sign-in route.
- Adds a Worker route rule so `/?manage_accounts=1` opens the sign-in document directly with no-store cache headers rather than entering the normal session launcher.
- Adds a remove action that removes only the saved local label. It does not delete or unlink the SPIKE account.
- Adds responsive styling for the saved-account list and logout dialog actions.

## Important behaviour and security boundary

This first implementation is a **secure account picker with re-authentication on switching**, not simultaneous five-session storage. SPIKE currently has one shared Supabase client/session per browser origin. Copying several refresh tokens into a parallel local store would increase token exposure and create cross-account isolation risks. This implementation therefore ends the active local session before switching and asks the user to authenticate again. Google/GitHub account selection is delegated to the provider chooser.

Account labels are convenience metadata, not proof of identity. Selecting an email account only prefills the email field; the user must still provide their password. Selecting Google/GitHub opens the provider chooser; the user must choose the intended identity and complete authentication/MFA. Matching email addresses never trigger automatic account linking or merging.

## Verification

- Focused account-manager, OAuth, logout and session-launch tests: passed.
- Full `npm test`: **367 passed, 0 failed**; messaging-page smoke test passed.
- `npm run check`: passed; 79 JavaScript files, 30 HTML pages and 86 CSS files checked. Local references, Worker configuration and checked-in migration manifest are consistent.
- ZIP integrity check: performed on the delivered archive.

These are source-level automated checks. They do not prove real Google/GitHub OAuth completion, provider credentials, live redirect allow-list settings, MFA flows on a physical Android device, or production deployment.

## Remaining release gates

1. Confirm Google and GitHub are enabled in the live Supabase Auth provider settings and that their client IDs/secrets are valid. No provider secrets were read or changed.
2. Confirm the exact production OAuth callback and app redirect URLs are allow-listed in Supabase Auth and registered with Google/GitHub.
3. Test a real Google account, a real GitHub account, two distinct accounts from the same provider, email/password accounts, MFA, session expiry, account removal, and logout-all behaviour on Android Chrome and desktop.
4. Review whether a future native app build should use platform secure storage for multiple independent refresh-token sessions. Do not emulate that by copying refresh tokens into browser localStorage.
5. Deploy only after the live OAuth and device tests pass and the user explicitly approves deployment.

## Production changes

None. No live Supabase schema, Auth provider settings, OAuth secrets, production users, sessions, Storage objects, or deployed Worker assets were changed by this implementation pass.
