/* Centralized Admin page startup/runtime error reporting. */
(() => {
  'use strict';

  const report = (message) => {
    const node = document.getElementById('adminStatus');
    if (!node) return;
    node.textContent = message;
    node.dataset.state = 'error';
  };

  window.addEventListener('error', (event) => {
    if (event?.message) report(`Admin script error: ${event.message}`);
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event?.reason;
    if (reason) report(reason.message || 'An admin operation failed to initialize.');
  });
})();
