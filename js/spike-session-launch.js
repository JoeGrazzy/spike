/* SPIKE pre-entry router: verifies session before the sign-in document is requested. */
(() => {
  'use strict';
  window.__SPIKE_LAUNCH_STARTED__ = true;
  const config = window.SPIKE_CONFIG || {};
  const SUPABASE_URL = String(config.supabaseUrl || '').trim().replace(/\/$/, '');
  const SUPABASE_KEY = String(config.supabasePublishableKey || '').trim();
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return;
  }
  const message = document.getElementById('launchMessage');
  const stage = document.getElementById('launchStage');
  const errorBox = document.getElementById('launchError');
  const continueLink = document.getElementById('launchContinue');
  const shell = document.querySelector('.launch');
  let routed = false;
  const go = path => {
    if (routed) return;
    routed = true;
    location.replace(path);
  };
  const update = (copy, label) => {
    if (message) message.textContent = copy;
    if (stage) stage.textContent = label;
  };
  const showFallback = error => {
    update('We could not verify your session right now.', 'CONNECTION NEEDS ATTENTION');
    if (errorBox) {
      errorBox.hidden = false;
      errorBox.textContent = error || 'Check your connection, then continue to sign in.';
    }
    if (continueLink) {
      continueLink.href = '/index.html?show_login=1';
      continueLink.textContent = 'Continue to sign in';
      continueLink.hidden = false;
    }
    shell?.setAttribute('aria-busy', 'false');
  };
  const showSecurityRetry = () => {
    update('Your session is recognised, but we could not finish the security check. Retry before opening your Feed.', 'SECURITY CHECK NEEDS ATTENTION');
    if (errorBox) {
      errorBox.hidden = false;
      errorBox.textContent = 'SPIKE will not skip your account’s additional verification. Please retry the secure check.';
    }
    if (continueLink) {
      continueLink.href = '/launch.html';
      continueLink.textContent = 'Retry security check';
      continueLink.hidden = false;
    }
    shell?.setAttribute('aria-busy', 'false');
  };
  const withTimeout = (promise, timeoutMs, message) => {
    let timeoutId;
    return Promise.race([
      promise,
      new Promise((_, reject) => { timeoutId = setTimeout(() => reject(new Error(message)), timeoutMs); })
    ]).finally(() => clearTimeout(timeoutId));
  };

  const current = new URL(location.href);
  const recoveryHash = /(?:^|[&#])type=recovery(?:&|$)/.test(current.hash);
  if (current.searchParams.get('type') === 'recovery' || recoveryHash) {
    const target = new URL('/recovery_password.html', current.origin);
    current.searchParams.forEach((value, key) => target.searchParams.append(key, value));
    target.hash = current.hash;
    go(target.href);
    return;
  }

  const start = async () => {
    update('Waking up your SPIKE world…', 'SECURE SESSION CHECK');
    if (!window.supabase?.createClient) throw new Error('Secure sign-in could not initialize.');
    const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, flowType: 'pkce', experimental: { recoveryCodes: true } },
      global: { headers: { 'X-Client-Info': 'spike-web/1.0.0' } }
    });
    let timeoutId;
    let result;
    try {
      result = await Promise.race([
        client.auth.getSession(),
        new Promise((_, reject) => { timeoutId = setTimeout(() => reject(new Error('Session check took too long.')), 12000); })
      ]);
    } finally { clearTimeout(timeoutId); }
    if (result.error) throw result.error;

    if (!result.data?.session) {
      update('Your space is ready. Sign in to step inside.', 'READY FOR YOU');
      const destination = new URL('/index.html', current.origin);
      current.searchParams.forEach((value, key) => destination.searchParams.append(key, value));
      destination.searchParams.set('show_login', '1');
      go(destination.href);
      return;
    }

    update('Session verified. Preparing your space…', 'IDENTITY CONFIRMED');
    const auth = client.auth;
    if (auth.mfa?.getAuthenticatorAssuranceLevel) {
      let assurance;
      try {
        assurance = await withTimeout(
          auth.mfa.getAuthenticatorAssuranceLevel(),
          12000,
          'The additional security check took too long.'
        );
        if (assurance.error) throw assurance.error;
      } catch (error) {
        console.warn('[SPIKE startup MFA assurance check]', error);
        showSecurityRetry();
        return;
      }
      const { data } = assurance;
      if (data?.currentLevel !== data?.nextLevel && data?.nextLevel === 'aal2') {
        update('One more security step protects your account.', 'ADDITIONAL VERIFICATION');
        go(new URL('/mfa.html?next=feed.html', current.origin).href);
        return;
      }
    }
    update('Welcome back. Your SPIKE world is ready.', 'WELCOME BACK');
    go(new URL('/feed.html', current.origin).href);
  };

  const run = () => start().catch(error => {
    console.warn('[SPIKE startup session check]', error);
    showFallback('Your account is safe. You can continue to the sign-in page.');
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
  else run();
})();
