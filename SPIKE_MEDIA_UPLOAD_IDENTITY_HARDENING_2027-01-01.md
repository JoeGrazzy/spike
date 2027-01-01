# SPIKE media upload identity hardening — 2027-01-01

## Change

The shared media router now verifies the active Supabase identity immediately before starting either supported upload path:

- **Public Cloudinary upload:** requires a UUID `userId`, calls `auth.getUser()`, rejects a mismatch, and passes the verified session ID to Cloudinary.
- **Private chat attachment:** requires UUID user and conversation IDs, calls `auth.getUser()`, rejects a mismatch, and builds the Storage object path using the verified session ID.

## Why

Cloudinary's owner-folder convention and a caller-provided UUID are not authentication. A valid-looking UUID could otherwise be supplied by an arbitrary caller to label an upload as belonging to another account. This shared boundary now confirms the real Supabase session identity first.

## Security boundaries retained

- Supabase Storage RLS remains authoritative for private chat objects; client-side checks are not a substitute.
- Cloudinary remains unsigned browser upload only. No API secret or privileged deletion credential is included in browser code.
- The existing profile/cover upload paths retain their existing authentication checks.
- No database migration, production deployment, provider configuration, or user data was changed.

## Verification

- `node --check js/spike-media-routing.js`
- Focused deletion/media ownership regression suite: 10 tests passed.
- Full project script suite and project validator: recorded in the accompanying delivery summary.
