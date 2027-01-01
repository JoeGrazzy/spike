-- Owner-only, read-only preflight for approved account deletion requests.
-- This does NOT delete or mutate user data. It inventories FK dependencies
-- and Storage ownership so the secure-erasure worker can fail closed.
-- Both public.profiles and auth.users are inspected: either parent can have
-- restrictive references that independently block account erasure.
CREATE OR REPLACE FUNCTION public.spike_admin_account_deletion_preflight(p_request_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'auth', 'private', 'storage', 'pg_temp'
AS $function$
DECLARE
  v_target uuid;
  v_status text;
  v_email text;
  v_item record;
  v_count bigint;
  v_dependencies jsonb := '[]'::jsonb;
  v_blockers jsonb := '[]'::jsonb;
  v_storage_count bigint := 0;
  v_storage_owner_count bigint := 0;
  v_storage_path_count bigint := 0;
  v_storage_buckets jsonb := '[]'::jsonb;
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'Only the SPIKE owner can run account deletion preflight.';
  END IF;
  IF p_request_id IS NULL THEN
    RAISE EXCEPTION 'A deletion request ID is required.';
  END IF;

  SELECT target_user_id, status
    INTO v_target, v_status
    FROM public.spike_account_deletion_requests
   WHERE id = p_request_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Deletion request not found.'; END IF;
  IF v_status <> 'approved_for_erasure' THEN
    RAISE EXCEPTION 'Only requests approved for erasure can be preflighted.';
  END IF;

  SELECT lower(email) INTO v_email FROM auth.users WHERE id = v_target;
  IF NOT FOUND THEN RAISE EXCEPTION 'Target authentication account no longer exists.'; END IF;
  IF v_email = 'eletexjoeytex@gmail.com' THEN
    RAISE EXCEPTION 'The SPIKE owner account cannot be deleted.';
  END IF;

  -- Inspect every single-column FK referencing profiles or auth.users. Values are
  -- counted, never selected, so this routine does not expose member content.
  FOR v_item IN
    SELECT ns.nspname AS schema_name,
           rel.relname AS table_name,
           con.confrelid::regclass::text AS referenced_table,
           att.attname AS column_name,
           con.confdeltype AS delete_action
      FROM pg_constraint con
      JOIN pg_class rel ON rel.oid = con.conrelid
      JOIN pg_namespace ns ON ns.oid = rel.relnamespace
      JOIN LATERAL unnest(con.conkey) WITH ORDINALITY AS ck(attnum, ord) ON true
      JOIN LATERAL unnest(con.confkey) WITH ORDINALITY AS fk(attnum, ord) ON fk.ord = ck.ord
      JOIN pg_attribute att ON att.attrelid = rel.oid AND att.attnum = ck.attnum
     WHERE con.contype = 'f'
       AND con.confrelid IN ('public.profiles'::regclass, 'auth.users'::regclass)
       AND array_length(con.conkey, 1) = 1
     ORDER BY ns.nspname, rel.relname, att.attname
  LOOP
    EXECUTE format('SELECT count(*) FROM %I.%I WHERE %I = $1',
                   v_item.schema_name, v_item.table_name, v_item.column_name)
       INTO v_count USING v_target;
    v_dependencies := v_dependencies || jsonb_build_array(jsonb_build_object(
      'schema', v_item.schema_name,
      'table', v_item.table_name,
      'references', v_item.referenced_table,
      'column', v_item.column_name,
      'delete_action', CASE v_item.delete_action
        WHEN 'a' THEN 'no_action'
        WHEN 'r' THEN 'restrict'
        WHEN 'c' THEN 'cascade'
        WHEN 'n' THEN 'set_null'
        WHEN 'd' THEN 'set_default'
        ELSE 'unknown' END,
      'rows', v_count
    ));
    IF v_item.delete_action IN ('a','r') AND v_count > 0 THEN
      v_blockers := v_blockers || jsonb_build_array(jsonb_build_object(
        'schema', v_item.schema_name,
        'table', v_item.table_name,
        'references', v_item.referenced_table,
        'column', v_item.column_name,
        'rows', v_count,
        'reason', 'Foreign-key dependency must be resolved without losing retained records.'
      ));
    END IF;
  END LOOP;

  -- Composite foreign keys that include profiles.id or auth.users.id cannot be safely
  -- counted by the single-column query above without resolving every
  -- referenced profile key. Fail closed and identify them for manual review.
  FOR v_item IN
    SELECT ns.nspname AS schema_name,
           rel.relname AS table_name,
           con.confrelid::regclass::text AS referenced_table,
           con.conname AS constraint_name
      FROM pg_constraint con
      JOIN pg_class rel ON rel.oid = con.conrelid
      JOIN pg_namespace ns ON ns.oid = rel.relnamespace
      JOIN LATERAL unnest(con.confkey) AS fk(attnum) ON true
      JOIN pg_attribute referenced_att
        ON referenced_att.attrelid = con.confrelid
       AND referenced_att.attnum = fk.attnum
     WHERE con.contype = 'f'
       AND con.confrelid IN ('public.profiles'::regclass, 'auth.users'::regclass)
       AND array_length(con.conkey, 1) > 1
       AND referenced_att.attname = 'id'
     ORDER BY ns.nspname, rel.relname, con.conname
  LOOP
    v_blockers := v_blockers || jsonb_build_array(jsonb_build_object(
      'schema', v_item.schema_name,
      'table', v_item.table_name,
      'references', v_item.referenced_table,
      'constraint', v_item.constraint_name,
      'rows', 'unknown',
      'reason', 'Composite foreign key references profiles.id or auth.users.id; automatic row counting is not implemented, so manual dependency review is required.'
    ));
  END LOOP;

  -- Storage ownership metadata is not the only ownership signal used by the
  -- application: private chat and identity uploads are stored beneath a UUID
  -- path prefix. Count the union so rows are not double-counted when both match.
  SELECT count(*) FILTER (WHERE owner_id = v_target::text),
         count(*) FILTER (WHERE name LIKE v_target::text || '/%'),
         count(*)
    INTO v_storage_owner_count, v_storage_path_count, v_storage_count
    FROM storage.objects
   WHERE owner_id = v_target::text
      OR name LIKE v_target::text || '/%';

  SELECT coalesce(jsonb_agg(jsonb_build_object('bucket', bucket_id, 'rows', object_count)
                            ORDER BY bucket_id), '[]'::jsonb)
    INTO v_storage_buckets
    FROM (
      SELECT bucket_id, count(*) AS object_count
        FROM storage.objects
       WHERE owner_id = v_target::text
          OR name LIKE v_target::text || '/%'
       GROUP BY bucket_id
    ) bucket_counts;

  IF v_storage_count > 0 THEN
    v_blockers := v_blockers || jsonb_build_array(jsonb_build_object(
      'schema', 'storage', 'table', 'objects',
      'owner_id_rows', v_storage_owner_count,
      'user_path_prefix_rows', v_storage_path_count,
      'rows_union', v_storage_count,
      'buckets', v_storage_buckets,
      'reason', 'Storage objects matched by owner metadata or UUID path prefix must be reviewed and safely removed or reassigned before Auth deletion.'
    ));
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'request_id', p_request_id,
    'target_user_id', v_target,
    'request_status', v_status,
    'foreign_key_blockers_clear', jsonb_array_length(v_blockers) = 0,
    'blockers', v_blockers,
    'dependencies', v_dependencies,
    'storage_objects', v_storage_count,
    'storage_owner_metadata_rows', v_storage_owner_count,
    'storage_user_path_prefix_rows', v_storage_path_count,
    'storage_buckets', v_storage_buckets,
    'note', 'Read-only preflight only. Counts single-column foreign keys to public.profiles and auth.users; composite references fail closed. Non-FK references, JSON references, external systems (including Cloudinary), retention duties, and session revocation require separate review. No user, database row, session, or storage object was deleted.'
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.spike_admin_account_deletion_preflight(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.spike_admin_account_deletion_preflight(uuid) TO authenticated;
COMMENT ON FUNCTION public.spike_admin_account_deletion_preflight(uuid) IS
  'Owner/MFA guarded read-only dependency inventory for an approved account deletion request; never performs erasure.';
