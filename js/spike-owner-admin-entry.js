/* Smart Admin Shield. Visible only in the Feed header; authorization is always
   verified against the signed-in identity and the active Supabase profile. */
import { supabase } from './spike-supabase-client.js';

(() => {
  'use strict';
  const OWNER_EMAIL = 'eletexjoeytex@gmail.com';
  const button = document.getElementById('feedAdminEntry');
  if (!button) return;

  let checkVersion = 0;
  let accessState = 'checking';
  let retryTimer = 0;

  // Never leave the shield grey indefinitely when the network/auth client stalls.
  function withTimeout(promise, label, ms = 10000) {
    let timer;
    return Promise.race([
      promise,
      new Promise((_, reject) => { timer = window.setTimeout(() => reject(new Error(`${label} timed out`)), ms); })
    ]).finally(() => window.clearTimeout(timer));
  }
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

  const states = {
    checking: { label: 'Checking administrator access', title: 'Checking Admin access…' },
    active: { label: 'Admin access active', title: 'Admin Tools — verified owner access' },
    'no-access': { label: 'No administrator access', title: 'Admin Tools — you do not have administrator access' },
    unavailable: { label: 'Admin access could not be verified', title: 'Admin Tools — access check unavailable' },
    signedout: { label: 'Sign in to check Admin access', title: 'Admin Tools — sign in required' }
  };

  function setState(next) {
    accessState = next;
    const details = states[next] || states.unavailable;
    button.dataset.adminAccess = next;
    button.setAttribute('aria-label', details.label);
    button.title = details.title;
    button.disabled = next === 'checking';
    button.setAttribute('aria-disabled', String(button.disabled));
  }

  function announce(message) {
    notice.textContent = message;
    notice.hidden = false;
    window.clearTimeout(announce.timer);
    announce.timer = window.setTimeout(() => { notice.hidden = true; }, 4200);
  }

  async function refreshAdminEntry() {
    const version = ++checkVersion;
    setState('checking');
    try {
      const { data, error } = await withTimeout(supabase.auth.getSession(), 'Session check');
      if (version !== checkVersion) return;
      if (error) throw error;
      const user = data?.session?.user;
      if (!user) {
        setState('signedout');
        return;
      }
      if (String(user.email || '').trim().toLowerCase() !== OWNER_EMAIL) {
        setState('no-access');
        return;
      }
      const { data: profile, error: profileError } = await withTimeout(
        supabase.from('profiles').select('role,account_status').eq('id', user.id).maybeSingle(),
        'Owner profile check'
      );
      if (version !== checkVersion) return;
      if (profileError) throw profileError;
      setState(profile?.role === 'admin' && profile?.account_status === 'active' ? 'active' : 'no-access');
    } catch (error) {
      if (version !== checkVersion) return;
      setState('unavailable');
      announce('Admin status could not be verified. Tap the shield to retry; access remains protected.');
      console.warn('[SPIKE Admin Shield] Access verification failed.', error);
      window.clearTimeout(retryTimer);
      retryTimer = window.setTimeout(() => { if (document.visibilityState === 'visible') refreshAdminEntry(); }, 15000);
    }
  }

  button.addEventListener('click', () => {
    if (accessState === 'active') {
      // admin.html and database policies independently enforce authorization.
      window.location.assign('admin.html');
    } else if (accessState === 'no-access') {
      announce('You do not have administrator access. This area is reserved for the authorized SPIKE owner.');
    } else if (accessState === 'signedout') {
      announce('Sign in to SPIKE to check your account access.');
    } else if (accessState === 'unavailable') {
      window.clearTimeout(retryTimer);
      announce('Retrying the secure Admin access check…');
      refreshAdminEntry();
    }
  });

  supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') {
      ++checkVersion;
      window.clearTimeout(retryTimer);
      setState('signedout');
      return;
    }
    // Defer profile lookup out of the auth callback to avoid holding the
    // Supabase auth lock while issuing another Supabase request.
    window.setTimeout(refreshAdminEntry, 0);
  });

  window.addEventListener('focus', () => { window.clearTimeout(retryTimer); refreshAdminEntry(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refreshAdminEntry();
  });

  setState('checking');
  refreshAdminEntry();
})();
