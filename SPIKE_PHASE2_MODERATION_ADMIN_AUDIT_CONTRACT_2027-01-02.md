# SPIKE Phase Two — Moderation, reports and admin audit contract

## Result

Source reconciliation is complete for the moderation/report workflow, but this domain is **not implementation-complete** and is not approved for deployment. The supplied active migrations include owner/MFA-gated report review and append-only review-event logic, but do not include the base `public.reports` table or a verified `spike_submit_abuse_report` implementation.

## Verified frontend evidence

- `js/spike-social-connections.js` submits profile reports through `spike_submit_abuse_report` with `p_source`, `p_source_id`, `p_subject_user_id`, `p_category`, and `p_details`.
- `js/spike-social-actions.js` still inserts post reports directly into `reports`.
- `js/spike-messages.js` still inserts message reports directly into `reports`.
- `js/spike-admin-controller.js` reads the report queue and calls `spike_admin_review_report` and `spike_admin_get_report_review_events`.
- Migration `20261229182646_spike_security_moderation_room_hardening_v1.sql` defines private append-only review history and owner/MFA-gated review/read RPCs. It locks the report row before changing status and records the transition in the same transaction.

## Required invariants

1. Reporter identity must come from `auth.uid()`.
2. Target kind, target existence, category and report payload must be validated server-side.
3. Duplicate reporting must be idempotent and must not leak another user's report details.
4. Reporter access is limited to their own submission/status; only authorized admins can inspect the queue.
5. Every review transition must be owner-authorized, MFA-verified, row-locked and audited atomically.
6. Review history must remain private and append-only to application roles.
7. All profile, post and message report entry points must use one secured submission RPC; direct client inserts are not acceptable in the final implementation.

## Remaining deployment blockers

- No supplied active migration defines `public.reports`.
- No supplied SQL defines or verifies `spike_submit_abuse_report`.
- Two client paths still write reports directly.
- The fresh remote project currently has zero reports/review tables, report policies and report RPCs.

No remote changes were made. Do not deploy the review migration in isolation: it references `public.reports` and cannot establish a complete fresh-install baseline by itself.

## Validation run

- Moderation contract tests: 3 passed.
- Full Node test suite: 437 passed, 0 failed.
- Messages page smoke test: passed.
- Project validation: passed (80 JavaScript files, 30 HTML pages, 86 CSS files).
- Read-only Supabase inspection: reports table 0; private review-event table 0; report policies 0; report RPCs 0.

The passing local checks validate source structure and guardrails only; they do not override the remote NO-GO result.
