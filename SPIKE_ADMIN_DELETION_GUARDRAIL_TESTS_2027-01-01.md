# SPIKE Admin deletion guardrail verification — 2027-01-01

## Changes in this checkpoint

- Expanded `scripts/admin-account-deletion.test.js` with regression coverage for the privileged preflight's fixed `search_path`, owner-only authorization, protected SPIKE owner, count-only dependency inspection, and absence of member-content projection.
- Added a browser-workflow safety test ensuring Admin cannot call `auth.admin.deleteUser`, directly delete from `auth.users`, or claim that physical erasure succeeded. The UI must continue to report that no physical deletion has occurred.
- No production code path was changed to perform deletion. This is intentional: the live workflow has no reviewed, complete server-side erasure worker.

## Verification

- Focused deletion guardrail tests: 5 passed.
- All 88 `scripts/*.test.js` files executed individually: 346 tests passed, 0 failed, 0 cancelled, 0 skipped.
- `tests/messages-pages-smoke.mjs`: passed.
- `npm run check`: passed; 79 JavaScript files, 30 HTML pages and 86 CSS files checked.
- `node --check` passed for the Admin controller and updated deletion test.
- ZIP integrity checked after packaging.

The aggregate `npm test` command did not complete within the execution time limit in this environment. Its component test files were therefore run independently; all 346 test cases passed. The messages smoke test and project validator were run separately and passed.

## Safety and deployment status

- No live migration was applied.
- No production account or data was deleted or modified.
- The additive deletion preflight migration remains local-only until reviewed and reconciled with the live migration ledger.
- Preflight success is not proof that unlinked references, JSON references, external integrations, storage paths, sessions, or legal retention obligations are clear.
- Permanent erasure remains blocked pending a complete retention/dependency policy and a server-side, auditable, retry-safe erasure worker tested against a disposable staging account.


## Follow-up — Auth-user foreign-key coverage

A further dependency audit found that the original preflight only inventoried foreign keys targeting `public.profiles`. SPIKE migrations also define direct references to `auth.users`, including restrictive references used by moderation/security and identity-withdrawal audit records. Those can independently block Auth deletion and must not be omitted.

The read-only preflight now inventories single-column foreign keys targeting both `public.profiles` and `auth.users`, includes the referenced parent table in each dependency/blocker record, and fails closed on composite references to either parent. It still reports counts only, never member content, and does not mutate data. Non-FK/JSON/external references and retention/session policy remain outside the preflight's proof boundary.

### Updated verification

- Focused account-deletion guardrail tests: 6 passed.
- All 88 `scripts/*.test.js` files executed individually: 347 tests passed, 0 failed.
- `tests/messages-pages-smoke.mjs`: passed.
- `node scripts/validate-project.js`: passed; 79 JavaScript files, 30 HTML pages and 86 CSS files checked.
- `node --check` passed for the Admin controller and updated deletion test.
- No live migration applied; no production data changed or deleted.
