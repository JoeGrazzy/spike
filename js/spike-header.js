/* SPIKE Header System — shared primary-header controller.
 * Primary header markup is rendered from spike-header-templates.js; page-specific
 * IDs, controls and accessibility labels are preserved in those central templates.
 * Page mapping lives in spike-header-config.js; visual rules live in one stylesheet.
 */
(function (w, d) {
  'use strict';
  const config = w.SPIKE_HEADER_CONFIG;
  if (!config || w.SpikeHeader) return;

  const page = location.pathname.split('/').filter(Boolean).pop() || 'index.html';
  const entry = config.pages[page];
  let primary = null;

  if (entry) {
    try { primary = d.querySelector(entry.selector); } catch (_) { primary = null; }
  }

  if (primary) {
    primary.dataset.spikePrimaryHeader = 'true';
    primary.dataset.spikeHeaderPage = page;
    primary.setAttribute('data-spike-header-version', config.version);
    if (!primary.hasAttribute('aria-label') && entry.label) primary.setAttribute('aria-label', entry.label + ' header');
  }

  const api = Object.freeze({
    version: config.version,
    page,
    element: primary,
    refresh: function () {
      if (!primary || !primary.isConnected) return false;
      primary.dataset.spikePrimaryHeader = 'true';
      primary.dataset.spikeHeaderPage = page;
      return true;
    },
    getConfig: function () { return entry ? Object.freeze({ selector: entry.selector, label: entry.label }) : null; }
  });
  w.SpikeHeader = api;
  d.documentElement.classList.add('spike-header-system-ready');
  d.dispatchEvent(new CustomEvent('spike:header-ready', { detail: { page: page, element: primary, version: config.version } }));
})(window, document);
