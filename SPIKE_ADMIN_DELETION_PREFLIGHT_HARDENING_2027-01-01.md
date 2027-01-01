# SPIKE Admin deletion preflight hardening — 2027-01-01

## Change

The read-only account-deletion preflight now fails closed when it finds a composite foreign-key constraint that references `public.profiles.id`.

Previously, the automated dependency inventory counted only single-column foreign keys. A composite foreign key could therefore have been omitted from the displayed dependency list, potentially making the result look clearer than the inspection actually was.

The preflight now enumerates composite constraints that include `profiles.id` and adds an explicit blocker with the schema, table, constraint name, and an `unknown` row count. It does not attempt unsafe or incomplete counting, and it does not delete or mutate data.

## Verification

- Focused account-deletion tests: 3 passed.
- Project validator: passed (79 JavaScript files, 30 HTML pages, 86 CSS files).
- Full test suite: pending final run.
- Live SQL execution and live migration application: not performed.

## Safety boundary

This remains a read-only preflight, not an erasure implementation. A clear result still does not prove that non-FK references, JSON payloads, external integrations, retention duties, sessions, or all Storage paths are safe. No user account was deleted and no live migration was applied.
