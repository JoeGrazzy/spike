/* RLS-scoped unread notification badges for the feed header. */
(() => {
  'use strict';
  if (window.__SPIKE_NOTIFICATION_BADGES_V1__) return;
  window.__SPIKE_NOTIFICATION_BADGES_V1__ = true;
  const db = () => window.SPIKE_SUPABASE || window.db;
  let channel = null, user = null, refreshPromise = null, lastRefreshAt = 0, refreshQueued = false;
  function paint(count) {
    document.querySelectorAll('[data-spike-notification-badge]').forEach(link => {
      const badge = link.querySelector('.spike-notification-badge-count');
      if (badge) { badge.textContent = count > 99 ? '99+' : String(count); badge.hidden = count < 1; }
      link.setAttribute('aria-label', count ? `Notifications, ${count} unread` : 'Notifications, no unread alerts');
      link.title = count ? `${count} unread notifications` : 'Notifications';
    });
  }
  async function refresh(force = false) {
    if (refreshPromise) { if (force) refreshQueued = true; return refreshPromise; }
    if (!force && Date.now() - lastRefreshAt < 1200) return;
    lastRefreshAt = Date.now();
    refreshPromise = refreshCount().finally(() => {
      refreshPromise = null;
      if (refreshQueued) { refreshQueued = false; queueMicrotask(() => refresh(true).catch(console.warn)); }
    });
    return refreshPromise;
  }
  async function refreshCount() {
    const client = db(); if (!client) return;
    const { data, error } = await client.auth.getUser();
    if (error || !data?.user) { paint(0); return; }
    user = data.user;
    const { count, error: queryError } = await client.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('is_read', false);
    if (queryError) { console.warn('[SPIKE notification badge]', queryError.message); return; }
    paint(count || 0);
    if (!channel) channel = client.channel(`spike-header-notifications-${user.id}`).on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, () => refresh(true)).subscribe((status, error) => {
      if (status === 'SUBSCRIBED' && badgeChannelHasSubscribed) refresh(true).catch(console.warn);
      if (status === 'SUBSCRIBED') badgeChannelHasSubscribed = true;
      if (['CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(status)) console.warn('[SPIKE notification badge] realtime unavailable', status, error || '');
    });
  }
  let badgeChannelHasSubscribed = false;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => refresh().catch(console.warn), { once: true }); else refresh().catch(console.warn);
  window.addEventListener('focus', () => refresh(true).catch(console.warn));
  window.addEventListener('online', () => refresh(true).catch(console.warn));
  window.addEventListener('pageshow', () => refresh(true).catch(console.warn));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(true).catch(console.warn); });
  window.addEventListener('pagehide', event => { if (event.persisted) return; if (channel && db()) db().removeChannel(channel); channel = null; });
})();
