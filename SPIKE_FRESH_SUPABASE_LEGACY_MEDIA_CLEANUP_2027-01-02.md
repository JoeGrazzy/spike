# SPIKE fresh Supabase and legacy media cleanup — 2027-01-02

## Current browser backend

The checked-in browser configuration points only to the fresh SPIKE Supabase project (`becydkeobeascweqagde`). The browser uses its publishable key; no service-role key belongs in the client bundle.

## Legacy profile media isolation

- The Feed composer reads the signed-in user's `profiles.avatar_path` row from the fresh project only.
- The shared menu/header reads `profiles.avatar_path` and no longer falls back to Auth `user_metadata.avatar_url` or `user_metadata.picture`.
- Saved-account records no longer store avatar URLs. Existing `spike.saved-accounts.v1` records are sanitized when read, removing legacy avatar URL fields from local storage.
- If a fresh-project profile photo is unavailable, the UI uses initials rather than showing a previous project's image.

## Historical SQL handling

Historical migrations and quarantined migration evidence remain in their designated source folders. They are not active Supabase CLI migrations and must not be moved into `supabase/migrations` or blindly replayed. They are retained as engineering evidence until a complete, reviewed fresh-install baseline replaces them. The six known historical source gaps and fresh-install readiness gate remain unresolved; this package does not claim a clean-install deployment is ready.

## Verification boundary

Static tests and project validation verify source behaviour. They do not deploy the website, verify Cloudflare runtime settings, or prove authenticated browser flows against every page.
