-- Replace the Admin deletion-review path with an immediate, fail-closed delete.
-- A target is only eligible when Auth can cascade-delete every remaining row and
-- no user-owned Storage or Cloudinary object would be left behind.

CREATE OR REPLACE FUNCTION public.spike_admin_immediate_erasure_preflight(p_target_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private', 'auth', 'storage', 'pg_temp'
AS $function$
DECLARE
  v_email text;
  v_status text;
  v_fk record;
  v_rows bigint;
  v_storage_rows bigint := 0;
  v_external_media integer := 0;
  v_blockers jsonb := '[]'::jsonb;
  v_pending_cleared boolean := false;
BEGIN
  IF auth.uid() IS NULL OR NOT private.is_admin() THEN
    RAISE EXCEPTION 'owner_admin_required' USING errcode = '42501';
  END IF;
  IF p_target_user_id IS NULL THEN
    RAISE EXCEPTION 'target_user_required' USING errcode = '22023';
  END IF;

  SELECT lower(u.email), p.account_status
    INTO v_email, v_status
    FROM auth.users u JOIN public.profiles p ON p.id = u.id
   WHERE u.id = p_target_user_id
   FOR UPDATE OF p;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'target_account_not_found' USING errcode = 'P0002';
  END IF;
  IF v_email = 'eletexjoeytex@gmail.com' THEN
    RAISE EXCEPTION 'owner_account_protected' USING errcode = '42501';
  END IF;

  -- Retire the old review state before checking blockers. A blocked immediate
  -- delete therefore never strands the account in deletion_pending.
  IF v_status = 'deletion_pending' THEN
    DELETE FROM public.spike_account_deletion_requests
     WHERE target_user_id = p_target_user_id;
    DELETE FROM public.spike_admin_action_events
     WHERE target_user_id = p_target_user_id
       AND action = 'account_deletion_requested';
    UPDATE public.profiles
       SET account_status = 'active', updated_at = now()
     WHERE id = p_target_user_id AND account_status = 'deletion_pending';
    v_pending_cleared := true;
  END IF;

  IF EXISTS (
    SELECT 1 FROM private.spike_account_erasure_holds h
     WHERE h.target_user_id = p_target_user_id
       AND h.released_at IS NULL AND h.review_at >= now()
  ) THEN
    v_blockers := v_blockers || jsonb_build_array(jsonb_build_object('kind','active_erasure_hold'));
  END IF;

  -- Any remaining NO ACTION / RESTRICT FK is a real data dependency. Do not
  -- delete financial, audit, report, or shared-resource rows by guessing.
  FOR v_fk IN
    SELECT c.conrelid, c.confrelid, c.conname,
           n.nspname AS child_schema, t.relname AS child_table,
           a.attname AS child_column, cardinality(c.conkey) AS key_count
      FROM pg_constraint c
      JOIN pg_class t ON t.oid = c.conrelid
      JOIN pg_namespace n ON n.oid = t.relnamespace
      LEFT JOIN unnest(c.conkey) WITH ORDINALITY k(attnum, ord) ON k.ord = 1
      LEFT JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = k.attnum
     WHERE c.contype = 'f'
       AND c.conrelid <> 'auth.users'::regclass
       AND c.confrelid IN ('auth.users'::regclass, 'public.profiles'::regclass)
       AND c.confdeltype IN ('a','r')
  LOOP
    IF v_fk.key_count <> 1 OR v_fk.child_column IS NULL THEN
      v_blockers := v_blockers || jsonb_build_array(jsonb_build_object(
        'kind','unsupported_foreign_key','table',v_fk.child_schema||'.'||v_fk.child_table,
        'constraint',v_fk.conname
      ));
      CONTINUE;
    END IF;
    EXECUTE format('SELECT count(*) FROM %I.%I WHERE %I = $1',
      v_fk.child_schema, v_fk.child_table, v_fk.child_column)
      INTO v_rows USING p_target_user_id;
    IF v_rows > 0 THEN
      v_blockers := v_blockers || jsonb_build_array(jsonb_build_object(
        'kind','database_reference','table',v_fk.child_schema||'.'||v_fk.child_table,
        'constraint',v_fk.conname,'rows',v_rows
      ));
    END IF;
  END LOOP;

  SELECT count(*) INTO v_storage_rows
    FROM storage.objects o WHERE o.owner_id::text = p_target_user_id::text;
  IF v_storage_rows > 0 THEN
    v_blockers := v_blockers || jsonb_build_array(jsonb_build_object(
      'kind','storage_objects','rows',v_storage_rows
    ));
  END IF;

  -- SPIKE profile media is hosted by Cloudinary. This workflow does not have a
  -- Cloudinary delete credential, so it must block rather than orphan media.
  SELECT count(*) INTO v_external_media
    FROM public.profiles p
   WHERE p.id = p_target_user_id
     AND (coalesce(p.avatar_path,'') ILIKE '%res.cloudinary.com/%'
       OR coalesce(p.cover_path,'') ILIKE '%res.cloudinary.com/%');
  IF v_external_media > 0 THEN
    v_blockers := v_blockers || jsonb_build_array(jsonb_build_object('kind','external_media_cleanup_unavailable'));
  END IF;

  RETURN jsonb_build_object(
    'target_user_id', p_target_user_id,
    'target_exists', true,
    'pending_review_cleared', v_pending_cleared,
    'database_blockers', v_blockers,
    'safe_to_delete', jsonb_array_length(v_blockers) = 0,
    'permanent_erasure', false,
    'message', CASE WHEN jsonb_array_length(v_blockers) = 0
      THEN 'Ready for immediate Auth deletion; no review state was created.'
      ELSE 'Immediate deletion is blocked; the account remains active and no user data was erased.' END
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.spike_admin_immediate_erasure_preflight(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.spike_admin_immediate_erasure_preflight(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.spike_record_account_erasure_receipt(
  p_erasure_reference uuid,
  p_requested_at timestamptz,
  p_completed_at timestamptz,
  p_phase_evidence jsonb
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'private', 'pg_temp'
AS $function$
BEGIN
  IF current_setting('request.jwt.claim.role', true) IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'service_role_required' USING errcode = '42501';
  END IF;
  IF p_erasure_reference IS NULL OR p_requested_at IS NULL OR p_completed_at IS NULL
     OR jsonb_typeof(p_phase_evidence) <> 'object' THEN
    RAISE EXCEPTION 'valid_privacy_safe_receipt_required' USING errcode = '22023';
  END IF;
  INSERT INTO private.spike_account_erasure_receipts(
    erasure_reference, outcome, requested_at, completed_at, phase_evidence
  ) VALUES (p_erasure_reference, 'completed', p_requested_at, p_completed_at, p_phase_evidence);
  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public.spike_record_account_erasure_receipt(uuid,timestamptz,timestamptz,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.spike_record_account_erasure_receipt(uuid,timestamptz,timestamptz,jsonb) TO service_role;
