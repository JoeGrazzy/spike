# Phase 4 — Supabase service provisioning gate

Status: **not deployed; service contracts mapped for the fresh project**.

| Service | Source requirement | Current state | Release requirement |
|---|---|---|---|
| Auth | Email/password, session lifecycle, recovery, MFA/AAL2, owner controls | Supabase-managed Auth is present; no SPIKE profile schema/configuration deployed | Confirm redirects, email delivery, password security, MFA and profile lifecycle |
| Storage | `avatars`, `chat-attachments`, `identity-documents`, `post-media` | No application buckets returned by inspection | Create private/public bucket strategy, MIME/size limits, ownership policies and cleanup tests |
| Edge Functions | `send-web-push`, `spike-account-erasure` | Both source functions exist; none deployed | Deploy only after required tables/RPCs/secrets and runtime tests exist |
| Realtime | messaging, presence, private DM typing and room updates | No application publication/policies configured | Configure publication and private channel authorization from reviewed table contracts |
| Secrets | Push signing material and server-only service credential | No application secrets configured | Add via Supabase secret manager; never commit values |

The account-erasure function is intentionally non-destructive and returns blocked/not-implemented states. It must not be deployed as a working deletion feature until its database preflight, retention design, object cleanup, retries, and destructive tests are complete.
