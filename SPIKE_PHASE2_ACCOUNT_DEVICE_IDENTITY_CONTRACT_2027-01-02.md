# SPIKE Phase Two — account, device and identity contract

**Status:** source contract reviewed; fresh-database implementation not present; no deployment authorised.

## Account sessions and multi-account UX

- `js/spike-account-manager.js` stores a maximum of five account labels in origin-local storage.
- Stored fields are email, display label, provider and HTTPS avatar URL. Access/refresh tokens and passwords must never be copied into this list.
- Switching an email account returns focus to the email/password form; OAuth providers start a fresh provider sign-in. Removing a saved label is local-only and must not delete the Auth account or revoke its server session.
- A saved account label is not proof of identity or authorization. Every privileged action must use the current verified Supabase session and server-side authorization.

## Android device lock

- `spike_android_device_lock.user_id` is the Auth identity and primary key; deleting the Auth user cascades the device binding.
- The table has RLS enabled and direct `anon`/`authenticated` table privileges revoked.
- `spike_register_android_device(text,text)` binds the current `auth.uid()` to one device ID; `spike_is_current_android_device(text)` checks that binding. Both functions are `SECURITY DEFINER`, pin `search_path`, revoke PUBLIC/anon execution and grant authenticated execution.
- Frontend checks run only on Android, register after authentication and periodically verify. A mismatch signs out the replaced Android session; transient verification failures intentionally do not force logout.
- Desktop and iOS are explicitly unaffected. Client-supplied device IDs are identifiers, not hardware attestation; do not describe this as cryptographic device proof.

## Identity verification documents

- `identity-documents` must remain private. Uploads are JPG, PNG or PDF, maximum 10 MiB, under a user-specific path with a random filename and `upsert:false`.
- Submission goes through `spike_submit_identity_verification`; client code must not directly approve/reject requests.
- Admin previews use five-minute signed URLs. Never make the bucket public or expose service credentials.
- If submission fails after upload, the client attempts to remove the unsubmitted object. This cleanup path must be tested against bucket policy and must not permit deletion of submitted evidence.
- Identity verification status is distinct from a paid subscription badge.

## Account erasure boundaries

- Self-service deletion is a separate user-initiated, three-working-day scheduled path with cancellation before execution.
- Administrator immediate deletion is a separate privileged path from User Management and must not inherit the self-service delay.
- The existing `spike-account-erasure` Edge Function is deliberately fail-closed (`EXECUTION_ENABLED = false`) and has no destructive executor. Keep it that way until every FK, retention, shared-resource, Storage, session-revocation and retry gate is proven on disposable accounts.
- Financial/accounting evidence, report and moderation audit evidence, shared conversations/rooms and identity-verification records require the retention/anonymisation/reassignment rules in `SPIKE_ACCOUNT_ERASURE_RETENTION_POLICY_2027-01-01.md`.
- Never claim permanent deletion from a review approval or a queued request. Auth deletion must be last, after all dependencies and storage objects are verified.

## Fresh-project implementation gaps

The source archive contains a device-lock migration and frontend callsites, but the fresh Supabase project has not been populated with the application schema. The exact deployed definitions for the account deletion request/preflight workflow are not fully represented by migration source in this archive. Therefore no guessed replacement SQL is generated and no migration is applied here.

## Release gates

1. Recover/reconcile complete account lifecycle DDL and exact RPC signatures against the fresh project baseline.
2. Verify RLS, grants and function bodies for device registration, identity submission, owner/admin actions and account erasure.
3. Test account-label storage contains no tokens/passwords and account switching always reauthenticates.
4. Test Android replacement, multi-tab behavior, transient offline failure, and non-Android non-interference.
5. Test identity document type/size/path restrictions, private reads, signed-link expiry and failed-submission cleanup.
6. Test self-service three-working-day schedule/cancel and separate administrator immediate deletion on disposable accounts, including partial failure/retry and final no-PII verification.
7. Do not include leaked-password protection or Cloudflare secret/environment verification in this task list, per project scope.
