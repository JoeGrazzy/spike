# SPIKE Cloudinary Ownership Contract — Follow-up

Date: 2027-01-01

## Implemented

- Cloudinary uploads now require a valid UUID user ID.
- All assets are placed under `spike/{folder}/{user UUID}`; there is no unowned-folder fallback.
- The upload result now includes Cloudinary `asset_id`, `public_id`, `resource_type`, `version`, `created_at`, and `folder` metadata in addition to existing fields.
- Regression tests cover the UUID guard, folder convention, returned identity metadata, and the rule that provider deletion credentials never enter browser code.

## Limitations

- The UUID is supplied by the caller; this client-side check is not authentication or authorization. Callers must derive it from `auth.getUser()`/the verified session.
- Current profile and cover database writes still persist image URLs rather than provider asset identifiers. Durable asset mapping remains future work requiring a carefully designed server-side endpoint/table and reconciliation of historical assets.
- No Cloudinary Admin API request, asset deletion, database migration, or production change was made.

## Follow-up — upload identity enforcement at media-routing boundary

The shared media-routing layer now independently calls Supabase `auth.getUser()` before both public Cloudinary uploads and private chat-attachment uploads. A caller-supplied `userId` must be a valid UUID and must exactly match the verified session user. Private chat uploads also require a UUID conversation ID, and their Storage path is built from the verified session user's ID rather than trusting the caller's string.

This closes an important gap left by the Cloudinary uploader's UUID syntax check: a syntactically valid UUID is not proof of authentication or ownership. The media-routing boundary now performs the actual session identity comparison before starting the provider/Storage upload. Supabase Storage RLS remains the authoritative private-object access control; this browser check is additional defense, not a replacement for RLS.

Validation: a focused regression test asserts both upload routes perform the session identity check, private paths use the verified user ID, and malformed identifiers are rejected. This is a frontend code change only; no migration, production setting, provider credential, or existing media record was changed.
