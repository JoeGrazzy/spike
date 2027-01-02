# SPIKE Admin immediate deletion — 2 January 2027

The Admin account detail action invokes an immediate, synchronous server-side delete. It does not create or approve a deletion review. It requires an active owner profile, AAL2/MFA session, and the exact target username typed for confirmation.

The server runs a database preflight before calling the Supabase Auth Admin delete endpoint. It restores a previously `deletion_pending` profile to `active` and removes only its old request marker, then blocks deletion when an active erasure hold, a restrictive database reference, Supabase Storage object, or Cloudinary profile image remains. A blocked attempt leaves the account active and returns the exact database blocker list. A successful Auth delete cascades the database rows and records a privacy-safe receipt without the target user ID.

The implementation deliberately does not guess how to erase retained financial records, audit history, reports, shared room/conversation ownership, or external media. Those dependencies block immediate deletion until their specific retention or reassignment paths are resolved. Supabase access tokens already issued before Auth deletion remain valid until expiry; refresh sessions are removed with the Auth user.

## Files

- `js/spike-admin-controller.js` — direct delete action and exact username confirmation.
- `supabase/functions/spike-account-erasure/index.ts` — owner/MFA authorization, preflight, Auth deletion, and privacy-safe receipt.
- `supabase/migrations/20270102000941_spike_admin_immediate_erasure_v1.sql` — immediate preflight and service-only receipt RPC, aligned to the production migration version.
- `scripts/account-erasure-execution-gate.test.js` and Admin deletion tests — local regression contracts.

## Verification status

The migration and JWT-protected Edge Function are deployed to the production Supabase project. The production Admin frontend source is updated locally; the repository's Cloudflare setup deploys through its Git integration, so the site still needs this source update pushed to `JoeGrazzy/spike`. The full end-to-end success path still requires a disposable owner account at AAL2/MFA; static/unit tests cannot claim that verification.
