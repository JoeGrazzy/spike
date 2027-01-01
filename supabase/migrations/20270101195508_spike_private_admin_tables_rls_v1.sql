-- SPIKE private Admin data boundary hardening.
-- These tables are accessed only through owner/MFA-guarded SECURITY DEFINER RPCs.
-- Keep direct client access disabled: RLS is enabled with no client policies.
-- The RPCs are owned by postgres and tables are not FORCE ROW LEVEL SECURITY,
-- so the guarded functions retain their existing access while anon/authenticated
-- callers receive no direct table privileges and no policy-based access.

DO $preflight$
DECLARE
  v_table text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY['spike_user_activity', 'spike_report_review_events'] LOOP
    IF to_regclass(format('private.%I', v_table)) IS NULL THEN
      RAISE EXCEPTION 'Required private Admin table private.% is missing; refusing partial RLS hardening', v_table;
    END IF;
  END LOOP;
END
$preflight$;

REVOKE ALL ON TABLE
  private.spike_user_activity,
  private.spike_report_review_events
FROM PUBLIC, anon, authenticated;

ALTER TABLE private.spike_user_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.spike_report_review_events ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE private.spike_user_activity IS
  'Private Admin activity data. Direct client access is denied; use owner/MFA-guarded Admin RPCs.';
COMMENT ON TABLE private.spike_report_review_events IS
  'Append-only private moderation audit history. Direct client access is denied; use owner/MFA-guarded Admin RPCs.';

DO $verify$
BEGIN
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'private.spike_user_activity'::regclass) THEN
    RAISE EXCEPTION 'RLS verification failed for private.spike_user_activity';
  END IF;
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'private.spike_report_review_events'::regclass) THEN
    RAISE EXCEPTION 'RLS verification failed for private.spike_report_review_events';
  END IF;
  IF has_table_privilege('anon', 'private.spike_user_activity', 'SELECT')
     OR has_table_privilege('authenticated', 'private.spike_user_activity', 'SELECT')
     OR has_table_privilege('anon', 'private.spike_report_review_events', 'SELECT')
     OR has_table_privilege('authenticated', 'private.spike_report_review_events', 'SELECT') THEN
    RAISE EXCEPTION 'Private Admin table client privilege verification failed';
  END IF;
END
$verify$;
