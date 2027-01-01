/* SPIKE Universal Search — feed header search experience. */
(() => {
  'use strict';
  if (window.__SPIKE_UNIVERSAL_SEARCH_V1__) return;
  window.__SPIKE_UNIVERSAL_SEARCH_V1__ = true;

  const $ = (id) => document.getElementById(id);
  const overlay = $('spikeAiSearchOverlay');
  const modal = overlay?.querySelector('[role="dialog"]');
  const input = $('spikeAiInput');
  const body = $('spikeAiBody');
  const form = $('spikeSearchForm');
  const closeButton = $('spikeAiClose');
  if (!overlay || !modal || !input || !body || !form) return;

  const RECENT_KEY = 'spike-search-recent-v1';
  const state = { query: '', tab: 'all', people: [], posts: [], topics: [], sequence: 0, timer: 0, busy: false, hasMorePosts: false, previousFocus: null, retryOnReconnect: '' };
  const db = () => window.SPIKE_SUPABASE || window.db;
  const node = (tag, cls, value) => { const item = document.createElement(tag); if (cls) item.className = cls; if (value !== undefined) item.textContent = value; return item; };
  const normalize = (value) => String(value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
  const queryTerm = (value) => normalize(value).replace(/^#/, '').replace(/[\\%_]/g, ' ').replace(/\s+/g, ' ').trim();
  const isNetworkFailure = error => navigator.onLine === false || /network|fetch|timeout|connection|offline|temporarily unavailable/i.test(String(error?.message || '')) || [408, 425, 429].includes(Number(error?.status || error?.statusCode || 0)) || Number(error?.status || error?.statusCode || 0) >= 500;
  const readRecent = () => { try { const value = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); return Array.isArray(value) ? value.filter(x => typeof x === 'string').slice(0, 6) : []; } catch (_) { return []; } };
  const saveRecent = (term) => { if (!term) return; try { const next = [term, ...readRecent().filter(x => x.toLowerCase() !== term.toLowerCase())].slice(0, 6); localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch (_) {} };

  function setBusy(value) { state.busy = value; body.setAttribute('aria-busy', value ? 'true' : 'false'); $('spikeAiGo').disabled = value; $('spikeAiGo').textContent = value ? 'Searching…' : 'Search'; }
  function setTab(tab) {
    state.tab = tab;
    document.querySelectorAll('#spikeSearchTabs [data-search-tab]').forEach(button => {
      const active = button.dataset.searchTab === tab;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      button.tabIndex = active ? 0 : -1;
    });
    render();
  }
  function open() {
    state.previousFocus = document.activeElement;
    overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('spike-search-open');
    renderRecent();
    window.setTimeout(() => input.focus({ preventScroll: true }), 30);
  }
  function close() {
    overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('spike-search-open');
    if (state.timer) window.clearTimeout(state.timer);
    state.sequence++;
    state.retryOnReconnect = '';
    setBusy(false);
    if (state.previousFocus?.isConnected) state.previousFocus.focus({ preventScroll: true });
  }
  function renderRecent() {
    body.replaceChildren();
    const recent = readRecent();
    if (!recent.length) { body.append(node('div', 'spike-ai-empty', 'Search for a person, a phrase in a post, or a hashtag.')); return; }
    const header = node('div', 'spike-search-recent-head'); header.append(node('strong', '', 'Recent searches'));
    const clear = node('button', 'spike-search-clear', 'Clear'); clear.type = 'button'; clear.addEventListener('click', () => { try { localStorage.removeItem(RECENT_KEY); } catch (_) {} renderRecent(); }); header.append(clear); body.append(header);
    const list = node('div', 'spike-search-recent-list');
    recent.forEach(term => { const button = node('button', 'spike-search-recent-item', `↻  ${term}`); button.type = 'button'; button.addEventListener('click', () => { input.value = term; void search(term); }); list.append(button); });
    body.append(list);
  }
  function profileCard(person) {
    const link = node('a', 'spike-search-person'); link.href = `user-profile.html?uid=${encodeURIComponent(person.id)}`;
    const avatar = node('span', 'spike-search-avatar', (person.display_name || person.username || 'S').slice(0, 1).toUpperCase());
    if (person.avatar_path) { const image = node('img'); image.src = person.avatar_path; image.alt = ''; image.loading = 'lazy'; image.decoding = 'async'; image.addEventListener('error', () => image.remove(), { once: true }); avatar.replaceChildren(image); }
    const copy = node('span', 'spike-search-person-copy'); copy.append(node('strong', '', person.display_name || person.username || 'SPIKE member'), node('small', '', `@${person.username || 'member'}`));
    link.append(avatar, copy, node('span', 'spike-search-open-icon', '›')); return link;
  }
  function postCard(post) {
    const card = node('article', 'spike-search-post');
    const author = post.profile?.display_name || post.profile?.username || 'SPIKE member';
    const head = node('a', 'spike-search-post-author', `${author} · @${post.profile?.username || 'member'}`);
    head.href = `user-profile.html?uid=${encodeURIComponent(post.author_id)}`;
    card.append(head, node('p', 'spike-search-post-body', post.body || ''));
    const meta = node('small', 'spike-search-post-meta', new Date(post.created_at).toLocaleDateString()); card.append(meta);
    return card;
  }
  function section(title, items, makeCard, emptyText) {
    const wrap = node('section', 'spike-search-section');
    const heading = node('h3', 'spike-discover-result-heading', title); wrap.append(heading);
    if (!items.length) { wrap.append(node('p', 'spike-search-muted', emptyText)); return wrap; }
    const list = node('div', 'spike-search-result-list'); items.forEach(item => list.append(makeCard(item))); wrap.append(list); return wrap;
  }
  function render() {
    if (!state.query) return;
    body.replaceChildren();
    const selected = state.tab;
    if (selected === 'all' && !state.people.length && !state.posts.length && !state.topics.length) {
      body.append(node('div', 'spike-ai-empty', `No results found for “${state.query}”. Try a shorter phrase or a hashtag.`));
      const footer = node('div', 'spike-search-footer');
      const allButton = node('button', 'spike-search-view-all', 'Open full Explore results'); allButton.type = 'button';
      allButton.addEventListener('click', () => {
        const hub = $('feedV2Hub'); const discoverInput = $('v2DiscoverSearch'); close(); hub?.classList.add('open');
        document.querySelector('main.main')?.classList.add('spike-discover-mode');
        document.querySelectorAll('#feedV2Hub [data-v2-panel]').forEach(panel => panel.classList.toggle('open', panel.dataset.v2Panel === 'discover'));
        document.querySelectorAll('#feedV2Nav [data-v2]').forEach(button => button.classList.toggle('active', button.dataset.v2 === 'discover'));
        if (discoverInput) { discoverInput.value = state.query; $('v2DiscoverGo')?.click(); }
        hub?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      footer.append(allButton); body.append(footer); return;
    }
    if (selected === 'all' || selected === 'people') body.append(section('People', state.people.slice(0, 8), profileCard, 'No matching people found.'));
    if (selected === 'all' || selected === 'posts') body.append(section('Posts', state.posts.slice(0, 10), postCard, 'No matching published posts found.'));
    if (selected === 'all' || selected === 'topics') body.append(section('Topics & hashtags', state.topics.slice(0, 12), tag => {
      const button = node('button', 'spike-search-topic', `${tag.label} · ${tag.count} ${tag.count === 1 ? 'post' : 'posts'}`); button.type = 'button';
      button.addEventListener('click', () => { input.value = tag.label; void search(tag.label); }); return button;
    }, 'No matching hashtags found in the posts returned.'));
    if (!state.people.length && !state.posts.length && !state.topics.length) body.append(node('div', 'spike-ai-empty', `No results found for “${state.query}”. Try a shorter phrase or a hashtag.`));
    const footer = node('div', 'spike-search-footer');
    if ((selected === 'all' || selected === 'posts') && state.hasMorePosts) {
      const more = node('button', 'spike-search-load-more', 'Load more posts'); more.type = 'button';
      more.addEventListener('click', () => void loadMorePosts()); footer.append(more);
    }
    const allButton = node('button', 'spike-search-view-all', 'Open full Explore results'); allButton.type = 'button';
    allButton.addEventListener('click', () => {
      const hub = $('feedV2Hub'); const discoverInput = $('v2DiscoverSearch');
      close(); hub?.classList.add('open'); document.querySelector('main.main')?.classList.add('spike-discover-mode');
      document.querySelectorAll('#feedV2Hub [data-v2-panel]').forEach(panel => panel.classList.toggle('open', panel.dataset.v2Panel === 'discover'));
      document.querySelectorAll('#feedV2Nav [data-v2]').forEach(button => button.classList.toggle('active', button.dataset.v2 === 'discover'));
      if (discoverInput) { discoverInput.value = state.query; $('v2DiscoverGo')?.click(); }
      hub?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    footer.append(allButton); body.append(footer);
  }
  async function search(raw) {
    const term = normalize(raw); const needle = queryTerm(term);
    if (!needle) { state.query = ''; renderRecent(); return; }
    if (needle.length < 2) { body.replaceChildren(node('div', 'spike-ai-empty', 'Enter at least 2 characters to search SPIKE.')); return; }
    if (!db()) { body.replaceChildren(node('div', 'spike-ai-empty', 'SPIKE search is not ready. Please refresh and try again.')); return; }
    if (state.timer) window.clearTimeout(state.timer);
    state.query = term; state.retryOnReconnect = ''; saveRecent(term); const request = ++state.sequence; setBusy(true);
    body.replaceChildren(node('div', 'spike-ai-empty', `Searching SPIKE for “${term}”…`));
    try {
      const pattern = `%${needle}%`;
      const [peopleByName, peopleByHandle, postsResult] = await Promise.all([
        db().from('profiles').select('id,username,display_name,avatar_path').ilike('display_name', pattern).limit(20),
        db().from('profiles').select('id,username,display_name,avatar_path').ilike('username', pattern).limit(20),
        db().from('posts').select('id,author_id,body,visibility,status,created_at').eq('status', 'published').ilike('body', pattern).order('created_at', { ascending: false }).range(0, 29)
      ]);
      if (request !== state.sequence) return;
      if (peopleByName.error) throw peopleByName.error;
      if (peopleByHandle.error) throw peopleByHandle.error;
      if (postsResult.error) throw postsResult.error;
      const unique = new Map(); [...(peopleByName.data || []), ...(peopleByHandle.data || [])].forEach(person => unique.set(person.id, person));
      const people = [...unique.values()].sort((a, b) => {
        const q = needle.toLowerCase(); const score = p => (String(p.username || '').toLowerCase() === q ? 0 : String(p.display_name || '').toLowerCase() === q ? 1 : String(p.username || '').toLowerCase().startsWith(q) ? 2 : 3);
        return score(a) - score(b) || String(a.display_name || a.username || '').localeCompare(String(b.display_name || b.username || ''));
      });
      const posts = postsResult.data || [];
      state.hasMorePosts = posts.length === 30;
      const authorIds = [...new Set(posts.map(post => post.author_id).filter(Boolean))];
      let profiles = [];
      if (authorIds.length) { const result = await db().from('profiles').select('id,username,display_name').in('id', authorIds); if (result.error) throw result.error; profiles = result.data || []; }
      if (request !== state.sequence) return;
      const profileMap = new Map(profiles.map(profile => [profile.id, profile]));
      const hydrated = posts.map(post => ({ ...post, profile: profileMap.get(post.author_id) || {} }));
      const tagCounts = new Map();
      posts.forEach(post => (String(post.body || '').match(/#[a-z0-9_]{2,40}/gi) || []).forEach(tag => { const key = tag.toLowerCase(); tagCounts.set(key, (tagCounts.get(key) || 0) + 1); }));
      const topics = [...tagCounts].map(([label, count]) => ({ label, count })).filter(item => item.label.includes(needle.toLowerCase())).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
      state.people = people; state.posts = hydrated; state.topics = topics; render();
    } catch (error) {
      if (request !== state.sequence) return;
      if (isNetworkFailure(error)) state.retryOnReconnect = term;
      body.replaceChildren();
      const message = node('div', 'spike-ai-empty', error?.message || 'Search could not be completed. Check your connection and try again.'); body.append(message);
      const retry = node('button', 'spike-search-retry', 'Try again'); retry.type = 'button'; retry.addEventListener('click', () => void search(term)); body.append(retry);
    } finally { if (request === state.sequence) setBusy(false); }
  }

  async function loadMorePosts() {
    if (state.busy || !state.hasMorePosts || !state.query) return;
    const request = ++state.sequence; const term = state.query; const needle = queryTerm(term);
    const offset = state.posts.length; setBusy(true);
    const existingFooter = body.querySelector('.spike-search-footer');
    const moreButton = existingFooter?.querySelector('.spike-search-load-more');
    if (moreButton) moreButton.textContent = 'Loading…';
    try {
      const result = await db().from('posts').select('id,author_id,body,visibility,status,created_at').eq('status', 'published').ilike('body', `%${needle}%`).order('created_at', { ascending: false }).range(offset, offset + 29);
      if (request !== state.sequence) return;
      if (result.error) throw result.error;
      const rows = result.data || []; state.hasMorePosts = rows.length === 30;
      const ids = [...new Set(rows.map(row => row.author_id).filter(Boolean))];
      let profiles = [];
      if (ids.length) { const people = await db().from('profiles').select('id,username,display_name').in('id', ids); if (people.error) throw people.error; profiles = people.data || []; }
      if (request !== state.sequence) return;
      const profileMap = new Map(profiles.map(profile => [profile.id, profile]));
      const known = new Set(state.posts.map(post => post.id));
      state.posts.push(...rows.filter(row => !known.has(row.id)).map(row => ({ ...row, profile: profileMap.get(row.author_id) || {} })));
      render();
    } catch (error) {
      if (request !== state.sequence) return;
      const retry = node('button', 'spike-search-retry', 'Retry loading posts'); retry.type = 'button'; retry.addEventListener('click', () => void loadMorePosts()); body.append(retry);
    } finally { if (request === state.sequence) setBusy(false); }
  }

  window.addEventListener('online', () => {
    if (!state.retryOnReconnect || !overlay.classList.contains('open')) return;
    const term = state.retryOnReconnect;
    state.retryOnReconnect = '';
    void search(term);
  });

  $('feedHeaderSearch')?.addEventListener('click', open);
  closeButton.addEventListener('click', close);
  overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
  form.addEventListener('submit', event => { event.preventDefault(); void search(input.value); });
  input.addEventListener('input', () => {
    if (state.timer) window.clearTimeout(state.timer);
    state.sequence++; setBusy(false); state.retryOnReconnect = '';
    const value = normalize(input.value);
    if (!value) { state.query = ''; state.people = []; state.posts = []; state.topics = []; state.hasMorePosts = false; renderRecent(); return; }
    if (value.length >= 2) { body.replaceChildren(node('div', 'spike-ai-empty', 'Searching as you type…')); state.timer = window.setTimeout(() => void search(value), 520); }
    else { state.query = ''; body.replaceChildren(node('div', 'spike-ai-empty', 'Enter at least 2 characters to search SPIKE.')); }
  });
  document.querySelectorAll('#spikeSearchTabs [data-search-tab]').forEach(button => button.addEventListener('click', () => setTab(button.dataset.searchTab)));
  $('spikeSearchTabs')?.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    const tabs = [...document.querySelectorAll('#spikeSearchTabs [data-search-tab]')];
    const current = Math.max(0, tabs.findIndex(tab => tab.dataset.searchTab === state.tab));
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    event.preventDefault(); setTab(tabs[next].dataset.searchTab); tabs[next].focus();
  });
  document.addEventListener('keydown', event => {
    if (!overlay.classList.contains('open')) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href]')].filter(item => item.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  document.querySelectorAll('#spikeSearchTabs [data-search-tab]').forEach(button => { button.tabIndex = button.dataset.searchTab === 'all' ? 0 : -1; });
})();
