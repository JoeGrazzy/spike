# Unapplied / unreconciled migration sources

Files in this directory are intentionally outside `supabase/migrations/` so the Supabase CLI cannot apply them as part of an ordinary `db push`.

They are retained as source evidence and must not be moved back into the active migration directory until the exact production migration history and schema effects have been reviewed.

- `20261124110000_*`: its notification constraint effect is already present in the live schema, but this version is absent from the live migration ledger. Do not replay it merely to align history.
- `20261228120000_*`: unsafe historical calling cleanup. Its broad `ILIKE '%call%'` function match also matches the legitimate `*_caller` presence helpers. Never apply this source as written.
- `20261228160000_*`: local-only search-path hardening. The live catalog already satisfies the intended pinned-path condition; do not replay it to repair migration history.
- `20270101180000_*`: account-deletion preflight migration, intentionally not applied to production. It is retained for a separately reviewed future decision.

Do not use `supabase migration repair` or fabricate replacement SQL to conceal missing history. Six production-applied migration sources remain unavailable in this archive; see `SPIKE_BACKEND_MIGRATION_RECONCILIATION_2026-12-29.md`.
