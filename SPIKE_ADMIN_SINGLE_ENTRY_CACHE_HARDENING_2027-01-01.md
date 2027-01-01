# SPIKE Admin single-entry cache hardening — 2027-01-01

## Finding
The latest release archive contains exactly one admin HTML entrypoint (`admin.html`), not a second legacy admin HTML page. The page is titled “SPIKE — Admin Control Centre” and contains the rebuilt workspace navigation. The Owner shield and Supabase guard both intentionally route to and protect this entrypoint.

## Change
The Cloudflare Worker now sends `Cache-Control: no-store, no-cache, must-revalidate, max-age=0`, `Pragma: no-cache`, and `Expires: 0` for `/admin.html`. This prevents browsers and intermediary caches from continuing to display an older copy of the admin document after a release. Security headers and upstream response status/body are preserved.

## Safety
- Kept `admin.html` as the single authoritative admin entrypoint.
- Kept the Owner shield navigation and Supabase client-side guard.
- Kept database authorization and all admin modules unchanged.
- No backend migration or production deployment was performed.
- Cloudinary and the six missing historical migrations remain excluded as requested.

## Verification
- Worker security tests: 6 passed.
- Full project test suite: 359 passed; messaging page smoke tests passed.
- Project validation: 79 JavaScript files, 30 HTML pages and 86 CSS files checked successfully.
- Archive inspection found one admin HTML entrypoint.
