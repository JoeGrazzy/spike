# SPIKE fresh messaging contract — Phase Two

Status: **SOURCE CONTRACT REVIEWED — SQL NOT APPROVED**

This contract records the frontend-observed data model and security requirements for direct/group conversations and live-room chat. It is not a migration and does not claim that inferred fields are deployable SQL.

## Direct and group messaging

- `conversations` stores the conversation kind, title and activity timestamp.
- `conversation_members` binds users to conversations and stores each member's read cursor.
- `messages` stores sender, body, reply, private attachment metadata, edit/delete state and creation time.
- `message_reactions` stores each user's reaction to a message.
- Inbox and thread access must be membership-scoped. Message history pagination uses the stable `(created_at, id)` cursor.

## Live-room chat

Room chat is a distinct lifecycle from direct/group messaging. `rooms`, `room_members` and `room_messages` must enforce active membership, room status and `chat_enabled`. Room reply targets must remain within the same room.

## RPC and client-write observations

The machine-readable JSON records exact frontend-observed RPC argument names and only the return information the callers actually consume. Where the full argument or return contract is not proven, it is explicitly marked as not inferred. Direct client writes to read receipts, reactions and soft-delete timestamps require narrowly scoped grants and matching RLS policies.

## Security and deployment gate

All exposed tables require RLS. Conversation data must be member-only; sender identity comes from `auth.uid()`; privileged functions require fixed `search_path`, revoked PUBLIC execute and narrowly granted roles. The `chat-attachments` bucket remains private and object access must prove conversation membership. Realtime publication and private Broadcast authorization are separate checks.

The fresh Supabase project was rechecked read-only: **0** matching messaging/room tables, **0** matching RPCs, **0** matching policies and **0** relevant Realtime publication entries. No remote schema or settings were changed.

Deployment remains blocked until the complete SQL types, constraints, grants, RLS policies, RPC bodies, Storage policies and Realtime configuration are reviewed and tested.
