/* SPIKE shared runtime hardening: error reporting, menu/nav sync, network state. */
(function () {
  'use strict';
  if (window.__SPIKE_UI_FIX__) return;
  window.__SPIKE_UI_FIX__ = true;

  function syncMenuNav() {
    const body = document.body;
    if (!body) return;
    const open = !!document.querySelector(
      '.spike-menu-overlay.open, .spike-menu-overlay[aria-hidden="false"], ' +
      '.overlay.open[id*="menu" i], [id*="menu" i].open, .side-menu.open, .drawer.open'
    );
    body.classList.toggle('spike-menu-nav-hidden', open);
    document.documentElement.classList.toggle('spike-menu-nav-hidden', open);
  }

  document.addEventListener('click', function () { queueMicrotask(syncMenuNav); }, true);
  // Menu visibility is event-driven. A 750ms polling loop made every page
  // wake continuously even when the user was idle; observe only relevant DOM
  // state changes instead.
  let menuObserver = null;
  function startMenuSync() {
    if (menuObserver || document.visibilityState !== 'visible') return;
    syncMenuNav();
    if (typeof MutationObserver === 'function' && document.body) {
      menuObserver = new MutationObserver(function () { syncMenuNav(); });
      menuObserver.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class', 'aria-hidden']
      });
    }
  }
  function stopMenuSync() {
    if (!menuObserver) return;
    menuObserver.disconnect();
    menuObserver = null;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') startMenuSync();
    else stopMenuSync();
  });
  window.addEventListener('pagehide', stopMenuSync);
  window.addEventListener('pageshow', startMenuSync);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startMenuSync, { once: true });
  } else startMenuSync();
  window.addEventListener('online', function () { window.dispatchEvent(new CustomEvent('spike-network-status', { detail: { online: true } })); });
  window.addEventListener('offline', function () { window.dispatchEvent(new CustomEvent('spike-network-status', { detail: { online: false } })); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncMenuNav, { once: true }); else syncMenuNav();
})();
