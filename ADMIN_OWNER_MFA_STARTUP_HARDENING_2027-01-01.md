# SPIKE admin owner/MFA startup hardening — 2027-01-01

## Scope
- Retained the existing single-owner authorization model: the configured owner email, an active `profiles.role = admin` profile, and server-side `private.is_admin()` checks remain required.
- Added an independent MFA assurance check inside `spike-admin-controller.js` before admin event handlers are bound or dashboard data loading begins. If the session requires AAL2 and is not at AAL2, the controller redirects to the existing MFA challenge and stops initialization.
- Kept the global page guard and database authorization as independent layers; this is defense in depth, not a replacement for RLS/RPC checks.
- Retained the null-button fix: click targets are captured before asynchronous dialogs and optional controls are null-checked.

## Verification
- `npm test`: 335 tests passed; Messages pages smoke tests passed.
- `npm run check`: passed (78 JavaScript files, 30 HTML pages, 84 CSS files).
- Added regression tests for independent controller MFA verification and for preventing dashboard initialization before owner/MFA checks.

## Deployment status
Source package only. No live deployment, live Supabase permission change, or live-browser verification was performed. The existing owner-only security boundary is intentionally preserved; generic admin accounts are not granted platform-wide owner privileges.
