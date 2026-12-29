# SPIKE Authentication Single-Screen Rebuild — 2026-12-29

## What changed
- Rebuilt the `index.html` account-entry markup as a single centered SPIKE access surface.
- Removed the old split promotional/brand panel, signal illustration, and feature-preview strip.
- Replaced the previous signature stylesheet with a new compact layout and responsive styling.
- Removed the scrollable account-card behavior; the page uses a viewport-bounded layout with no internal card scrolling.
- Preserved existing login, registration, provider sign-in, password visibility, password strength/requirements, welcome modal, and legal-link hooks.
- Kept the password reset request link at `/password_reset.html` and preserved explicit Supabase recovery callback routing to `/recovery_password.html`.
- Updated entry design tests to validate the new structure and retained authentication hooks.

## Verification
- `npm test`: 102 tests passed; messaging page smoke tests passed.
- `npm run check`: passed; 69 JavaScript files, 29 HTML pages, and 69 CSS files checked.
- Password request and recovery page source files were not modified in this rebuild.

## Scope / deployment
- This is a source-code rebuild package. It has not been deployed to Cloudflare.
- No database migrations or staging branch were created or applied.
- Browser/device visual QA and live Supabase sign-in/recovery transactions still require a deployed or locally served browser session.
