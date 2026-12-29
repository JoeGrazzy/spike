-- Repair legacy SECURITY DEFINER search_path settings and preserve schema order.
-- Each schema identifier is quoted separately; the path itself is not one identifier.
DO $repair$
DECLARE r record; v_path text; v_sql_path text; v_item text;
BEGIN
 FOR r IN
  SELECT p.oid,(SELECT split_part(cfg.setting,'=',2) FROM unnest(COALESCE(p.proconfig,ARRAY[]::text[])) cfg(setting)
   WHERE cfg.setting LIKE 'search_path=%' LIMIT 1) current_path
  FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE p.prosecdef AND n.nspname IN ('public','private')
 LOOP
  v_path:=COALESCE(r.current_path,'pg_catalog');
  IF length(v_path)>=2 AND left(v_path,1)='"' AND right(v_path,1)='"' THEN
   v_path:=substr(v_path,2,length(v_path)-2);
  END IF;
  v_path:=regexp_replace(v_path,'(^|,)[[:space:]]*pg_temp[[:space:]]*(,|$)','\1','g');
  v_path:=btrim(v_path,' ,');
  IF v_path !~ '(^|,)[[:space:]]*pg_catalog[[:space:]]*(,|$)' THEN
   v_path:='pg_catalog'||CASE WHEN v_path='' THEN '' ELSE ', '||v_path END;
  END IF;
  v_sql_path:='';
  FOREACH v_item IN ARRAY string_to_array(v_path,',') LOOP
   IF btrim(v_item)<>'' THEN
    v_sql_path:=v_sql_path||CASE WHEN v_sql_path='' THEN '' ELSE ', ' END||format('%I',btrim(v_item));
   END IF;
  END LOOP;
  v_sql_path:=v_sql_path||', pg_temp';
  EXECUTE format('ALTER FUNCTION %s SET search_path TO %s',r.oid::regprocedure,v_sql_path);
 END LOOP;
END
$repair$;
