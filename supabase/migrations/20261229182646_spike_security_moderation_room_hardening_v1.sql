-- SPIKE production hardening pass (2026-12-29)
-- 1) Pin every public/private SECURITY DEFINER search_path with pg_temp last.
-- 2) Add owner/MFA-guarded, append-only report review history.
-- 3) Validate room cover image URLs on the server, not only in the browser.

DO $migration$
DECLARE r record; v_path text; v_sql_path text; v_item text;
BEGIN
  FOR r IN
    SELECT p.oid,
      COALESCE((SELECT split_part(cfg.setting,'=',2)
        FROM unnest(COALESCE(p.proconfig,ARRAY[]::text[])) AS cfg(setting)
        WHERE cfg.setting LIKE 'search_path=%' LIMIT 1),'pg_catalog') AS existing_path
    FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE p.prosecdef AND n.nspname IN ('public','private')
  LOOP
    v_path:=btrim(r.existing_path);
    IF v_path IS NULL OR v_path IN ('','""') THEN v_path:='pg_catalog'; END IF;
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
$migration$;

DO $verification$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE p.prosecdef AND n.nspname IN ('public','private')
      AND NOT EXISTS (SELECT 1 FROM unnest(COALESCE(p.proconfig,ARRAY[]::text[])) cfg(setting)
        WHERE cfg.setting LIKE 'search_path=%' AND right(rtrim(split_part(cfg.setting,'=',2)),7)='pg_temp')
  ) THEN RAISE EXCEPTION 'SPIKE SECURITY DEFINER search_path verification failed'; END IF;
END
$verification$;

CREATE TABLE IF NOT EXISTS private.spike_report_review_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  report_id uuid NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  actor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  previous_status text NOT NULL CHECK (previous_status IN ('open', 'reviewing', 'resolved', 'dismissed')),
  new_status text NOT NULL CHECK (new_status IN ('open', 'reviewing', 'resolved', 'dismissed')),
  review_reason text NOT NULL CHECK (char_length(review_reason) BETWEEN 3 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS spike_report_review_events_report_created_idx
  ON private.spike_report_review_events(report_id, created_at DESC);

REVOKE ALL ON TABLE private.spike_report_review_events FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.spike_admin_review_report(
  p_report_id uuid,
  p_next_status text,
  p_review_reason text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private', 'auth', 'pg_temp'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_previous text;
  v_reason text := btrim(COALESCE(p_review_reason, ''));
BEGIN
  IF v_actor IS NULL OR NOT private.is_admin() OR NOT private.mfa_access_allowed() THEN
    RAISE EXCEPTION 'Owner access and required MFA are needed for report moderation.' USING ERRCODE = '42501';
  END IF;
  IF p_next_status IS NULL OR p_next_status NOT IN ('reviewing', 'resolved', 'dismissed') THEN
    RAISE EXCEPTION 'Invalid report decision.' USING ERRCODE = '22023';
  END IF;
  IF char_length(v_reason) < 3 OR char_length(v_reason) > 1000 THEN
    RAISE EXCEPTION 'Enter a review reason between 3 and 1000 characters.' USING ERRCODE = '22023';
  END IF;

  SELECT status INTO v_previous
    FROM public.reports
   WHERE id = p_report_id
   FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Report not found.' USING ERRCODE = 'P0002';
  END IF;
  IF v_previous NOT IN ('open', 'reviewing') OR v_previous = p_next_status THEN
    RAISE EXCEPTION 'This report is no longer available for that decision.' USING ERRCODE = '22023';
  END IF;

  UPDATE public.reports
     SET status = p_next_status,
         reviewed_by = v_actor,
         reviewed_at = now()
   WHERE id = p_report_id;

  INSERT INTO private.spike_report_review_events
    (report_id, actor_id, previous_status, new_status, review_reason)
  VALUES
    (p_report_id, v_actor, v_previous, p_next_status, v_reason);

  RETURN jsonb_build_object('ok', true, 'report_id', p_report_id,
                            'previous_status', v_previous, 'status', p_next_status);
END;
$function$;

CREATE OR REPLACE FUNCTION public.spike_admin_get_report_review_events(p_report_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private', 'auth', 'pg_temp'
AS $function$
DECLARE
  v_events jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT private.is_admin() OR NOT private.mfa_access_allowed() THEN
    RAISE EXCEPTION 'Owner access and required MFA are needed to view report history.' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.reports WHERE id = p_report_id) THEN
    RAISE EXCEPTION 'Report not found.' USING ERRCODE = 'P0002';
  END IF;

  SELECT COALESCE(
    jsonb_agg(jsonb_build_object(
      'previous_status', e.previous_status,
      'new_status', e.new_status,
      'review_reason', e.review_reason,
      'actor_id', e.actor_id,
      'created_at', e.created_at
    ) ORDER BY e.created_at DESC),
    '[]'::jsonb
  ) INTO v_events
  FROM private.spike_report_review_events e
  WHERE e.report_id = p_report_id;

  RETURN v_events;
END;
$function$;

REVOKE ALL ON FUNCTION public.spike_admin_review_report(uuid, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.spike_admin_get_report_review_events(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.spike_admin_review_report(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.spike_admin_get_report_review_events(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.spike_room_update_appearance(p_room_id uuid, p_appearance jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path TO 'pg_catalog', 'public', 'pg_temp'
AS $function$
DECLARE
  r public.rooms%ROWTYPE;
  v_cover text;
  v_host text;
BEGIN
  IF p_appearance IS NULL OR jsonb_typeof(p_appearance) <> 'object' THEN
    RAISE EXCEPTION 'Room appearance must be a JSON object.' USING ERRCODE = '22023';
  END IF;
  IF octet_length(p_appearance::text) > 8192 THEN
    RAISE EXCEPTION 'Room appearance is too large.' USING ERRCODE = '22023';
  END IF;
  IF p_appearance ? 'cover_url' THEN
    IF jsonb_typeof(p_appearance->'cover_url') NOT IN ('string', 'null') THEN
      RAISE EXCEPTION 'Room cover URL must be a string.' USING ERRCODE = '22023';
    END IF;
    v_cover := NULLIF(btrim(p_appearance->>'cover_url'), '');
    IF v_cover IS NOT NULL THEN
      IF char_length(v_cover) > 2048
         OR v_cover ~ '[[:space:][:cntrl:]]'
         OR position(chr(92) IN v_cover) > 0
         OR v_cover !~* '^https://[A-Za-z0-9.-]+(:[0-9]{1,5})?([/?#][^[:space:]]*)?$'
      THEN
        RAISE EXCEPTION 'Room cover must be a valid HTTPS image URL without credentials.' USING ERRCODE = '22023';
      END IF;
      v_host := split_part(split_part(v_cover, '/', 3), '?', 1);
      v_host := split_part(v_host, '#', 1);
      IF v_host = '' OR position('@' IN v_host) > 0 OR v_host LIKE '.%' OR v_host LIKE '%.' THEN
        RAISE EXCEPTION 'Room cover URL host is invalid.' USING ERRCODE = '22023';
      END IF;
    END IF;
  END IF;

  UPDATE public.rooms
     SET appearance = p_appearance
   WHERE id = p_room_id
   RETURNING * INTO r;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Room not found or not editable' USING ERRCODE = '42501';
  END IF;
  RETURN jsonb_build_object('appearance', r.appearance);
END;
$function$;
