-- Remove previously deployed SPIKE voice/video calling backend objects.
-- This is the latest migration so a future update cannot restore the call schema.
do $$
declare
  job record;
  item record;
begin
  if to_regclass('cron.job') is not null then
    for job in execute 'select jobid from cron.job where jobname ilike ''%call%''' loop
      execute 'select cron.unschedule($1)' using job.jobid;
    end loop;
  end if;

  if to_regclass('realtime.messages') is not null then
    for item in
      select policyname from pg_policies
      where schemaname = 'realtime' and tablename = 'messages'
        and policyname ilike '%call%'
    loop
      execute format('drop policy if exists %I on realtime.messages', item.policyname);
    end loop;
  end if;

  drop table if exists public.spike_call_sessions cascade;

  delete from public.notifications where type = 'missed_call';
  alter table public.notifications drop constraint if exists notifications_type_check;
  alter table public.notifications
    add constraint notifications_type_check
    check (type = any (array[
      'follow_request'::text,
      'friend_request'::text,
      'follow_accepted'::text,
      'like'::text,
      'comment'::text,
      'mention'::text,
      'message'::text,
      'room_invite'::text,
      'wallet'::text,
      'system'::text,
      'announcement'::text
    ]));

  for item in
    select p.oid::regprocedure as signature
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'private')
      and p.proname ilike '%call%'
  loop
    execute format('drop function if exists %s cascade', item.signature);
  end loop;
end $$;
