/* SPIKE Loader Orchestrator v3 — one lifecycle owner for page-level loading. */
(() => {
  'use strict';
  if (window.SpikeLoader?.version === 3) return;

  const active = new Map();
  const registrations = new WeakMap();
  const controllers = new Set();
  let sequence = 0;
  const now = () => window.performance?.now?.() ?? Date.now();
  const safeCall = (fn, detail) => { try { fn?.(detail); } catch (error) { console.error('[SPIKE loader callback]', error); } };

  function begin(name = 'operation', options = {}) {
    const id = `spike-load-${++sequence}`;
    const record = { id, name: String(name), startedAt: now(), ended: false, timeout: null };
    active.set(id, record);
    const timeoutMs = Number(options.timeoutMs);
    if (Number.isFinite(timeoutMs) && timeoutMs > 0) record.timeout = window.setTimeout(() => {
      if (!record.ended) safeCall(options.onTimeout, { id, name: record.name });
    }, timeoutMs);
    let ended = false;
    return Object.freeze({
      id,
      end() {
        if (ended) return false;
        ended = true; record.ended = true;
        if (record.timeout !== null) window.clearTimeout(record.timeout);
        active.delete(id);
        return true;
      },
      get ended() { return ended; }
    });
  }

  function register(elementOrSelector, options = {}) {
    const element = typeof elementOrSelector === 'string' ? document.querySelector(elementOrSelector) : elementOrSelector;
    if (!element) return Object.freeze({ show() { return false; }, hide() { return false; }, fail() { return false; }, update() { return false; }, dispose() { return false; } });
    const existing = registrations.get(element);
    if (existing) return existing;

    const startedAt = now();
    const hideClass = options.hideClass || (element.id === 'spike-feed-loader' ? 'is-hidden' : 'hide');
    const minVisibleMs = Math.max(0, Number(options.minVisibleMs) || 0);
    const retry = options.retryElement || null;
    const title = options.titleElement || element.querySelector('.spike-profile-loader-title, #loaderText');
    const subtitle = options.subtitleElement || element.querySelector('.spike-profile-loader-subtitle, #loaderSubtitle');
    const stage = options.stageElement || element.querySelector('.spike-profile-loader-stage, #loaderStage');
    let hidden = element.hidden || element.classList.contains(hideClass) || element.classList.contains('hidden') || element.classList.contains('is-hidden');
    let disposed = false;
    let hideTimer = null;
    let removeTimer = null;
    let stallTimer = null;

    const clearTimer = key => { if (key !== null) window.clearTimeout(key); };
    const update = values => {
      if (disposed || !values || typeof values !== 'object') return false;
      if (values.title != null && title) title.textContent = String(values.title);
      if (values.subtitle != null && subtitle) subtitle.textContent = String(values.subtitle);
      if (values.stage != null && stage) stage.textContent = String(values.stage);
      return true;
    };
    const show = values => {
      if (disposed) return false;
      clearTimer(hideTimer); clearTimer(removeTimer); hideTimer = removeTimer = null;
      hidden = false;
      element.hidden = false;
      element.removeAttribute('aria-hidden');
      element.classList.remove(hideClass, 'hide', 'hidden', 'is-hidden', 'is-error');
      if (values) update(values);
      if (retry) retry.hidden = true;
      return true;
    };
    const hide = () => {
      if (hidden || disposed) return false;
      hidden = true;
      clearTimer(stallTimer); stallTimer = null;
      const wait = Math.max(0, minVisibleMs - (now() - startedAt));
      hideTimer = window.setTimeout(() => {
        if (disposed) return;
        element.classList.add(hideClass);
        element.setAttribute('aria-hidden', 'true');
        if (options.removeOnHide === true) removeTimer = window.setTimeout(() => {
          if (element.isConnected && element.classList.contains(hideClass)) element.remove();
        }, 360);
      }, wait);
      return true;
    };
    const fail = (message, values = {}) => {
      if (disposed) return false;
      show({ title: values.title || options.errorTitle || 'Still getting things ready', subtitle: message || values.subtitle || options.errorMessage || 'Check your connection and try again.', stage: values.stage || 'NEEDS ATTENTION' });
      element.classList.add('is-error');
      if (retry) retry.hidden = false;
      return true;
    };
    const onRetry = () => {
      if (typeof options.onRetry === 'function') safeCall(options.onRetry, { element });
      else if (options.retry === 'reload') window.location.reload();
    };
    if (retry && (typeof options.onRetry === 'function' || options.retry === 'reload')) retry.addEventListener('click', onRetry);

    const stallMs = Number(options.stallMs);
    if (!hidden && Number.isFinite(stallMs) && stallMs > 0) stallTimer = window.setTimeout(() => {
      if (hidden || disposed) return;
      update({ subtitle: options.stallMessage || 'This is taking longer than usual. Your content is still safe.' , stage: 'TAKING LONGER THAN USUAL' });
      if (retry) retry.hidden = false;
    }, stallMs);

    const dispose = () => {
      if (disposed) return false;
      disposed = true;
      [hideTimer, removeTimer, stallTimer].forEach(clearTimer);
      if (retry && (typeof options.onRetry === 'function' || options.retry === 'reload')) retry.removeEventListener('click', onRetry);
      controllers.delete(api);
      registrations.delete(element);
      return true;
    };
    const api = Object.freeze({ show, hide, fail, update, dispose, element, get hidden() { return hidden; } });
    registrations.set(element, api);
    controllers.add(api);
    return api;
  }

  async function withOperation(name, task, options = {}) {
    if (typeof task !== 'function') throw new TypeError('SPIKE loading task must be a function.');
    const token = begin(name, options);
    const element = options.element || null;
    // Keep the actual child nodes so an icon, nested label, or descendant event
    // listener is restored intact after the operation (including rejection).
    const originalNodes = element ? Array.from(element.childNodes) : [];
    const originalAriaLabel = element?.getAttribute('aria-label');
    if (element) {
      element.setAttribute('aria-busy', 'true');
      element.classList.add('spike-is-loading');
      if (options.loadingText) {
        element.setAttribute('aria-label', String(options.loadingText));
        if (originalNodes.length && element.replaceChildren) element.replaceChildren(document.createTextNode(String(options.loadingText)));
      }
    }
    window.dispatchEvent(new CustomEvent('spike:loading:start', { detail: { id: token.id, name: String(name) } }));
    try { return await task(); }
    finally {
      token.end();
      if (element) {
        element.removeAttribute('aria-busy');
        element.classList.remove('spike-is-loading');
        if (options.loadingText) {
          if (element.replaceChildren) element.replaceChildren(...originalNodes);
          if (originalAriaLabel === null) element.removeAttribute('aria-label');
          else element.setAttribute('aria-label', originalAriaLabel);
        }
      }
      window.dispatchEvent(new CustomEvent('spike:loading:end', { detail: { id: token.id, name: String(name) } }));
    }
  }

  function endAll() {
    for (const record of active.values()) {
      record.ended = true;
      if (record.timeout !== null) window.clearTimeout(record.timeout);
    }
    active.clear();
    for (const controller of [...controllers]) controller.dispose();
  }

  window.addEventListener('pagehide', endAll, { once: true });
  window.SpikeLoader = Object.freeze({ version: 3, begin, register, withOperation, endAll, activeCount: () => active.size, controllerCount: () => controllers.size });
})();
