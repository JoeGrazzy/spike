# SPIKE profile identity foundation — 2027-01-02

## Applied

- Restored `public.profiles` with the 22 columns currently selected by the authenticated profile runtime and adjacent account/admin surfaces.
- Added the immutable `profiles.id -> auth.users.id` relationship and cascading deletion.
- Added a trusted `auth.users` after-insert trigger. It creates a profile idempotently and copies only the allowlisted display name from user metadata; role, account status, verification and suspension fields are server defaults.
- Backfilled the existing Auth identity (one row verified at deployment).
- Enabled RLS and added own-row SELECT/UPDATE policies. No direct anonymous profile reads or client INSERT/DELETE grants are exposed.
- Added a case-insensitive unique username index, format/length/state constraints, and indexes for profile status and the suspension issuer foreign key.
- Added server-side protection against client changes to role, verification, account status, SPIKE ID and suspension fields.
- Added database-managed `updated_at`.

## Verification performed

- `public.profiles` exists and contains all 22 expected columns.
- One existing Auth user has one matching profile row.
- RLS is enabled; exactly two owner policies are present.
- Signup and update triggers are installed.
- Case-insensitive username uniqueness index exists.
- PostgREST schema reload was requested.

## Explicit remaining scope

This restores the signed-in user's own profile data path. Public profile lookup and its privacy/follow/block gates (`get_spike_view_profile`, `get_public_profiles`, `can_view_spike_profile`, etc.) are not fabricated or granted blanket read access here. Username bootstrap remains unset until the user chooses one. SPIKE IDs are server-generated as `SP-` plus 12 uppercase hexadecimal characters; the UI normalizes this to `SPK-` for display.
