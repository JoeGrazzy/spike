# SPIKE fresh social relationships contract — 2027-01-02

**Status:** Source contract reviewed; SQL not approved for deployment.

## Reviewed model

`follows` is a directed edge. A SPIKE friendship is represented by two reciprocal rows, both `accepted`. A pending incoming request points from its sender to the current user; an outgoing request points from the current user to its recipient. Decline and cancellation delete only the relevant pending edge. Unfriend removes both directions.

`blocks` is directional, but safety checks are symmetric: either user's block of the other prevents connection requests and acceptance. The contract records the frontend-observed fields and the invariants that a fresh schema must enforce.

## Source-backed findings

- Frontend callsites read accepted and pending `follows` edges, paginate followers/following/mutuals, and call the friend-request RPC family.
- Retained SQL supplies reviewed argument/return evidence for the five request lifecycle RPCs and mutual-friend listing.
- The current active migration set has no base `CREATE TABLE` for `follows` or `blocks`.
- A legacy client-side unfriend fallback deletes both directions directly if its RPC fails.
- A post overflow action inserts a `blocks` row directly, while the Friends controller calls a block RPC. These write paths need one consistent authorization model.

## Security and deployment gate

Do not deploy a partial schema. Resolve exact SQL types and FK actions, uniqueness and self-edge constraints, complete RLS/grants, block/unblock RPC signatures, and the client-side write-path conflicts. Retained historical migrations are evidence only; they are not automatically promoted into the fresh baseline.

Machine-readable detail: `FRESH_SOCIAL_RELATIONSHIPS_CONTRACT_V1.json`.
