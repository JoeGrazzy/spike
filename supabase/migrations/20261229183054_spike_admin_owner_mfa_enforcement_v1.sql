-- Apply the opt-in MFA requirement centrally to all SPIKE owner/admin guards.
-- Owners without a verified MFA factor retain the existing opt-in behavior;
-- owners who enrolled a factor must present an AAL2 session.
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'auth', 'private', 'pg_temp'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users u
    JOIN public.profiles p ON p.id=u.id
    WHERE u.id=(SELECT auth.uid())
      AND lower(u.email)='eletexjoeytex@gmail.com'
      AND p.role='admin'
      AND p.account_status='active'
  ) AND private.mfa_access_allowed();
$function$;
