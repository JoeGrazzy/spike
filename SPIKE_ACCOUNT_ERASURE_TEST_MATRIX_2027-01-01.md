# SPIKE account-erasure verification matrix — 1 January 2027

| Required scenario | Local automated coverage | Isolated end-to-end status | Release gate |
|---|---|---|---|
| Missing/invalid caller JWT | Worker contract inspection only | NOT RUN | Test invalid, expired and forged JWTs against isolated Edge Function |
| Wrong owner identity | Worker contract inspection only | NOT RUN | Test non-owner, mismatched configured owner UUID/email |
| Inactive/missing owner profile | Worker contract inspection only | NOT RUN | Test missing, inactive and non-admin owner profiles |
| MFA/AAL2 failure | Worker contract inspection only | NOT RUN | Test AAL1, absent factor, unverified factor and verified AAL2 |
| Owner/self-target protection | Worker contract inspection only | NOT RUN | Verify owner target is denied by Edge Function and database preflight |
| Approval requirement | Worker contract inspection only | NOT RUN | Test pending, cancelled and approved requests |
| Legal/operational holds | Worker contract inspection only | NOT RUN | Test active, expired, released and review-due holds |
| Restrictive FK blockers | Catalog matrix + static inventory test | NOT RUN | Create disposable financial/audit/report/identity FK rows and verify block or anonymisation |
| Shared conversations | Policy matrix only | NOT RUN | Verify membership detach and preservation of other participants/messages |
| Shared rooms and ownership transfer | Policy matrix only | NOT RUN | Verify successor consent, host transfer, archive and no loss of other members' content |
| All five Storage buckets | Local ownership-manifest tests cover all five bucket names and exact references | NOT RUN | Upload disposable owned/unowned objects and verify Storage API removals only for exact target-owned objects |
| Unknown/unindexed Storage object | Local helper rejects missing/mismatched ownership/reference | NOT RUN | Seed unknown metadata and prove whole phase fails closed |
| Concurrency | Existing database enqueue is idempotent by request; no worker lock tested | NOT RUN | Race two workers against one job and prove a single lease/phase executor |
| Retry after transient failure | Local adapter test verifies failed Storage batch is not checkpointed | NOT RUN | Inject failure after each durable phase and resume same job |
| Partial failure | Storage adapter unit test only | NOT RUN | Fail after storage, database, Auth request and receipt stages; verify no duplicate side effects |
| Financial evidence retention | Retention policy and live FK inventory | NOT RUN | Verify amounts/references/timestamps retained, PII scrubbed, pending payout blocks |
| Auth identity removal last | Worker intentionally has no deletion path | NOT RUN | Prove Auth delete occurs only after every DB/Storage checkpoint is complete |
| Privacy-safe completion receipt | Live receipt schema inventoried; no finaliser implemented | NOT RUN | Verify no target/actor UUID, email, phone, IP, document path or free-text PII remains |
| Owner-session Admin smoke | Existing script is present | NOT RUN — credentials unavailable | Run with valid configured owner JWT at AAL2 |

## Current executable local tests

- `npm test`: 362 passed, 0 failed (includes Messages page smoke test).
- `npm run check`: passed.
- `npm run smoke:owner-session`: not run; owner environment variables are unavailable.

No isolated disposable Supabase environment or erasure endpoint was available. No end-to-end test is represented as passed.
