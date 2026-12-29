# SPIKE Mobile Startup / Black Screen Hardening — 2026-12-29

## Scope
Hardened the root launch experience for small-screen Android browsers and startup asset failures. This is a defensive repair based on the reported symptom (black screen immediately on opening, reproduced on both Airtel and Wi-Fi); the exact device-side exception remains unconfirmed because no Console/Network capture was supplied.

## Changes
- Added critical inline first-paint styling to `launch.html`, so the launch card and safe sign-in link remain visible if the external launcher stylesheet fails.
- Added a startup failsafe to the root launcher. It reports uncaught startup errors, unhandled promise rejections and failed resources, and exposes a sign-in fallback if the launcher script does not execute.
- Added `window.__SPIKE_LAUNCH_STARTED__` at the beginning of the launch controller so the failsafe can distinguish a missing/failed script from a running one.
- Added a legacy `100vh` viewport fallback before `svh`/`dvh`, and allow vertical scrolling on short viewports.
- Added regression tests for inline fallback styling, failed-script recovery and short-screen viewport behavior.

## Preserved
- Cloudflare Worker routing and root session-check flow.
- Supabase-only authentication and existing session/MFA checks.
- Existing login, OAuth callback, sign-out and password recovery routes.
- Existing push notification and messaging implementation.
- No database migrations, no RLS changes, no Firebase, no secrets changed.

## Validation
- `npm test`: 199 tests passed, 0 failed; message-page smoke tests passed.
- `npm run check`: passed; 73 JavaScript files, 30 HTML pages and 79 CSS files checked.
- This is static and automated validation. No physical Android handset, live Chrome remote-debugging session or production deployment was available in this task, so device-level rendering is not claimed as verified.

## Deployment
Upload the complete ZIP to the existing `JoeGrazzy/spike` repository and deploy using the existing Cloudflare project configuration (`/`, no build command, `npx wrangler deploy`). Keep existing Supabase configuration and secrets unchanged.
