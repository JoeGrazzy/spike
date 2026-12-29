# SPIKE release verification — 29 December 2026

## Release scope

This archive carries forward the approved SPIKE Admin Centre Option C implementation and the Android/authentication/lifecycle repairs, together with the latest platform cleanup and live Supabase hardening migrations.

## Admin Centre

- Six primary sections: Dashboard, User Management, Finance Centre, Gifts & Rewards, Moderation, and Security & Audit.
- Admin Tools entry remains in the Feed header only and is owner-only.
- Audit CSV export includes only loaded records, caps at 250, neutralizes spreadsheet formula prefixes and revokes its temporary object URL.
- Report decisions require a review reason and call owner/MFA-guarded server RPCs; the review history is persisted in a private table and displayed in report details.
- Finance workflows and their server-side checks remain intact.

## Automated verification

- `npm test`: **265 tests passed, 0 failed**.
- Messaging page smoke test: **passed**.
- `npm run check`: **passed** — 75 JavaScript files, 30 HTML pages and 82 CSS files checked.
- Database-side room cover URL validation checks: **passed** for unsafe schemes, plain HTTP and credential-bearing URLs; valid HTTPS reached the expected no-room result.
- Live Supabase catalog: **99/99** public/private SECURITY DEFINER functions have `pg_catalog` first and `pg_temp` last.
- Live Supabase warning-level performance and health checks: **no findings returned**.

## Supabase changes and residual warnings

- Live migrations applied: search-path/report/room hardening, two idempotent search-path repair passes, and centralized owner MFA enforcement. The initial search-path serialization issue was caught and repaired; final catalog verification is clean.
- Leaked-password protection remains disabled as explicitly requested.
- The Supabase security linter continues to flag 51 authenticated-executable SECURITY DEFINER RPCs. Catalog review found owner guards, caller-identity scoping, public read-only catalog functions and wrappers around separately guarded functions; grants were not blindly revoked.
- Migration history remains unreconciled: 109 live versions versus 106 local files. Six live-only migrations have no recovered SQL source; three local historical migrations are absent from live history. See `SPIKE_BACKEND_MIGRATION_RECONCILIATION_2026-12-29.md` before any future schema push.

## Verification boundary

Automated source tests and live database catalog checks do not substitute for an authenticated owner MFA/browser test, physical Android device testing, real payment settlement verification or frontend production deployment. No production frontend deployment or real financial transaction was performed in this pass.
