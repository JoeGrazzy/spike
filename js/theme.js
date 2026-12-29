/* SPIKE Unified 3-Theme Controller (v7)
 * Single canonical runtime registry & switcher for all SPIKE pages.
 *
 *   1 · Obsidian Violet     (dark)
 *   2 · Porcelain Daylight  (light)
 *   3 · Jade Carbon         (dark)
 */
(function () {
  'use strict';

  const KEY = 'spike-theme-choice-v3';
  const VERSION_KEY = 'spike-theme-version';
  const VERSION = '7';

  const THEMES = Object.freeze([
    Object.freeze({
      id: 1,
      slug: 'obsidian-violet',
      name: 'Obsidian Violet',
      short: 'Obsidian',
      mode: 'dark',
      signature: 'Deep obsidian canvas, indigo-violet accent, low-glare depth'
    }),
    Object.freeze({
      id: 2,
      slug: 'porcelain-daylight',
      name: 'Porcelain Daylight',
      short: 'Porcelain',
      mode: 'light',
      signature: 'Crisp paper-white surfaces, sapphire blue, editorial clarity'
    }),
    Object.freeze({
      id: 3,
      slug: 'jade-carbon',
      name: 'Jade Carbon',
      short: 'Jade',
      mode: 'dark',
      signature: 'Botanical carbon dark mode, luminous jade emerald, calm focus'
    })
  ]);

  const byId = new Map(THEMES.map((t) => [t.id, t]));

  const normalize = (value) => {
    const n = Number.parseInt(value, 10);
    if (byId.has(n)) return n;
    if (n === 4) return 2;
    if (n === 5) return 1;
    return 1;
  };

  function read() {
    try {
      return normalize(localStorage.getItem(KEY));
    } catch (_) {
      return 1;
    }
  }

  function syncMetaThemeColor() {
    try {
      const bg = getComputedStyle(document.documentElement).getPropertyValue('--spike-bg').trim();
      if (!bg) return;
      let meta = document.querySelector('meta[name="theme-color"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'theme-color';
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', bg);
    } catch (_) {}
  }

  function apply(value, persist = true) {
    const id = normalize(value);
    const theme = byId.get(id) || THEMES[0];
    const root = document.documentElement;

    root.dataset.spikeStyle = String(id);
    root.dataset.theme = theme.mode;
    root.dataset.spikeThemeMode = theme.mode;
    root.dataset.spikeTheme = theme.slug;
    root.dataset.spikeThemeId = String(id);
    root.dataset.spikeThemeVersion = VERSION;
    root.style.colorScheme = theme.mode;
    window.__SPIKE_STYLE__ = id;

    if (persist) {
      try {
        localStorage.setItem(KEY, String(id));
        localStorage.setItem(VERSION_KEY, VERSION);
        localStorage.removeItem('spike-theme-2-mode');
        localStorage.removeItem('spike-feed-style');
        localStorage.removeItem('spike-theme');
        localStorage.removeItem('spike-setting-theme_style');
      } catch (_) {}
    }

    syncMetaThemeColor();
    document.dispatchEvent(new CustomEvent('spike:theme-change', {
      detail: { id, slug: theme.slug, name: theme.name, mode: theme.mode, version: Number(VERSION) }
    }));
    return id;
  }

  function next() {
    return apply((read() % THEMES.length) + 1);
  }

  window.SPIKE_THEMES = THEMES;
  window.SPIKE_THEME = {
    get: () => normalize(window.__SPIKE_STYLE__ || read()),
    set: apply,
    list: () => THEMES,
    getMode: () => (byId.get(normalize(window.__SPIKE_STYLE__ || read())) || THEMES[0]).mode,
    setMode: () => (byId.get(normalize(window.__SPIKE_STYLE__ || read())) || THEMES[0]).mode,
    next,
    cycle: next,
    hasStored: () => {
      try {
        return localStorage.getItem(KEY) !== null;
      } catch (_) {
        return false;
      }
    }
  };

  apply(read(), false);

  window.addEventListener('storage', (event) => {
    if (event.key === KEY) apply(event.newValue, false);
  });

  function wireControls() {
    // 1. Cycle buttons (#spikeThemeSwitch, [data-spike-theme-switch])
    for (const btn of document.querySelectorAll('#spikeThemeSwitch,[data-spike-theme-switch]')) {
      if (btn.dataset.spikeThemeWired === VERSION) continue;
      btn.dataset.spikeThemeWired = VERSION;
      const sync = () => {
        const id = window.SPIKE_THEME.get();
        const theme = byId.get(id) || THEMES[0];
        const text = `Change theme · ${theme.name} · ${id} of ${THEMES.length}`;
        btn.title = text;
        btn.setAttribute('aria-label', text);
        const label = btn.querySelector('[data-theme-label],#styleLabel');
        if (label) label.textContent = theme.name;
      };
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        next();
        sync();
      }, true);
      document.addEventListener('spike:theme-change', sync, { passive: true });
      sync();
    }

    // 2. Direct theme buttons ([data-spike-theme-set="1|2|3"])
    const directBtns = document.querySelectorAll('[data-spike-theme-set]');
    if (directBtns.length) {
      const syncDirect = () => {
        const activeId = window.SPIKE_THEME.get();
        for (const btn of directBtns) {
          const isMatch = normalize(btn.dataset.spikeThemeSet) === activeId;
          btn.classList.toggle('active', isMatch);
          btn.setAttribute('aria-pressed', String(isMatch));
        }
      };
      for (const btn of directBtns) {
        if (btn.dataset.spikeThemeSetWired === VERSION) continue;
        btn.dataset.spikeThemeSetWired = VERSION;
        btn.addEventListener('click', () => {
          apply(btn.dataset.spikeThemeSet, true);
          syncDirect();
        });
      }
      document.addEventListener('spike:theme-change', syncDirect, { passive: true });
      syncDirect();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireControls, { once: true });
  } else {
    wireControls();
  }
})();
