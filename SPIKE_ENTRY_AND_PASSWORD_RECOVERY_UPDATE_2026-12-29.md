# SPIKE entry and password recovery update — 2026-12-29

## Entry page
- Replaced the stacked legacy entry stylesheets with one standalone `css/spike-entry-v2.css` design system.
- Preserved the existing sign-in, registration, password visibility, Google/GitHub sign-in, password-strength, welcome-modal and theme-switcher hooks used by the authentication controller.
- Kept the entry experience to one viewport with responsive desktop and mobile layouts and reduced-motion support.
- Removed the three obsolete entry-only stylesheets that were no longer referenced.

## Password recovery routing
- The sign-in page's **Forgot password?** link opens `/password_reset.html`.
- `password_reset.html` requests the email using Supabase `resetPasswordForEmail` with `redirectTo` set to the current site's `/recovery_password.html` URL.
- `recovery_password.html` remains the dedicated page for verifying the recovery callback and saving the new password.
- The recovery page's retry link returns to `/password_reset.html`.
- The legacy `/reset-password.html` route continues to redirect to `/recovery_password.html` through `_redirects`.

## Required Supabase configuration
In Supabase **Authentication → URL Configuration**:
- Keep the **Site URL** as `https://spike.mediachat.workers.dev`.
- Add `https://spike.mediachat.workers.dev/recovery_password.html` to the **Redirect URLs** allowlist.

The source code cannot change the Supabase dashboard allowlist. If the exact URL is not allowlisted, Supabase will reject the recovery request.

## Verification
- `npm test`: 101 tests passed, 0 failed.
- The tests include the password request redirect target, recovery callback verification, recovery-only password update, and preserved authentication hooks.
- The ZIP archive must still be integrity-checked after packaging.

This is a source-package update. It has not been deployed to the live Cloudflare Worker.
