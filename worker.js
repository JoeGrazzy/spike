/**
 * SPIKE Cloudflare Worker entrypoint.
 * The root URL is a tiny session launcher, not index.html. It checks the
 * browser's persisted Supabase session before deciding which app page to load.
 */
const isRecoveryRequest = (url) => url.searchParams.get('type') === 'recovery';
const isAuthCallback = (url) => url.searchParams.has('code') || url.searchParams.get('auth_callback') === '1';
const isIntentionalSignOut = (url) => url.searchParams.get('signed_out') === '1';
const isExplicitLogin = (url) => url.searchParams.get('show_login') === '1';

// Apply defence-in-depth headers at the Worker boundary so every static page,
// asset, redirect and error response receives the same baseline protections.
function withSecurityHeaders(response, request) {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('X-Frame-Options', 'DENY');
  if (new URL(request.url).protocol === 'https:') {
    headers.set('Strict-Transport-Security', 'max-age=31536000');
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === 'GET' || request.method === 'HEAD') {
      if (path === '/spike-push-sw.js') {
        const response = await env.ASSETS.fetch(request);
        const headers = new Headers(response.headers);
        headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        headers.set('Service-Worker-Allowed', '/');
        return withSecurityHeaders(new Response(response.body, { status: response.status, statusText: response.statusText, headers }), request);
      }
      // The owner console is a protected, frequently updated HTML entrypoint.
      // Never let a browser/CDN reuse an older admin document after a release.
      if (path === '/admin.html') {
        const response = await env.ASSETS.fetch(request);
        const headers = new Headers(response.headers);
        headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
        headers.set('Pragma', 'no-cache');
        headers.set('Expires', '0');
        return withSecurityHeaders(new Response(response.body, { status: response.status, statusText: response.statusText, headers }), request);
      }
      if ((path === '/' || path === '/index.html') && isRecoveryRequest(url)) {
        url.pathname = '/recovery_password.html';
        return withSecurityHeaders(await env.ASSETS.fetch(new Request(url, request)), request);
      }
      if ((path === '/' || path === '/index.html') && (isAuthCallback(url) || isIntentionalSignOut(url) || isExplicitLogin(url) || url.searchParams.has('password_reset'))) {
        url.pathname = '/index.html';
        const response = await env.ASSETS.fetch(new Request(url, request));
        // Never let a cached protected-page response replace the sign-in
        // document after logout or an explicit request to show the login form.
        if (isIntentionalSignOut(url) || isExplicitLogin(url)) {
          const headers = new Headers(response.headers);
          headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
          headers.set('Pragma', 'no-cache');
          return withSecurityHeaders(new Response(response.body, { status: response.status, statusText: response.statusText, headers }), request);
        }
        return withSecurityHeaders(response, request);
      }
      if (path === '/' || path === '/index.html') {
        url.pathname = '/launch.html';
        const response = await env.ASSETS.fetch(new Request(url, request));
        const headers = new Headers(response.headers);
        headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
        headers.set('Pragma', 'no-cache');
        return withSecurityHeaders(new Response(response.body, { status: response.status, statusText: response.statusText, headers }), request);
      }
    }

    return withSecurityHeaders(await env.ASSETS.fetch(request), request);
  }
};
