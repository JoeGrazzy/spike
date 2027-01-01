# SPIKE account deletion implementation report — 2027-01-01

## Scope completed in this package

- Added owner-only Admin UI to inspect the latest deletion request for a `deletion_pending` account.
- Added explicit approve and cancel decisions using the existing `spike_admin_review_account_deletion` RPC.
- Approval is deliberately described as approval for secure-erasure review, not as completed deletion.
- Added an additive, read-only SQL preflight function: `public.spike_admin_account_deletion_preflight(uuid)`.
- The preflight requires `private.is_admin()`, requires an `approved_for_erasure` request, protects the SPIKE owner account, counts profile foreign-key dependencies, counts Storage objects owned by the target, and returns blockers without reading member content or changing data.
- Added automated regression tests and registered the new migration version in the local project validator.

## Verified live database findings

The linked live project contains the existing request, read, and review RPCs. The review RPC's `approve` branch only marks the request `approved_for_erasure`; it explicitly reports that no authentication, storage, or database records have been physically deleted.

The live schema has `RESTRICT` foreign keys from these tables/columns to `public.profiles`:

- `private.spike_coin_purchase_lots.user_id`
- `public.conversations.created_by`
- `public.referrals.referrer_id`
- `public.reports.reporter_id`
- `public.rooms.owner_id`
- `public.spike_purchase_events.actor_id`
- `public.spike_purchase_orders.reviewed_by`
- `public.spike_purchase_orders.user_id`
- `public.spike_verified_subscriptions.user_id`
- `public.wallet_ledger.user_id`

Other foreign keys use CASCADE or SET NULL. There are also UUID reference columns without foreign-key constraints; the metadata-only preflight cannot prove those are safe. Storage object ownership is a separate Auth deletion blocker.

## Important safety boundary

No account was deleted. No live database migration was applied. The new migration is included locally but is not yet present in the live migration ledger, so the new preflight button will not work against production until this migration is reviewed and applied.

This package does **not** claim to provide permanent erasure yet. A production erasure worker still needs a complete table-by-table policy for content, conversations, rooms, referrals, reports, moderation/audit events, financial records, subscriptions, wallets, purchase lots, and Storage. Financial and legally retained records must be preserved or pseudonymised according to an explicit retention policy; simply cascading or nulling every relationship would risk destroying accounting evidence or orphaning application data.

Before enabling physical deletion, complete these steps:

1. Recover and reconcile the original historical deletion migration SQL (the source archive currently contains no-op placeholders for those already-applied versions).
2. Audit every user-ID reference, including non-FK columns, JSON payloads, object paths, and external integrations.
3. Agree a retention/anonymisation policy for financial, moderation, reporting, and message records.
4. Build a server-side Edge Function using a server-only secret; never expose the service-role/secret key in browser code.
5. Test the entire workflow against a disposable test account in a staging project, including Storage ownership, restrictive FKs, session revocation, retries, and partial-failure recovery.
6. Only then deploy the worker and enable the final irreversible action.

## Verification

- `npm test`: 338 tests passed, 0 failed; Messages page smoke tests passed.
- `npm run check`: passed; 78 JavaScript files, 30 HTML pages, and 84 CSS files checked.
- `node --check` passed for the changed controller, test, and validator files.
- ZIP integrity is checked separately after packaging.
