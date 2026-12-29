# SPIKE — Independent silent session startup

## What changed
- The Cloudflare Worker now serves `launch.html` for `/` and ordinary `/index.html` requests.
- `launch.html` is a separate, branded startup document; it does not include the sign-in or registration interface.
- `js/spike-session-launch.js` creates the same Supabase browser client and checks the persisted session before choosing a destination.
- A valid session goes directly to `feed.html`; users requiring AAL2 go to `mfa.html?next=feed.html`.
- No session routes to `index.html?show_login=1`, so the login interface is requested only after the session check.
- Explicit OAuth callbacks are sent to `index.html` so Supabase PKCE callback handling remains intact.
- Explicit recovery query callbacks are sent to `recovery_password.html`; recovery fragments are routed by the launcher because URL fragments are not sent to Cloudflare.
- Explicit sign-out goes directly to the sign-in page and does not restore an old session.
- The launcher uses a bounded session check and provides a sign-in fallback if session verification cannot complete.

## Files
- `worker.js`
- `launch.html`
- `css/spike-session-launch.css`
- `js/spike-session-launch.js`
- `js/spike-auth.js`
- `index.html`
- `css/spike-entry-signature.css`
- `scripts/session-launch.test.js`

## Verification
Run `npm test` and `npm run check` from the project root. This is a source package and must be deployed through the existing Cloudflare Worker deployment process before the live domain uses the new routing.

No database migration or staging branch is created.
