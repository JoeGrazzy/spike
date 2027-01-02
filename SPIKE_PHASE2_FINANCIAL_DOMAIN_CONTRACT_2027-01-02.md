# SPIKE Financial Domain Contract — 2027-01-02

**Status: source contract only; not deployable SQL.**

## Scope
Wallet accounts and ledger, SP Coin purchases, verified subscriptions, room gifts, creator earnings, withdrawal intake, identity verification intake, and owner review.

## Frontend contract evidence

| Resource | Observed fields / arguments | Evidence |
|---|---|---|
| `wallet_accounts` | `user_id`, `currency`, `available_balance`, `pending_balance`, `updated_at` | `spike-wallet-readonly.js:50`; admin and room reads |
| `wallet_ledger` | `id`, `entry_type`, `amount`, `currency`, `reference`, `description`, `status`, `created_at` | `spike-wallet-readonly.js:51` |
| `spike_verified_subscriptions` | `plan_sku`, `status`, `starts_at`, `valid_until`, `updated_at` | purchase flow and admin reads |
| `spike_my_creator_earnings` | no arguments; earnings totals, entries, gift aggregates | wallet and withdrawal UI |
| `spike_submit_withdrawal_request` | `p_amount_ngn`, `p_payout_details`, `p_user_note` | `spike-financial-requests.js:32` |
| `spike_user_get_request_status` | no arguments; withdrawal and identity status | `spike-financial-requests.js:9` |
| `spike_send_room_gift` | room, recipient, gift and idempotency key | `spike-room-features.js:87` |

## Security and integrity requirements

- The wallet frontend is read-only. All balance and ledger mutations belong in trusted server-side transactions.
- Ledger entries must be append-only, attributable, idempotent and atomically coupled to balance changes.
- Prevent negative available balances under concurrent spending.
- Do not trust client-supplied identity, amounts, gift value, currency, or settlement state.
- Gift settlement must atomically account for sender debit, recipient/creator credit, fees and reversals.
- Withdrawal intake must reserve eligible funds atomically; payout details require restricted storage and access.
- Admin approval and payment-reference handling must be owner-only, audited, unique and replay-safe.
- Verified subscription and profile badge projection must update in one transaction after approved payment.
- Identity documents require private storage and strict user/reviewer authorization.

## Existing SQL evidence

- `20261119081130_spike_verified_purchase_badge_activation_v1.sql` contains an admin approval flow with purchase-row locking, coin credit/ledger insertion and verified subscription activation.
- `20261119095028_spike_financial_request_review_history_v1.sql` contains owner-only financial request listing and review-event projection.
- `20261118230538_secure_purchase_event_reads_and_index_purchase_foreign_keys.sql` secures purchase event reads and adds purchase foreign-key indexes.

These files are evidence for individual operations, **not proof of a complete fresh-install financial schema**.

## Remaining gates

Typed table definitions, complete RPC implementations, exact numeric/currency constraints, ledger immutability, RLS/grants, private payout/identity handling, and concurrency/replay/isolation tests remain necessary before deployment. Payment-provider reconciliation and payout execution are not inferred from the frontend intake.

**Deployment decision: NO-GO.** No migration was applied and no remote database state was changed during this pass.
