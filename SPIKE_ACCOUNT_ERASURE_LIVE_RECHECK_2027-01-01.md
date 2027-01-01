# SPIKE account-erasure live recheck — 1 January 2027

This read-only recheck was made after the supplied ZIP was assembled. It corrects the live-backend status in `SPIKE_ACCOUNT_ERASURE_LIVE_BACKEND_AUDIT_2027-01-01.md` without changing the ZIP source or production.

## What changed since the ZIP snapshot

The live Supabase migration history now contains these additional workflow migrations:

- `20270101202958_spike_account_erasure_workflow_foundation_v1`
- `20270101203020_spike_account_erasure_enqueue_rpc_v1`
- `20270101203236_spike_account_erasure_preflight_v1`
- `20270101203257_spike_account_erasure_preflight_status_guard_v2`
- `20270101203618_spike_self_service_account_erasure_request_v1`

The database has private erasure job, hold, and receipt tables. Owner/MFA guarded routines include `spike_admin_account_erasure_preflight(uuid)` and `spike_admin_enqueue_account_erasure(uuid)`. The self-service request routine records a pending request and explicitly returns `permanent_erasure=false`.

## What those changes do not do

- The preflight routine is read-only. It reports `safe_to_erase=false` and `permanent_erasure=false`; it does not clear any dependency.
- The enqueue routine inserts or returns an idempotent job row, checks approval, owner protection, and active holds, and returns `permanent_erasure=false`. It does not process the job or erase an account.
- The live Edge Function list still contains only `metered-turn-credentials` and `send-web-push`. There is no account-erasure worker.
- The active job schema has a `storage_manifest` field, but no deployed trusted manifest builder or worker was found. A manifest field alone does not prove ownership or remove objects.
- The 35 profile and 44 Auth foreign-key references remain. Enqueueing a job does not resolve restrictive references or define all retention/reassignment actions.

Therefore the earlier statement “no permanent-deletion RPC” remains accurate if read as “no RPC that performs permanent deletion”; the earlier statement that the erasure foundation is wholly absent is stale. Production erasure remains unimplemented and unavailable for end-to-end testing.

## Local verification

The supplied source snapshot passes `npm test` (358 tests, including the Messages page smoke test) and `npm run check` (78 JavaScript files, 30 HTML pages, 84 CSS files). These are local checks; they do not verify the new live migrations, invoke the live owner RPCs, or test account cleanup.

No production records, policies, functions, migrations, Auth identities, or Storage objects were changed during this recheck. The uploaded ZIP remains untouched.
