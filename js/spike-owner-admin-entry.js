/* Smart Admin Shield — classic-script runtime for Android WebViews and browsers.
   The shield is a visual status only; admin.html and database policies remain
   the independent authorization boundary. */
(() => {
  'use strict';
  const OWNER_EMAIL = 'eletexjoeytex@gmail.com';
  const button = document.getElementById('feedAdminEntry');
  if (!button) return;

  const client = window.SPIKE_SUPABASE;
  let version = 0;
  let state = 'checking';
  let retryTimer = 0;
  let fallbackTimer = 0;
  let lastVerifiedAt = 0;
  const STATUS_MAX_AGE_MS = 30000;
  let notice = document.getElementById('feedAdminEntryNotice');

  if (!notice) {
    notice = document.createElement('span');
    notice.id = 'feedAdminEntryNotice';
    notice.className = 'feed-admin-entry-notice';
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');
    notice.hidden = true;
    button.insertAdjacentElement('afterend', notice);
  }

  const labels = {
    checking: ['Checking administrator access', 'Checking Admin access…'],
    active: ['Admin access active', 'Admin Tools — verified owner access'],
    'no-access': ['No administrator access', 'Admin Tools — you do not have administrator access'],
    unavailable: ['Admin access could not be verified', 'Admin Tools — verification unavailable; tap to retry'],
    signedout: ['Sign in to check Admin access', 'Admin Tools — sign in required']
  };

  function setState(next) {
    state = next;
    const [label, title] = labels[next] || labels.unavailable;
    button.dataset.adminAccess = next;
    button.setAttribute('aria-label', label);
    button.title = title;
    button.disabled = next === 'checking';
    button.setAttribute('aria-disabled', String(button.disabled));
    // Inline values make the status survive late-loaded theme/header styles.
    const colors = {
      active: ['#36d477', 'rgba(34,197,94,.14)', 'rgba(54,212,119,.48)'],
      'no-access': ['#ff626b', 'rgba(239,68,68,.14)', 'rgba(255,98,107,.48)'],
      checking: ['#a1a1aa', 'rgba(148,163,184,.12)', 'rgba(148,163,184,.28)'],
      signedout: ['#a1a1aa', 'rgba(148,163,184,.12)', 'rgba(148,163,184,.28)'],
      unavailable: ['#fbbf24', 'rgba(245,158,11,.13)', 'rgba(245,158,11,.4)']
    }[next] || ['#fbbf24', 'rgba(245,158,11,.13)', 'rgba(245,158,11,.4)'];
    button.style.setProperty('color', colors[0], 'important');
    button.style.setProperty('background-color', colors[1], 'important');
    button.style.setProperty('border-color', colors[2], 'important');
  }

  function announce(message) {
    notice.textContent = message;
    notice.hidden = false;
    window.clearTimeout(announce.timer);
    announce.timer = window.setTimeout(() => { notice.hidden = true; }, 5000);
  }

  function timeout(promise, ms, label) {
    let timer;
    return Promise.race([
      promise,
      new Promise((_, reject) => { timer = window.setTimeout(() => reject(new Error(label + ' timed out')), ms); })
    ]).finally(() => window.clearTimeout(timer));
  }

  async function verify(session) {
    const run = ++version;
    window.clearTimeout(retryTimer);
    window.clearTimeout(fallbackTimer);
    fallbackTimer = 0;
    if (!client?.auth) {
      setState('unavailable');
      announce('SPIKE could not start the secure access check. Reload Feed or tap the shield to retry.');
      return;
    }
    setState('checking');
    try {
      let activeSession = session;
      if (activeSession === undefined) {
        const result = await timeout(client.auth.getSession(), 8000, 'Session check');
        if (result.error) throw result.error;
        activeSession = result.data?.session || null;
      }
      if (run !== version) return;
      const user = activeSession?.user;
      if (!user) { setState('signedout'); return; }
      if (String(user.email || '').trim().toLowerCase() !== OWNER_EMAIL) {
        setState('no-access');
        return;
      }
      const result = await timeout(
        client.from('profiles').select('role,account_status').eq('id', user.id).maybeSingle(),
        8000, 'Owner profile check'
      );
      if (run !== version) return;
      if (result.error) throw result.error;
      const profile = result.data;
      lastVerifiedAt = Date.now();
      setState(profile?.role === 'admin' && profile?.account_status === 'active' ? 'active' : 'no-access');
    } catch (error) {
      if (run !== version) return;
      setState('unavailable');
      announce('Admin access verification failed. Tap the shield to retry. Admin access remains protected.');
      console.warn('[SPIKE Admin Shield] Verification failed:', error);
      retryTimer = window.setTimeout(() => {
        if (document.visibilityState === 'visible' && navigator.onLine) verify();
      }, 12000);
    }
  }

  button.addEventListener('click', () => {
    if (state === 'active') window.location.assign('admin.html');
    else if (state === 'no-access') announce('Administrator tools are reserved for the authorized SPIKE owner.');
    else if (state === 'signedout') announce('Sign in to SPIKE to check administrator access.');
    else { announce('Retrying the secure Admin access check…'); verify(); }
  });

  if (!client?.auth?.onAuthStateChange) {
    setState('unavailable');
    announce('SPIKE authentication is not ready. Reload Feed to retry the Admin check.');
    return;
  }

  // Use Supabase's INITIAL_SESSION event first; defer all profile I/O until
  // outside the auth callback so the auth lock is never held by this lookup.
  client.auth.onAuthStateChange((event, session) => {
    window.setTimeout(() => {
      if (event === 'SIGNED_OUT') {
        ++version;
        window.clearTimeout(retryTimer);
        lastVerifiedAt = 0;
        setState('signedout');
      } else if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        verify(session || null);
      }
    }, 0);
  });

  // Fallback for clients that fail to emit INITIAL_SESSION (e.g. old WebViews).
  fallbackTimer = window.setTimeout(() => {
    if (state === 'checking') verify();
  }, 5000);
  const refreshIfStale = () => {
    if (state !== 'checking' && Date.now() - lastVerifiedAt >= STATUS_MAX_AGE_MS) verify();
  };
  window.addEventListener('focus', refreshIfStale);
  window.addEventListener('online', () => { if (state !== 'checking') verify(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refreshIfStale();
  });
  setState('checking');
})();
