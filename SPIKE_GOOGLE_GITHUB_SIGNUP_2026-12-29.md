# SPIKE Google and GitHub account creation

## What changed
- Google and GitHub OAuth controls now sit in one shared provider section below both account panels, so they remain available from **Sign in** and **Create account**.
- First-time Google or GitHub users are created as Supabase Auth users by the same `signInWithOAuth` flow; returning users sign in through that provider.
- Both providers return to the SPIKE root callback with the existing safe `next` destination handling. OAuth PKCE callbacks remain on `index.html` and are not mistaken for password-recovery callbacks.
- Added automated tests for each provider request, callback URL, and shared placement in the registration/sign-in interface.

## Supabase setup required
The front end cannot create third-party OAuth client credentials. In the Supabase Dashboard for the SPIKE project:
1. Open **Authentication → Sign In / Providers** and enable Google and GitHub.
2. Add each provider's Client ID and Client Secret from its developer console.
3. In each provider's OAuth application, set the Supabase callback URL shown by Supabase (normally `https://veagqanfilmbchlvlpcc.supabase.co/auth/v1/callback`) as its authorized callback/redirect URI.
4. Under **Authentication → URL Configuration**, allow `https://spike.mediachat.workers.dev/` as a redirect URL. Keep the site's production URL set to `https://spike.mediachat.workers.dev`.

Provider credentials must be configured before real-world OAuth sign-up can complete. No credentials are embedded in the frontend, and no database migration is included.

## Verification
- `npm test` — 105 tests passed, including the new Google and GitHub OAuth tests.
- `npm run check` — project validation passed (69 JavaScript files, 29 HTML pages and 69 CSS files).
- Tests verify the frontend's OAuth requests and callback routing; they do not verify provider-console credentials or a live OAuth round trip.
