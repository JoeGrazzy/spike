# SPIKE — Fresh Supabase project status

Target project: `becydkeobeascweqagde`  
Project URL: `https://becydkeobeascweqagde.supabase.co`  
Region: `eu-west-1`  
Postgres: `17.12`  
Status at inspection: `ACTIVE_HEALTHY`

## Isolation boundary

This build targets only the fresh project above. It does not import data, users, SQL history, functions, Storage objects, secrets, or configuration from any former Supabase project. The browser config contains only the new project's URL and its publishable key. No service-role or secret key is included.

## Verified remote state at inspection

- No application migrations are recorded in the new project's migration ledger.
- No application Edge Functions are deployed.
- No application tables exist in the `public` or `private` schemas.
- No application Storage buckets were returned by the inspection.
- The Supabase-managed Auth/Storage/Realtime schemas are platform infrastructure and are not application schema imports.

## Deployment gate

**Do not run `supabase db push` yet.** The checked-in migration set is incremental and incomplete as a fresh-install baseline. The inventory records missing historical source files and quarantined no-op placeholders. The new baseline must be reconstructed from current SPIKE feature contracts, reviewed, and tested on a disposable local database before deployment.

The account-erasure Edge Function remains fail-closed and must not be advertised as permanent deletion until its executor, retention rules, storage cleanup, retry/checkpoint handling, and destructive integration tests are implemented and verified.

## Security advisor finding

Supabase reports **Leaked Password Protection Disabled** for Auth. The available connected management actions do not expose an Auth password-security setting update. Enable it in the new project's Auth security settings if the plan exposes the control, then rerun the security advisor. Do not treat the current Auth configuration as fully hardened until this warning is resolved.
