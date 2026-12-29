/* SPIKE Unified 3-Theme Bootstrap (v7)
 * Runs synchronously before paint on every active SPIKE page.
 *
 *   1 · Obsidian Violet     (dark)
 *   2 · Porcelain Daylight  (light)
 *   3 · Jade Carbon         (dark)
 */
(() => {
  try {
    const KEY = 'spike-theme-choice-v3';
    const VERSION_KEY = 'spike-theme-version';
    const VERSION = '7';
    const META = {
      1: { mode: 'dark', slug: 'obsidian-violet' },
      2: { mode: 'light', slug: 'porcelain-daylight' },
      3: { mode: 'dark', slug: 'jade-carbon' }
    };

    const normalize = (raw) => {
      const n = Number.parseInt(raw || '1', 10);
      return n === 1 || n === 2 || n === 3 ? n : 1;
    };

    // Reset any older theme versions cleanly to the new 3-theme palette (preserving 1–3).
    const storedVersion = localStorage.getItem(VERSION_KEY);
    let choice = normalize(localStorage.getItem(KEY));
    if (storedVersion !== VERSION) {
      if (localStorage.getItem(KEY) !== null) {
        const old = Number.parseInt(localStorage.getItem(KEY) || '1', 10);
        if (old === 4) choice = 2; // Legacy light -> Porcelain Daylight
        else if (old === 5) choice = 1; // Legacy dark -> Obsidian Violet
        else choice = normalize(old);
        localStorage.setItem(KEY, String(choice));
      }
      localStorage.setItem(VERSION_KEY, VERSION);
      localStorage.removeItem('spike-theme-2-mode');
      localStorage.removeItem('spike-feed-style');
      localStorage.removeItem('spike-theme');
      localStorage.removeItem('spike-setting-theme_style');
    }

    const theme = META[choice];
    const root = document.documentElement;
    root.dataset.spikeStyle = String(choice);
    root.dataset.theme = theme.mode;
    root.dataset.spikeThemeMode = theme.mode;
    root.dataset.spikeTheme = theme.slug;
    root.dataset.spikeThemeId = String(choice);
    root.dataset.spikeThemeVersion = VERSION;
    root.style.colorScheme = theme.mode;

    // Keep browser UI chrome in sync with the active theme on first paint.
    const THEME_COLOR = { 1: '#08090f', 2: '#f6f7fa', 3: '#070d0b' };
    const color = THEME_COLOR[choice] || THEME_COLOR[1];
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', color);
  } catch (_) {
    /* Storage may be unavailable in restricted browser contexts. */
  }
})();
