/* Owner-only Admin Tools entry point. Loaded by feed.html only. */
import { supabase } from './spike-supabase-client.js';

(() => {
  'use strict';
  const OWNER_EMAIL = 'eletexjoeytex@gmail.com';
  const button = document.getElementById('feedAdminEntry');
  if (!button) return;

  let checkVersion = 0;
  const hide = () => { button.hidden = true; };
  const show = () => { button.hidden = false; };

  async function refreshOwnerEntry() {
    const version = ++checkVersion;
    hide();
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      const user = data?.session?.user;
      if (!user || String(user.email || '').trim().toLowerCase() !== OWNER_EMAIL) return;

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role,account_status')
        .eq('id', user.id)
        .maybeSingle();
      if (profileError) throw profileError;
      if (version !== checkVersion) return;
      if (profile?.role === 'admin' && profile.account_status === 'active') show();
    } catch (error) {
      hide();
      console.warn('[SPIKE owner admin entry] Access visibility check failed.', error);
    }
  }

  button.addEventListener('click', () => {
    if (!button.hidden) window.location.assign('admin.html');
  });

  supabase.auth.onAuthStateChange(() => {
    hide();
    // Defer the profile lookup out of the auth callback to avoid holding the
    // Supabase auth lock while issuing another Supabase request.
    window.setTimeout(refreshOwnerEntry, 0);
  });

  refreshOwnerEntry();
})();
