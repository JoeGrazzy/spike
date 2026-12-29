-- SPIKE DM security hardening patch
-- Reviewed against the live project schema on 2026-12-28.
-- Apply through the Supabase SQL Editor / reviewed migration process.
-- This file is intentionally NOT auto-applied by the frontend package.

begin;

-- A block must stop new messages in an existing direct conversation too.
-- Group conversations retain their existing behavior; the rule is limited to
-- conversations whose kind is exactly 'direct'.
drop policy if exists messages_blocked_direct_pair_insert on public.messages;
create policy messages_blocked_direct_pair_insert
on public.messages
as restrictive
for insert
to authenticated
with check (
  not exists (
    select 1
    from public.conversations c
    join public.conversation_members peer
      on peer.conversation_id = c.id
    where c.id = messages.conversation_id
      and c.kind = 'direct'
      and peer.user_id <> (select auth.uid())
      and private.is_blocked((select auth.uid()), peer.user_id)
  )
);

-- Reporters may submit reports, but must not be able to set moderation state
-- or impersonate a reviewer at insert time. RLS continues to enforce
-- reporter_id = auth.uid() and status = 'open'.
revoke insert on table public.reports from authenticated;
revoke insert (id, reporter_id, target_type, target_id, reason, details,
               status, reviewed_by, reviewed_at, created_at)
  on table public.reports from authenticated;
grant insert (reporter_id, target_type, target_id, reason, details)
  on table public.reports to authenticated;

-- Fail closed if the intended privilege boundary was not established.
do $verification$
begin
  if has_table_privilege('authenticated', 'public.reports', 'INSERT') then
    raise exception 'Security patch verification failed: reports table-level INSERT remains';
  end if;
  if has_column_privilege('authenticated', 'public.reports', 'status', 'INSERT')
     or has_column_privilege('authenticated', 'public.reports', 'reviewed_by', 'INSERT')
     or has_column_privilege('authenticated', 'public.reports', 'reviewed_at', 'INSERT') then
    raise exception 'Security patch verification failed: moderation columns remain insertable';
  end if;
  if not has_column_privilege('authenticated', 'public.reports', 'reporter_id', 'INSERT')
     or not has_column_privilege('authenticated', 'public.reports', 'target_type', 'INSERT')
     or not has_column_privilege('authenticated', 'public.reports', 'target_id', 'INSERT')
     or not has_column_privilege('authenticated', 'public.reports', 'reason', 'INSERT')
     or not has_column_privilege('authenticated', 'public.reports', 'details', 'INSERT') then
    raise exception 'Security patch verification failed: report submission columns are missing';
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'messages'
      and policyname = 'messages_blocked_direct_pair_insert'
      and permissive = 'RESTRICTIVE'
      and cmd = 'INSERT'
  ) then
    raise exception 'Security patch verification failed: restrictive blocked-DM policy missing';
  end if;
end;
$verification$;

commit;
