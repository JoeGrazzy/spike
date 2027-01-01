/* SPIKE multi-account manager.
 * Stores account labels only. Supabase access/refresh tokens and passwords are
 * deliberately never copied into this list; switching requires fresh auth.
 */
(() => {
  'use strict';
  const KEY = 'spike.saved-accounts.v1';
  const LIMIT = 5;
  const read = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item) => item && typeof item.email === 'string' && item.email.length <= 254)
        .slice(0, LIMIT).map((item) => ({
          email: item.email.trim().toLowerCase(),
          name: String(item.name || '').slice(0, 80),
          provider: ['google', 'github', 'email'].includes(item.provider) ? item.provider : 'email',
          avatar: /^https:\/\//i.test(String(item.avatar || '')) ? String(item.avatar).slice(0, 500) : ''
        }));
    } catch (_) { return []; }
  };
  const write = (items) => {
    try { localStorage.setItem(KEY, JSON.stringify(items.slice(0, LIMIT))); return true; }
    catch (error) { console.warn('[SPIKE accounts] Could not save account labels:', error?.message || error); return false; }
  };
  const rememberSession = (session) => {
    const user = session?.user;
    const email = String(user?.email || '').trim().toLowerCase();
    if (!email) return false;
    const rawProvider = String(user?.app_metadata?.provider || user?.identities?.[0]?.provider || 'email').toLowerCase();
    const provider = ['google', 'github'].includes(rawProvider) ? rawProvider : 'email';
    const metadata = user.user_metadata || {};
    const account = {
      email,
      name: String(metadata.full_name || metadata.name || metadata.user_name || '').slice(0, 80),
      provider,
      avatar: String(metadata.avatar_url || metadata.picture || '').slice(0, 500)
    };
    const items = read().filter((item) => item.email !== email);
    items.unshift(account);
    write(items);
    render();
    return true;
  };
  const remove = (email) => { write(read().filter((item) => item.email !== String(email).toLowerCase())); render(); };
  const startProvider = async (provider) => {
    const client = window.SPIKE_SUPABASE;
    if (!client?.auth?.signInWithOAuth) throw new Error('Sign-in is temporarily unavailable.');
    const callback = new URL('/', location.origin);
    callback.searchParams.set('auth_callback', '1');
    callback.searchParams.set('next', 'feed.html');
    const { error } = await client.auth.signInWithOAuth({
      provider,
      options: { redirectTo: callback.toString(), queryParams: { prompt: 'select_account' } }
    });
    if (error) throw error;
  };
  const render = () => {
    const host = document.getElementById('spikeAccountManager');
    if (!host) return;
    const items = read();
    const params = new URLSearchParams(location.search);
    const show = params.get('manage_accounts') === '1' || items.length > 0;
    host.hidden = !show;
    if (!show) return;
    host.replaceChildren();
    const heading = document.createElement('div');
    heading.className = 'spike-account-manager-heading';
    const title = document.createElement('strong'); title.textContent = 'Your saved accounts';
    const note = document.createElement('span'); note.textContent = 'Account labels only · sign in again to switch securely';
    heading.append(title, note); host.append(heading);
    const list = document.createElement('div'); list.className = 'spike-saved-account-list';
    for (const account of items) {
      const row = document.createElement('div'); row.className = 'spike-saved-account';
      const info = document.createElement('div'); info.className = 'spike-saved-account-info';
      const name = document.createElement('strong'); name.textContent = account.name || account.email;
      const detail = document.createElement('small'); detail.textContent = `${account.email} · ${account.provider === 'email' ? 'Email' : account.provider[0].toUpperCase() + account.provider.slice(1)}`;
      info.append(name, detail);
      const actions = document.createElement('div'); actions.className = 'spike-saved-account-actions';
      const use = document.createElement('button'); use.type = 'button'; use.textContent = 'Use';
      use.addEventListener('click', async () => {
        if (account.provider === 'email') {
          const email = document.getElementById('loginEmail');
          if (email) { email.value = account.email; email.focus(); }
          document.getElementById('loginPassword')?.focus();
        } else {
          use.disabled = true; use.textContent = 'Opening…';
          try { await startProvider(account.provider); }
          catch (error) { const status = document.getElementById('status'); if (status) { status.textContent = error.message || 'Could not start sign-in.'; status.className = 'status show error'; } use.disabled = false; use.textContent = 'Use'; }
        }
      });
      const forget = document.createElement('button'); forget.type = 'button'; forget.className = 'spike-saved-account-remove'; forget.textContent = 'Remove';
      forget.setAttribute('aria-label', `Remove ${account.email} from this device`);
      forget.addEventListener('click', () => remove(account.email));
      actions.append(use, forget); row.append(info, actions); list.append(row);
    }
    host.append(list);
    const add = document.createElement('button'); add.type = 'button'; add.className = 'spike-add-account';
    add.textContent = items.length >= LIMIT ? 'Maximum of 5 saved accounts' : '+ Add another account';
    add.disabled = items.length >= LIMIT;
    add.addEventListener('click', () => {
      document.getElementById('loginEmail')?.focus();
      document.querySelector('.access-card')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    });
    host.append(add);
  };
  window.SPIKE_ACCOUNT_MANAGER = Object.freeze({ rememberSession, list: read, remove, render, limit: LIMIT });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render, { once: true });
  else render();
})();
