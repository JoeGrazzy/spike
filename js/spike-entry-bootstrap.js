/* Small, bounded entry bootstrap.
 * Manages offline status and guarantees auth initializes without relying on dynamic ES imports.
 */
(() => {
  'use strict';

  const status = document.getElementById('status');
  const showError = (message) => {
    if (!status) return;
    status.textContent = message;
    status.className = 'status show error';
  };

  const connectionStatus = document.getElementById('connectionStatus');
  const updateConnection = () => {
    if (!connectionStatus) return;
    const offline = navigator.onLine === false;
    connectionStatus.hidden = !offline;
    connectionStatus.textContent = offline
      ? 'You appear to be offline. SPIKE will reconnect when your internet connection returns.'
      : '';
  };
  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);
  updateConnection();

  const deadline = Date.now() + 12000;
  const start = () => {
    if (window.SPIKE_AUTH_READY) return;
    if (window.SPIKE_SUPABASE_READY && window.SPIKE_SUPABASE && typeof window.SPIKE_INIT_AUTH === 'function') {
      try {
        if (window.SPIKE_INIT_AUTH()) return;
      } catch (error) {
        console.error('[SPIKE entry auth]', error);
        showError(`SPIKE could not start secure sign-in: ${error?.message || 'Please reload the page.'}`);
        return;
      }
    }
    if (Date.now() >= deadline) {
      const reason = !navigator.onLine
        ? 'You are offline. Reconnect and reload the page.'
        : 'Secure sign-in could not initialize. Reload the page. If this keeps happening, clear site data for this domain.';
      showError(reason);
      return;
    }
    window.setTimeout(start, 80);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
