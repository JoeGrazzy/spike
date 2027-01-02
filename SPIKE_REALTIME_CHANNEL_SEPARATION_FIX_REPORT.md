> **Historical record only:** This document describes an earlier backend environment. Its project identity, remote migration state, deployment claims, and live-catalog observations are not configuration or evidence for a newly provisioned Supabase project. Re-verify every requirement against the fresh project before deployment.

> **Current networking policy (28 December 2026):** historical notes below may describe STUN-only or TURN-relay configurations. They are superseded. The active call engine uses direct peer-to-peer ICE only, with no STUN, TURN, relay, or automatic fallback.

# SPIKE Realtime Channel Separation — V9

## Inspected baseline
`SPIKE_COMPACT_CALL_END_TOAST_PATCHED.zip` was extracted and inspected before edits. The source archive passed ZIP integrity validation.

## Confirmed issues
- The DM thread mixed private typing Broadcast with Postgres Changes on the same private topic.
- Production logs showed repeated private-topic authorization failures. Production table-level SELECT policies already restricted call sessions to participants and messages/conversation membership to conversation members.

## Changes
- DM Postgres Changes now use `spike-dm-db:<conversation-id>` and rely on existing table RLS.
- Typing uses a separate private `spike-dm-typing:<conversation-id>` Broadcast topic with conversation-membership-scoped SELECT and INSERT policies.
- Removed obsolete private call-event and old DM-topic policies. Private SDP/ICE signaling remains unchanged.

## Production Supabase
Migration `20261124044627_spike_realtime_postgres_changes_channel_separation_v1` was applied and recorded in project `[historical project name redacted]` (`[historical project reference redacted]`). The two new typing policies were verified; obsolete topic policies were absent. The relevant four tables were confirmed in `supabase_realtime` publication.

## Tests
- `npm test`: 31 passed, 0 failed.
- `npm run check`: passed (62 JS, 28 HTML, 61 CSS).
- ZIP integrity: checked after packaging.

## Not claimed
The updated frontend has not been deployed to Cloudflare. A fresh two-account browser/device test is still required. STUN-only ICE can still fail on restrictive NAT/mobile networks without TURN.
