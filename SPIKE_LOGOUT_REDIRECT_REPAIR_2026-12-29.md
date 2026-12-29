# SPIKE Logout Redirect Repair
Date: 29 December 2026

## Reported symptom
After logout, the browser remained on the Feed shell and displayed the raw Supabase error `Auth session missing!` instead of returning to the sign-in page.

## Changes
1. Added a protected-page `SIGNED_OUT` listener to the shared Supabase guard. A local sign-out, revoked session, or sign-out from another tab now replaces the protected document with `/?signed_out=1`.
2. Updated Feed startup to check the persisted session before calling `auth.getUser()`. A missing session routes to the sign-in landing rather than rendering the SDK's raw missing-session error in the Feed.
3. Added a targeted catch for Supabase `AuthSessionMissingError` and equivalent missing-session messages during Feed startup.
4. Updated the Cloudflare Worker to serve the sign-in document for intentional logout/explicit-login routes with `no-store` and `no-cache` headers, preventing a cached page from being reused for the logout landing.
5. Added regression tests for Worker logout routing, normal launcher routing, protected-page sign-out handling and Feed session preflight.

## Verification
- Automated test suite: **205 passed, 0 failed**.
- Messaging page smoke test: **passed**.
- Project validator: **passed** (73 JavaScript files, 30 HTML pages, 80 CSS files, local references, Worker configuration and migration consistency).

## Release gates still requiring external verification
- Deploy this archive to the Cloudflare Worker/static assets project.
- Test logout on the user's Android browser with a real authenticated session.
- Test logout from Feed, Profile and Settings; test session expiry and sign-out from another tab.
- Confirm the deployed root route shows the login form and that signing in again reaches Feed.

No production deployment, Supabase migration, RLS change, or authentication bypass was performed. Source-level tests cannot prove live-device behaviour; do not mark production verification complete until those release gates pass.
