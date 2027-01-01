/* SPIKE Web Push service worker. Registered only after the user opts in. */
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('push', event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; }
  catch (_) { payload = { body: event.data?.text?.() || 'You have new activity on SPIKE.' }; }
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const notificationsPageVisible = windows.some(client => {
      try { return client.visibilityState === 'visible' && new URL(client.url).pathname.endsWith('/notifications.html'); }
      catch (_) { return false; }
    });
    if (notificationsPageVisible) return;
    const title = String(payload.title || 'SPIKE').slice(0, 120);
    await self.registration.showNotification(title, {
      body: String(payload.body || 'You have new activity on SPIKE.').slice(0, 220),
      icon: payload.icon || '/assets/icon/icon-192.png?v=20270101-brand-v1',
      badge: payload.badge || '/assets/icon/icon-192.png?v=20270101-brand-v1',
      tag: String(payload.tag || 'spike-activity'),
      data: payload.data || { url: '/notifications.html' },
      renotify: false,
    });
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/notifications.html', self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const sameOrigin = windows.find(client => {
      try { return new URL(client.url).origin === self.location.origin; } catch (_) { return false; }
    });
    if (sameOrigin) {
      try {
        if ('navigate' in sameOrigin) await sameOrigin.navigate(target);
        if ('focus' in sameOrigin) return await sameOrigin.focus();
      } catch (error) {
        console.warn('[SPIKE push] Existing window navigation failed; opening destination.', error);
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});
