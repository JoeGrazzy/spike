/**
 * SPIKE Cloudflare Worker entrypoint.
 * The root URL is a tiny session launcher, not index.html. It checks the
 * browser's persisted Supabase session before deciding which app page to load.
 */
const isRecoveryRequest = (url) => url.searchParams.get('type') === 'recovery';
const isAuthCallback = (url) => url.searchParams.has('code') || url.searchParams.get('auth_callback') === '1';
const isIntentionalSignOut = (url) => url.searchParams.get('signed_out') === '1';
const isExplicitLogin = (url) => url.searchParams.get('show_login') === '1';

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
        return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
      }
      if ((path === '/' || path === '/index.html') && isRecoveryRequest(url)) {
        url.pathname = '/recovery_password.html';
        return env.ASSETS.fetch(new Request(url, request));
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
          return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
        }
        return response;
      }
      if (path === '/' || path === '/index.html') {
        url.pathname = '/launch.html';
        const response = await env.ASSETS.fetch(new Request(url, request));
        const headers = new Headers(response.headers);
        headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
        headers.set('Pragma', 'no-cache');
        return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
