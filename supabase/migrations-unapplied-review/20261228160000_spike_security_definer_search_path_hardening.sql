-- SPIKE SECURITY DEFINER search_path hardening
-- Preserve each app function's existing schema search order, but make
-- pg_catalog explicit and force pg_temp to the final position. An empty
-- stored search_path (represented by \"\" in pg_proc.proconfig) is handled
-- as pg_catalog only before pg_temp is appended.
-- This changes function-local settings only; no function bodies, grants,
-- RLS policies, data, or application code are modified.

do $migration$
declare
  r record;
  v_path text;
  v_sql_path text;
  v_item text;
begin
  for r in
    select p.oid,
           coalesce(
             (select split_part(cfg.setting, '=', 2)
                from unnest(coalesce(p.proconfig, array[]::text[])) as cfg(setting)
               where cfg.setting like 'search_path=%'
               limit 1),
             'pg_catalog'
           ) as existing_path
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where p.prosecdef
       and n.nspname in ('public', 'private')
  loop
    v_path := btrim(r.existing_path);
    if v_path is null or v_path in ('', '""') then
      v_path := 'pg_catalog';
    end if;
    if length(v_path) >= 2 and left(v_path, 1) = '"' and right(v_path, 1) = '"' then
      v_path := substr(v_path, 2, length(v_path) - 2);
    end if;
    v_path := regexp_replace(v_path, '(^|,)[[:space:]]*pg_temp[[:space:]]*(,|$)', '\1', 'g');
    v_path := btrim(v_path, ' ,');
    if v_path !~ '(^|,)[[:space:]]*pg_catalog[[:space:]]*(,|$)' then
      v_path := 'pg_catalog' || case when v_path = '' then '' else ', ' || v_path end;
    end if;

    v_sql_path := '';
    foreach v_item in array string_to_array(v_path, ',') loop
      if btrim(v_item) <> '' then
        v_sql_path := v_sql_path || case when v_sql_path = '' then '' else ', ' end || format('%I', btrim(v_item));
      end if;
    end loop;
    v_sql_path := v_sql_path || ', pg_temp';
    execute format('alter function %s set search_path to %s', r.oid::regprocedure, v_sql_path);
  end loop;
end
$migration$;

-- Fail loudly if any app SECURITY DEFINER routine lacks a pinned path with
-- pg_temp as the final schema.
do $verification$
begin
  if exists (
    select 1
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where p.prosecdef
       and n.nspname in ('public', 'private')
       and not exists (
         select 1
           from unnest(coalesce(p.proconfig, array[]::text[])) as cfg(setting)
          where cfg.setting like 'search_path=%'
            and right(rtrim(split_part(cfg.setting, '=', 2)), 7) = 'pg_temp'
       )
  ) then
    raise exception 'SPIKE SECURITY DEFINER search_path verification failed';
  end if;
end
$verification$;
