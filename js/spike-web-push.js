/* SPIKE standards-based Web Push enrollment and cross-device notification preferences. */
(() => {
  'use strict';
  const PUBLIC_VAPID_KEY = 'BAcEd4K1zA-j4jnGp2rEz7FcfVWa5a7q3Gwpvhs3t8MojZhOuypVEzFu7K-vEGYpS63kiUKpcHEdjusl6qRLiyk';
  const $ = id => document.getElementById(id);
  const toggle = $('spikePushEnabled');
  const status = $('spikePushStatus');
  if (!toggle || !status) return;
  const client = () => window.SPIKE_PLATFORM?.getClient?.() || window.SPIKE_SUPABASE || window.db;
  const prefIds = {
    likes: 'np_likes', comments: 'np_comments', mentions: 'np_mentions', follows: 'np_follows',
    friend_requests: 'np_friend_requests', messages: 'np_messages', coins: 'np_coins',
    purchases: 'np_purchases', announcements: 'np_announcements', system: 'np_system',
  };
  const say = (message, bad = false) => { status.textContent = message; status.dataset.state = bad ? 'error' : 'normal'; };
  const decodeKey = value => {
    const padded = value + '='.repeat((4 - value.length % 4) % 4);
    const raw = atob(padded.replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(raw, char => char.charCodeAt(0));
  };
  const getUser = async () => {
    const session = await window.SPIKE_PLATFORM?.getSession?.();
    if (!session?.user) throw new Error('Sign in to enable push notifications.');
    return session.user;
  };
  const registration = () => navigator.serviceWorker.getRegistration('/');
  const readPreferences = () => {
    const result = {};
    for (const [key, id] of Object.entries(prefIds)) result[key] = $(id)?.checked !== false;
    return result;
  };
  const applyPreferences = preferences => {
    for (const [key, id] of Object.entries(prefIds)) if (typeof preferences?.[key] === 'boolean' && $(id)) $(id).checked = preferences[key];
    try {
      const saved = JSON.parse(localStorage.getItem('spike-settings-local-v1') || '{}');
      for (const [key, id] of Object.entries(prefIds)) if (typeof preferences?.[key] === 'boolean') saved[id] = preferences[key];
      localStorage.setItem('spike-settings-local-v1', JSON.stringify(saved));
    } catch (_) { /* The cloud record remains authoritative for push delivery. */ }
  };
  async function syncPreferences(preferCloud = false) {
    const db = client();
    const user = await getUser();
    if (!db) throw new Error('SPIKE account services are not ready.');
    if (preferCloud) {
      const { data, error } = await db.from('spike_notification_preferences').select('preferences').eq('user_id', user.id).maybeSingle();
      if (error) throw error;
      if (data?.preferences) applyPreferences(data.preferences);
      else {
        const { error: saveError } = await db.from('spike_notification_preferences').upsert({ user_id: user.id, preferences: readPreferences(), updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        if (saveError) throw saveError;
      }
    } else {
      const { error } = await db.from('spike_notification_preferences').upsert({ user_id: user.id, preferences: readPreferences(), updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
      if (error) throw error;
    }
  }
  async function enable() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) throw new Error('Push notifications are not supported by this browser. Install or open SPIKE in a supported browser.');
    if (Notification.permission === 'denied') throw new Error('Notifications are blocked in your browser settings. Allow SPIKE notifications there, then try again.');
    const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (permission !== 'granted') throw new Error('Notification permission was not granted.');
    const user = await getUser();
    const db = client();
    if (!db) throw new Error('SPIKE account services are not ready.');
    const sw = await navigator.serviceWorker.register('/spike-push-sw.js', { scope: '/' });
    await navigator.serviceWorker.ready;
    let subscription = await sw.pushManager.getSubscription();
    if (!subscription) subscription = await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodeKey(PUBLIC_VAPID_KEY) });
    const value = subscription.toJSON();
    try {
      const { error } = await db.from('spike_push_subscriptions').upsert({
        user_id: user.id,
        endpoint: value.endpoint,
        p256dh: value.keys?.p256dh,
        auth: value.keys?.auth,
        content_encoding: 'aes128gcm',
        user_agent: navigator.userAgent.slice(0, 500),
        updated_at: new Date().toISOString(),
        disabled_at: null,
      }, { onConflict: 'endpoint' });
      if (error) throw error;
    } catch (error) {
      await subscription.unsubscribe().catch(() => false);
      throw error;
    }
    toggle.checked = true;
    say('Push notifications are enabled on this device.');
  }
  async function disable() {
    const user = await getUser();
    const db = client();
    const sw = await registration();
    const subscription = await sw?.pushManager?.getSubscription();
    if (subscription) {
      const { error } = await db.from('spike_push_subscriptions').delete().eq('user_id', user.id).eq('endpoint', subscription.endpoint);
      if (error) throw error;
      await subscription.unsubscribe();
    }
    toggle.checked = false;
    say('Push notifications are turned off on this device.');
  }
  async function load() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      toggle.disabled = true;
      say('This browser does not support Web Push.');
      return;
    }
    if (Notification.permission === 'denied') {
      toggle.disabled = true;
      say('Notifications are blocked in browser settings.');
      return;
    }
    try {
      const sw = await registration();
      const subscription = await sw?.pushManager?.getSubscription();
      toggle.checked = !!subscription;
      if (subscription) {
        const user = await getUser();
        const db = client();
        const value = subscription.toJSON();
        const { error } = await db.from('spike_push_subscriptions').upsert({ user_id: user.id, endpoint: value.endpoint, p256dh: value.keys?.p256dh, auth: value.keys?.auth, content_encoding: 'aes128gcm', user_agent: navigator.userAgent.slice(0, 500), updated_at: new Date().toISOString(), disabled_at: null }, { onConflict: 'endpoint' });
        if (error) throw error;
        say('Push notifications are enabled on this device.');
      } else say('Off on this device. Turn it on to receive alerts when SPIKE is closed.');
    } catch (error) { say(error.message || 'Push status could not be checked.', true); }
  }
  toggle.addEventListener('change', async () => {
    toggle.disabled = true;
    try { if (toggle.checked) await enable(); else await disable(); }
    catch (error) { toggle.checked = false; say(error.message || 'Push settings could not be updated.', true); }
    finally { toggle.disabled = false; }
  });
  window.addEventListener('spike:settings-ready', () => {
    syncPreferences(true).catch(error => console.warn('[SPIKE push preferences] cloud load failed', error));
    load();
  });
  window.addEventListener('spike:settings-saved', () => {
    syncPreferences(false).then(() => say('Settings saved, including your notification preferences.')).catch(error => say(`Settings saved locally, but notification preferences could not sync: ${error.message}`, true));
  });
})();
