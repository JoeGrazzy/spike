/* SPIKE Friends — manual friend requests; mutual accepted relationships are friends. */
(() => {
  'use strict';
  if (window.__SPIKE_FRIENDS_CONTROLLER__) return;
  window.__SPIKE_FRIENDS_CONTROLLER__ = true;

  const $ = id => document.getElementById(id);
  const state = {
    db: null, me: null, tab: 'all', friends: [], suggestions: [], recommendations: [],
    busy: new Set(), presence: new Map(), blocked: [], incoming: [], outgoing: [], search: '', discoverOffset: 0, discoverHasMore: true,
    refreshPromise: null, lastLoadedAt: 0, loadError: null, poll: null, presenceHandler: null, searchTimer: null, discoverQuery: '', discoverRequest: 0, recommendationRequest: 0, highlightUserId: '', disposed: false
  };
  const profileUrl = id => `user-profile.html?uid=${encodeURIComponent(id)}`;
  const avatarFallback = name => (String(name || 'S').trim()[0] || 'S').toUpperCase();
  const avatarUrl = value => {
    const raw = String(value || '').trim();
    if (/^https:\/\//i.test(raw)) return raw;
    if (!raw) return '';
    try { return state.db.storage.from('avatars').getPublicUrl(raw).data.publicUrl || ''; } catch { return ''; }
  };
  const setNotice = (message, type = 'info') => {
    const node = $('notice');
    if (!node) return;
    node.textContent = message;
    node.className = `notice ${type === 'error' ? 'error' : ''}`;
    node.hidden = !message;
  };
  const toast = (message, type = 'info') => {
    if (typeof window.spikePremiumToast === 'function') window.spikePremiumToast(message, type, 3500);
    else setNotice(message, type);
  };
  const setCount = (id, count) => { const node = $(id); if (node) node.textContent = Number(count || 0).toLocaleString(); };
  const withTimeout = (promise, ms, message) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    Promise.resolve(promise).then(
      value => { clearTimeout(timer); resolve(value); },
      error => { clearTimeout(timer); reject(error); }
    );
  });
  function showAuthState(message, signedOut = false) {
    const host = $('friendsContainer');
    if (!host) return;
    host.replaceChildren();
    const panel = document.createElement('div');
    panel.id = 'friendsAuthState';
    panel.setAttribute('role', 'status');
    const title = document.createElement('strong');
    title.textContent = signedOut ? 'Sign in to see your friends' : 'Friends is having trouble connecting';
    const detail = document.createElement('p');
    detail.textContent = message;
    panel.append(title, detail);
    if (signedOut) {
      const login = document.createElement('a');
      login.href = `/?next=${encodeURIComponent('friends.html')}`;
      login.textContent = 'Sign in to SPIKE';
      panel.append(login);
    } else {
      const retry = document.createElement('button');
      retry.type = 'button'; retry.textContent = 'Try again';
      retry.addEventListener('click', () => location.reload());
      panel.append(retry);
    }
    host.append(panel);
  }

  async function getProfiles(ids) {
    const clean = [...new Set((ids || []).map(String).filter(Boolean))];
    if (!clean.length) return [];
    return window.SPIKE.social.getPublicProfiles(state.db, clean);
  }

  async function loadFriends() {
    // Friend list is based on mutual accepted relationships only.
    let mutual = [];
    if (window.SPIKE?.social?.listMutualFriends) {
      mutual = await window.SPIKE.social.listMutualFriends(state.db, { limit: 2000, offset: 0 });
    } else {
      const outgoing = await state.db.from('follows').select('following_id,created_at')
        .eq('follower_id', state.me.id).eq('status', 'accepted').limit(5000);
      if (outgoing.error) throw outgoing.error;
      const ids = (outgoing.data || []).map(r => String(r.following_id));
      if (!ids.length) { state.friends = []; return; }
      const incoming = await state.db.from('follows').select('follower_id')
        .eq('following_id', state.me.id).eq('status', 'accepted').in('follower_id', ids);
      if (incoming.error) throw incoming.error;
      const set = new Set((incoming.data || []).map(r => String(r.follower_id)));
      mutual = ids.filter(id => set.has(id)).map(id => ({ id }));
    }
    const ids = mutual.map(row => String(row.id || row.user_id)).filter(Boolean);
    const profiles = await getProfiles(ids);
    const map = new Map(profiles.map(person => [String(person.id), person]));
    state.friends = ids.map(id => {
      const person = map.get(id) || {};
      return { id, display_name: person.display_name || person.username || 'SPIKE member',
        username: person.username || '', avatar_url: avatarUrl(person.avatar_path || person.avatar_url),
        verified: person.verified === true };
    });
  }


  async function loadRequests() {
    let incoming = [], outgoing = [];
    if (window.SPIKE?.social?.listIncomingRequests) {
      incoming = await window.SPIKE.social.listIncomingRequests(state.db, 200);
      outgoing = await window.SPIKE.social.listOutgoingRequests(state.db, 200);
    } else {
      const inc = await state.db.from('follows').select('follower_id,created_at')
        .eq('following_id', state.me.id).eq('status', 'pending').order('created_at', { ascending: false }).limit(200);
      if (inc.error) throw inc.error;
      incoming = (inc.data || []).map(r => ({ id: String(r.follower_id), created_at: r.created_at }));
      const out = await state.db.from('follows').select('following_id,created_at')
        .eq('follower_id', state.me.id).eq('status', 'pending').order('created_at', { ascending: false }).limit(200);
      if (out.error) throw out.error;
      outgoing = (out.data || []).map(r => ({ id: String(r.following_id), created_at: r.created_at }));
    }
    const ids = [...incoming.map(x => x.id), ...outgoing.map(x => x.id)];
    const profiles = await getProfiles(ids);
    const map = new Map(profiles.map(person => [String(person.id), person]));
    const hydrate = row => {
      const person = map.get(row.id) || {};
      return {
        id: row.id,
        created_at: row.created_at,
        display_name: person.display_name || person.username || 'SPIKE member',
        username: person.username || '',
        avatar_url: avatarUrl(person.avatar_path || person.avatar_url),
        verified: person.verified === true
      };
    };
    state.incoming = incoming.map(hydrate);
    state.outgoing = outgoing.map(hydrate);
  }

  async function loadPresence() {
    let data;
    if (window.SPIKE_PRESENCE) { const snapshot=window.SPIKE_PRESENCE.getSnapshot(); data=snapshot.length?snapshot:await window.SPIKE_PRESENCE.refresh(); }
    else { const result=await state.db.rpc('spike_get_friends_presence'); if(result.error)throw result.error; data=result.data; }
    state.presence = new Map((Array.isArray(data) ? data : []).map(row => [String(row.user_id), {
      online: row.is_online === true,
      lastSeenAt: row.last_seen_at || null
    }]));
    state.friends = state.friends.map(person => ({ ...person, presence: state.presence.get(person.id) || null }));
  }

  async function loadBlocked() {
    const { data, error } = await state.db.from('blocks').select('blocked_id,created_at')
      .eq('blocker_id', state.me.id).order('created_at', { ascending: false }).limit(200);
    if (error) throw error;
    const ids = (data || []).map(row => String(row.blocked_id));
    let profiles = [];
    if (ids.length) {
      const result = await state.db.from('profiles').select('id,username,display_name,avatar_path').in('id', ids);
      if (result.error) throw result.error;
      profiles = (result.data || []).map(person => ({
        id: String(person.id), username: person.username, display_name: person.display_name,
        avatar_url: avatarUrl(person.avatar_path)
      }));
    }
    const map = new Map(profiles.map(person => [String(person.id), person]));
    state.blocked = (data || []).map(row => ({ ...(map.get(String(row.blocked_id)) || {
      id: String(row.blocked_id), display_name: 'Private or unavailable account', username: '', avatar_url: '', profileVisible: false
    }), id: String(row.blocked_id) }));
  }


  async function loadSuggestions(reset = true, query = state.discoverQuery) {
    if (reset) {
      state.discoverOffset = 0;
      state.suggestions = [];
      state.discoverHasMore = true;
      state.discoverQuery = String(query || '').trim().slice(0, 80);
    }
    if (!state.discoverHasMore) return;
    const request = ++state.discoverRequest;
    const start = state.discoverOffset;
    const { data, error } = await state.db.rpc('spike_discover_public_members', {
      p_query: state.discoverQuery || null,
      p_limit: 40,
      p_offset: start
    });
    if (request !== state.discoverRequest) return;
    if (error) throw error;
    const rows = Array.isArray(data) ? data : [];
    state.discoverOffset += rows.length;
    state.discoverHasMore = rows.length === 40;
    const excluded = new Set([
      ...state.friends.map(person => person.id),
            ...state.recommendations.map(person => person.id),
      state.me.id
    ]);
    const existing = new Set(state.suggestions.map(person => person.id));
    const normalized = rows.filter(row => !excluded.has(String(row.id)) && !existing.has(String(row.id))).map(row => ({
      id: String(row.id),
      display_name: row.display_name || 'SPIKE member',
      username: row.username || '',
      avatar_url: row.avatar_url || '',
      verified: row.verified === true,
      spike_id: row.spike_id || ''
    }));
    state.suggestions.push(...normalized);
  }

  async function loadRecommendations() {
    const request = ++state.recommendationRequest;
    const { data, error } = await state.db.rpc('spike_get_friend_recommendations', {
      p_limit: 12,
      p_offset: 0
    });
    if (request !== state.recommendationRequest) return;
    if (error) throw error;
    const rows = Array.isArray(data) ? data : [];
    const excluded = new Set([
      ...state.friends.map(person => person.id),
            ...state.suggestions.map(person => person.id),
      state.me.id
    ]);
    const seen = new Set(excluded);
    state.recommendations = rows.filter(row => { const id = String(row.id); if (seen.has(id)) return false; seen.add(id); return true; }).map(row => ({
      id: String(row.id),
      display_name: row.display_name || 'SPIKE member',
      username: row.username || '',
      avatar_url: row.avatar_url || '',
      verified: row.verified === true,
      spike_id: row.spike_id || '',
      recommendationReason: row.reason_label || `${Number(row.mutual_count || 0)} mutual connections`
    }));
  }

  function makePerson(person, mode) {
    const id = String(person.id || '');
    const name = person.display_name || person.username || 'SPIKE member';
    const article = document.createElement('article');
    article.className = mode === 'suggestion' ? 'suggestion-card network-recommendation-card' : mode === 'blocked' ? 'friend-card blocked-member-card' : 'friend-card';
    article.dataset.personId = id;
    if (mode === 'incoming' && state.highlightUserId && id === state.highlightUserId) { article.classList.add('notification-request-highlight'); article.tabIndex = -1; }
    article.dataset.search = `${name} ${person.username || ''}`.toLocaleLowerCase();

    const avatar = document.createElement('a');
    avatar.className = 'friend-avatar friend-profile-link';
    const profileVisible = person.profileVisible !== false;
    if (profileVisible) avatar.href = profileUrl(id);
    else { avatar.removeAttribute('href'); avatar.setAttribute('aria-disabled', 'true'); }
    avatar.setAttribute('aria-label', profileVisible ? `View ${name}'s profile` : 'Profile unavailable');
    if (person.avatar_url) {
      const img = document.createElement('img');
      img.src = person.avatar_url; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      img.onerror = () => { img.remove(); avatar.textContent = avatarFallback(name); };
      avatar.append(img);
    } else avatar.textContent = avatarFallback(name);

    const info = document.createElement('div'); info.className = 'friend-info';
    const title = document.createElement(profileVisible ? 'a' : 'span'); title.className = 'name friend-profile-link';
    if (profileVisible) title.href = profileUrl(id);
    title.textContent = name;
    if (person.verified === true) {
      const badge = document.createElement('span'); badge.className = 'social-verified-badge'; badge.textContent = '✓';
      badge.setAttribute('role', 'img'); badge.setAttribute('aria-label', 'Verified account'); title.append(' ', badge);
    }
    const sub = document.createElement('div'); sub.className = 'sub';
    sub.textContent = person.username ? `@${String(person.username).replace(/^@/, '')}` : 'SPIKE member';
    info.append(title, sub);
    if (mode === 'suggestion' && person.recommendationReason) {
      const reason = document.createElement('div');
      reason.className = 'mutual recommendation-reason';
      reason.textContent = person.recommendationReason;
      info.append(reason);
    }
    const actions = document.createElement('div'); actions.className = 'friend-action';

    if (mode === 'incoming') {
      const accept = document.createElement('button'); accept.type = 'button'; accept.className = 'connection-action primary';
      accept.textContent = 'Accept'; accept.dataset.action = 'accept'; accept.dataset.userId = id;
      const decline = document.createElement('button'); decline.type = 'button'; decline.className = 'connection-action secondary';
      decline.textContent = 'Decline'; decline.dataset.action = 'decline'; decline.dataset.userId = id;
      actions.append(accept, decline);
    } else if (mode === 'outgoing') {
      const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'connection-action secondary';
      cancel.textContent = 'Cancel request'; cancel.dataset.action = 'cancel'; cancel.dataset.userId = id;
      actions.append(cancel);
    } else if (mode === 'suggestion') {
      const add = document.createElement('button'); add.type = 'button'; add.className = 'connection-action primary';
      add.textContent = 'Add friend';
      add.dataset.action = 'add'; add.dataset.userId = id;
      add.setAttribute('aria-label', `Send a friend request to ${name}`);
      const block = document.createElement('button'); block.type = 'button'; block.className = 'connection-action secondary'; block.textContent = 'Block';
      block.dataset.action = 'block'; block.dataset.userId = id; actions.append(add, block);
    } else if (mode === 'blocked') {
      const unblock = document.createElement('button'); unblock.type = 'button'; unblock.className = 'connection-action outline'; unblock.textContent = 'Unblock';
      unblock.dataset.action = 'unblock'; unblock.dataset.userId = id; actions.append(unblock);
    } else {
      const message = document.createElement('a'); message.className = 'connection-action message-link'; message.href = `message.html?user_id=${encodeURIComponent(id)}`; message.textContent = 'Message';
      const unfriend = document.createElement('button'); unfriend.type = 'button'; unfriend.className = 'connection-action unfriend-btn'; unfriend.textContent = 'Unfriend';
      unfriend.dataset.action = 'unfriend'; unfriend.dataset.userId = id;
      const block = document.createElement('button'); block.type = 'button'; block.className = 'connection-action secondary'; block.textContent = 'Block';
      block.dataset.action = 'block'; block.dataset.userId = id;
      actions.append(message, unfriend, block);
      const presence = person.presence;
      const status = document.createElement('div'); status.className = `friend-presence ${presence?.online ? 'is-online' : ''}`;
      status.textContent = presence?.online ? 'Online now' : presence?.lastSeenAt ? `Last seen ${new Date(presence.lastSeenAt).toLocaleString()}` : 'Status unavailable';
      info.append(status);
    }
    article.append(avatar, info, actions);
    return article;
  }

  function renderList(containerId, rows, mode, emptyText) {
    const host = $(containerId); if (!host) return;
    const fragment = document.createDocumentFragment();
    rows.forEach(row => fragment.append(makePerson(row, mode)));
    host.replaceChildren(fragment);
    if (!rows.length) {
      const empty = document.createElement('div'); empty.className = 'empty-state';
      const icon = document.createElement('i'); icon.className = 'fas fa-user-group'; icon.setAttribute('aria-hidden', 'true');
      const text = document.createElement('p'); text.textContent = emptyText;
      empty.append(icon, text); host.append(empty);
    }
  }


  function render() {
    const visibleFriends = state.tab === 'online' ? state.friends.filter(person => person.presence?.online) : state.friends;
    visibleFriends.sort((a, b) => (a.display_name || '').localeCompare(b.display_name || '', undefined, { sensitivity: 'base' }));
    const friendsHeading = $('friendsHeading');
    if (friendsHeading) friendsHeading.firstChild.textContent = state.tab === 'online' ? 'Friends online ' : 'Your Friends ';
    renderList('friendsContainer', visibleFriends, 'friend', state.tab === 'online' ? 'No SPIKE friends are online right now. Check back later.' : 'No SPIKE friends yet. Visit Discover to find people and send a friend request.');
    renderList('incomingRequestsContainer', state.incoming, 'incoming', 'No incoming friend requests.');
    renderList('outgoingRequestsContainer', state.outgoing, 'outgoing', 'No sent requests waiting.');
    renderList('networkRecommendationsContainer', state.recommendations, 'suggestion', 'No suggestions yet. Browse Discover to find people to add.');
    renderList('suggestionsContainer', state.suggestions, 'suggestion', 'No people found. Try another name or username.');
    renderList('blockedContainer', state.blocked, 'blocked', 'You have not blocked anyone.');
    setCount('allCount', state.friends.length);
    setCount('onlineCount', state.friends.filter(person => person.presence?.online).length);
    setCount('friendsCount', state.friends.length);
    setCount('requestsCount', state.incoming.length + state.outgoing.length);
    setCount('incomingCount', state.incoming.length);
    setCount('outgoingCount', state.outgoing.length);
    setCount('networkCount', state.recommendations.length);
    setCount('suggestionCount', state.suggestions.length);
    setCount('blockedCount', state.blocked.length);
    setCount('blockedSectionCount', state.blocked.length);
    const more = $('friendsLoadMore');
    if (more) more.hidden = !state.discoverHasMore || state.tab !== 'suggestions';
    applySearch();
  }

  function activateTab(tab, options = {}) {
    const allowed = new Set(['all', 'requests', 'online', 'suggestions', 'blocked']);
    if (!allowed.has(tab)) tab = 'all';
    state.tab = tab;
    if (options.updateUrl !== false) {
      const url = new URL(location.href);
      url.hash = tab === 'all' ? '' : tab === 'requests' ? 'requests' : tab;
      url.searchParams.delete('tab');
      history.replaceState(history.state, '', url);
    }
    document.querySelectorAll('#tabs [data-tab]').forEach(button => {
      const active = button.dataset.tab === tab;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    if ($('friendsSection')) {
      $('friendsSection').hidden = !['all', 'online'].includes(tab);
      $('friendsSection').setAttribute('aria-labelledby', tab === 'online' ? 'friendsTabOnline' : 'friendsTabAll');
    }
    const searchInput = $('searchInput');
    if (searchInput) {
      const labels = { all: 'Search your friends…', online: 'Search online friends…', requests: 'Search friend requests…', suggestions: 'Search people by name or username…', blocked: 'Search blocked accounts…' };
      searchInput.placeholder = labels[tab] || labels.all;
      searchInput.setAttribute('aria-label', labels[tab] || labels.all);
    }
    if ($('requestsSection')) $('requestsSection').hidden = tab !== 'requests';
    if ($('suggestionsSection')) $('suggestionsSection').hidden = tab !== 'suggestions';
    if ($('blockedSection')) $('blockedSection').hidden = tab !== 'blocked';
    render();
    if (tab === 'suggestions') $('suggestionsSection')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function applySearch() {
    const query = String($('searchInput')?.value || '').trim().toLocaleLowerCase();
    const clear = $('clearSearchButton'); if (clear) clear.hidden = !query;
    document.querySelectorAll('#content [data-search]').forEach(node => { node.hidden = Boolean(query) && !node.dataset.search.includes(query); });
    if (query && state.tab === 'suggestions' && state.suggestions.length === 0) setNotice('No matching people found in the profiles currently visible to your account.');
    else if (!query) setNotice('');
  }

  async function withBusy(key, button, task) {
    if (state.busy.has(key)) return;
    state.busy.add(key); if (button) button.disabled = true;
    try { await task(); }
    catch (error) { console.error('[SPIKE FRIENDS]', error); toast(error?.message || 'This action could not be completed. Please try again.', 'error'); }
    finally { state.busy.delete(key); if (button?.isConnected) button.disabled = false; }
  }

  async function handleAction(button) {
    const action = button.dataset.action;
    const userId = button.dataset.userId;
    if (!action || !userId) return;
    const key = `${action}:${userId}`;
    await withBusy(key, button, async () => {
      if (action === 'unfriend') {
        if (typeof window.SPIKEPremiumDialog?.confirm !== 'function') { toast('Secure confirmation is unavailable. Please reload and try again.', 'error'); return; }
        const confirmed = await window.SPIKEPremiumDialog.confirm({ title: 'Remove this friend?', message: 'This member will be removed from your SPIKE friends.', confirmText: 'Remove friend', cancelText: 'Keep friend', danger: true });
        if (!confirmed) return;
      }
      if (action === 'block') {
        if (typeof window.SPIKEPremiumDialog?.confirm !== 'function') { toast('Secure confirmation is unavailable. Please reload and try again.', 'error'); return; }
        const confirmed = await window.SPIKEPremiumDialog.confirm({ title: 'Block this member?', message: 'They will no longer be able to connect with you.', confirmText: 'Block member', cancelText: 'Cancel', danger: true });
        if (!confirmed) return;
      }

      const snapshot = {
        friends: [...state.friends], incoming: [...state.incoming], outgoing: [...state.outgoing],
        suggestions: [...state.suggestions], recommendations: [...state.recommendations], blocked: [...state.blocked]
      };
      const person = [...state.friends, ...state.incoming, ...state.outgoing, ...state.suggestions, ...state.recommendations, ...state.blocked].find(row => row.id === userId) || { id: userId, display_name: 'SPIKE member', username: '' };
      // Optimistic local state keeps the interface responsive. Any failed server
      // mutation restores the exact prior lists before showing the error.
      if (action === 'add') {
        state.suggestions = state.suggestions.filter(row => row.id !== userId);
        state.recommendations = state.recommendations.filter(row => row.id !== userId);
        state.outgoing = [...state.outgoing.filter(row => row.id !== userId), person];
      } else if (action === 'accept') {
        state.incoming = state.incoming.filter(row => row.id !== userId);
        if (!state.friends.some(row => row.id === userId)) state.friends = [...state.friends, person];
      } else if (action === 'decline') state.incoming = state.incoming.filter(row => row.id !== userId);
      else if (action === 'cancel') state.outgoing = state.outgoing.filter(row => row.id !== userId);
      else if (action === 'unfriend') state.friends = state.friends.filter(row => row.id !== userId);
      else if (action === 'block') {
        state.friends = state.friends.filter(row => row.id !== userId);
        state.incoming = state.incoming.filter(row => row.id !== userId);
        state.outgoing = state.outgoing.filter(row => row.id !== userId);
        state.suggestions = state.suggestions.filter(row => row.id !== userId);
        state.recommendations = state.recommendations.filter(row => row.id !== userId);
        state.blocked = [...state.blocked.filter(row => row.id !== userId), person];
      } else if (action === 'unblock') state.blocked = state.blocked.filter(row => row.id !== userId);
      render();

      try {
        if (action === 'add') {
          const result = await window.SPIKE.social.sendFriendRequest(state.db, userId);
          toast(result.state === 'friends' ? 'You are now SPIKE friends.' : 'Friend request sent.', 'success');
        } else if (action === 'accept') {
          await window.SPIKE.social.acceptFriendRequest(state.db, userId); toast('You are now SPIKE friends.', 'success');
        } else if (action === 'decline') {
          await window.SPIKE.social.declineFriendRequest(state.db, userId); toast('Request declined.', 'success');
        } else if (action === 'cancel') {
          await window.SPIKE.social.cancelFriendRequest(state.db, userId); toast('Request cancelled.', 'success');
        } else if (action === 'unfriend') {
          await window.SPIKE.social.unfriend(state.db, userId); toast('Friend removed.', 'success');
        } else if (action === 'block') {
          const { error } = await state.db.rpc('spike_block_member', { p_target_id: userId });
          if (error) throw error;
          toast('Member blocked.', 'success');
        } else if (action === 'unblock') {
          const { error } = await state.db.rpc('spike_unblock_member', { p_target_id: userId });
          if (error) throw error;
          toast('Member unblocked.', 'success');
        }
      } catch (error) {
        Object.assign(state, snapshot);
        render();
        throw error;
      }
      await refresh({ force: true });
    });
  }

  function refresh({ force = false } = {}) {
    if (state.disposed) return Promise.resolve();
    if (!force && state.lastLoadedAt && Date.now() - state.lastLoadedAt < 45000) return Promise.resolve();
    if (state.refreshPromise) return state.refreshPromise;
    setNotice('Updating your connections…');
    state.refreshPromise = (async () => {
      try {
        await Promise.all([loadFriends(), loadRequests(), loadBlocked()]);
        await loadPresence();
        if (state.tab === 'suggestions' || state.suggestions.length) {
          await loadRecommendations();
          await loadSuggestions(true, state.discoverQuery);
        }
        state.loadError = null;
        render(); setNotice('');
        state.lastLoadedAt = Date.now();
      } catch (error) {
        state.loadError = error;
        console.error('[SPIKE FRIENDS LOAD]', error);
        setNotice(error?.message || 'SPIKE could not load your connections. Check your connection and retry.', 'error');
        ['friendsContainer', 'incomingRequestsContainer', 'outgoingRequestsContainer', 'networkRecommendationsContainer', 'suggestionsContainer', 'blockedContainer'].forEach(id => {
          const host = $(id);
          if (!host) return;
          const skeletonOnly = host.querySelector('.friends-skeleton, .friends-loading-shell');
          if (!host.children.length || skeletonOnly) {
            host.replaceChildren();
            const panel = document.createElement('div'); panel.className = 'empty-state'; panel.setAttribute('role', 'status');
            const icon = document.createElement('i'); icon.className = 'fas fa-triangle-exclamation'; icon.setAttribute('aria-hidden', 'true');
            const message = document.createElement('p'); message.textContent = 'Unable to load this section. Check your connection and try again.';
            const retry = document.createElement('button'); retry.type = 'button'; retry.className = 'connection-action'; retry.textContent = 'Retry';
            retry.addEventListener('click', () => refresh({ force: true }));
            panel.append(icon, message, retry); host.append(panel);
          }
        });
      } finally {
        state.refreshPromise = null;
      }
    })();
    return state.refreshPromise;
  }

  async function boot() {
    const deadline = Date.now() + 12000;
    while (!window.SPIKE_SUPABASE_READY && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 100));
    state.db = window.SPIKE_SUPABASE || window.db;
    if (!state.db || !window.SPIKE?.social) throw new Error('SPIKE connection services did not start. Please retry.');
    const authResult = await withTimeout(state.db.auth.getUser(), 10000, 'Checking your SPIKE session timed out. Please retry.');
    const { data, error } = authResult || {};
    if (error) throw error;
    if (!data?.user) {
      setNotice('You are signed out. Sign in to manage your SPIKE connections.');
      showAuthState('Your Friends page is ready. Sign in to load your friends, requests and suggestions.', true);
      return;
    }
    state.me = data.user;
    await refresh({ force: true });
    const params = new URLSearchParams(location.search);
    const deepLinkTab = params.get('tab') || location.hash.replace(/^#/, '');
    state.highlightUserId = String(params.get('highlight') || '').trim();
    if (deepLinkTab) activateTab(deepLinkTab, { updateUrl: false });
    if (deepLinkTab === 'requests' && state.highlightUserId) {
      const target = [...($('incomingRequestsContainer')?.querySelectorAll('[data-person-id]') || [])].find(node => node.dataset.personId === state.highlightUserId);
      if (target) { target.scrollIntoView({ block: 'center', behavior: 'smooth' }); target.focus({ preventScroll: true }); window.setTimeout(() => target.classList.remove('notification-request-highlight'), 4200); }
    }
    if (deepLinkTab === 'suggestions') {
      try { await loadRecommendations(); await loadSuggestions(true, $('searchInput')?.value?.trim() || ''); render(); }
      catch (error) { setNotice(error?.message || 'People discovery could not load. Try again.', 'error'); }
    }
    document.addEventListener('click', event => {
      const button = event.target.closest('#content button[data-action]');
      if (button) handleAction(button);
    });
    $('tabs')?.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      const tabs = [...document.querySelectorAll('#tabs [data-tab]')];
      const current = tabs.indexOf(document.activeElement);
      if (current < 0) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].focus(); tabs[next].click();
    });
    $('tabs')?.addEventListener('click', event => {
      const button = event.target.closest('[data-tab]'); if (!button) return;
      const tab = button.dataset.tab;
      const discoverQuery = $('searchInput')?.value?.trim() || '';
      if (tab === 'suggestions' && (!state.suggestions.length || !state.recommendations.length || discoverQuery !== state.discoverQuery)) {
        loadRecommendations().then(() => loadSuggestions(true, discoverQuery))
          .then(render).catch(error => setNotice(error.message || 'People discovery could not load. Try again.', 'error'));
      }
      activateTab(tab);
    });
    $('searchButton')?.addEventListener('click', () => $('searchInput')?.focus());
    $('searchInput')?.addEventListener('input', () => {
      applySearch();
      if (state.tab === 'suggestions') {
        clearTimeout(state.searchTimer);
        state.searchTimer = setTimeout(() => loadSuggestions(true, $('searchInput').value.trim()).then(render).catch(error => setNotice(error.message || 'People search failed. Try again.', 'error')), 280);
      }
    });
    $('clearSearchButton')?.addEventListener('click', () => {
      const input = $('searchInput'); if (!input) return;
      input.value = ''; applySearch();
      if (state.tab === 'suggestions') {
        clearTimeout(state.searchTimer);
        state.searchTimer = setTimeout(() => loadSuggestions(true, '').then(render).catch(error => setNotice(error.message || 'People search could not be reset. Try again.', 'error')), 0);
      }
      input.focus();
    });
    $('friendsLoadMore')?.addEventListener('click', async event => {
      const button = event.currentTarget; button.disabled = true; button.textContent = 'Loading…';
      try { await loadSuggestions(false); render(); }
      catch (error) { toast(error.message || 'Could not load more people.', 'error'); }
      finally { button.disabled = false; button.textContent = 'Load more people'; }
    });
    // Connection data is mostly static; refresh only presence in the background.
    // Re-fetching follows, blocks, recommendations and activity every 30s caused
    // avoidable database traffic and repeated full-list rendering.
    const refreshPresenceOnly = rows => {
      if (document.hidden || !navigator.onLine || state.refreshPromise || state.loadError) return;
      const data=Array.isArray(rows)?rows:(window.SPIKE_PRESENCE?.getSnapshot?.()||[]);
      state.presence=new Map(data.map(row=>[String(row.user_id),{online:row.is_online===true,lastSeenAt:row.last_seen_at||null}]));
      state.friends=state.friends.map(person=>({...person,presence:state.presence.get(person.id)||null}));
      render();
    };
    if(window.SPIKE_PRESENCE){
      state.presenceHandler=event=>refreshPresenceOnly(event.detail?.rows);
      window.addEventListener('spike:presence-update',state.presenceHandler);
      refreshPresenceOnly();
    } else {
      state.poll=setInterval(async()=>{if(document.hidden||!navigator.onLine||state.disposed)return;try{await loadPresence();render();}catch(error){console.info('[SPIKE FRIENDS PRESENCE]',error?.message||error);}},60000);
    }
    const refreshIfStale = () => { if (!document.hidden && navigator.onLine && Date.now() - state.lastLoadedAt > 45000) void refresh(); };
    const refreshOnReconnect = () => { if (!state.disposed && navigator.onLine) void refresh({ force: true }); };
    const refreshAfterRestore = event => { if (event.persisted) refreshIfStale(); };
    window.addEventListener('focus', refreshIfStale);
    window.addEventListener('online', refreshOnReconnect);
    window.addEventListener('pageshow', refreshAfterRestore);
    document.addEventListener('visibilitychange', refreshIfStale);
    window.addEventListener('pagehide',event=>{if(event.persisted)return;state.disposed=true;if(state.poll)clearInterval(state.poll);if(state.searchTimer)clearTimeout(state.searchTimer);if(state.presenceHandler)window.removeEventListener('spike:presence-update',state.presenceHandler);window.removeEventListener('focus',refreshIfStale);window.removeEventListener('online',refreshOnReconnect);window.removeEventListener('pageshow',refreshAfterRestore);document.removeEventListener('visibilitychange',refreshIfStale);});
  }

  window.addEventListener('error', event => {
    console.error('[SPIKE FRIENDS WINDOW ERROR]', event.error || event.message);
    const message = event.error?.message || event.message || 'A page script failed to start.';
    if ($('friendsContainer') && !$('friendsAuthState')) showAuthState(message, false);
  });
  window.addEventListener('unhandledrejection', event => {
    console.error('[SPIKE FRIENDS UNHANDLED REJECTION]', event.reason);
    const message = event.reason?.message || 'A background connection failed. You can retry Friends.';
    if ($('friendsContainer') && !$('friendsAuthState')) showAuthState(message, false);
  });
  boot().catch(error => {
    console.error('[SPIKE FRIENDS STARTUP]', error);
    const message = error?.message || 'Friends could not start. Please reload.';
    setNotice(message, 'error');
    showAuthState(message, false);
    const panel = $('friendsAuthState');
    if (panel) panel.setAttribute('role', 'alert');
  });
})();
