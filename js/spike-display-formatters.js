/* Shared backend enum -> human-facing copy contract. Never expose raw event keys. */
(() => {
  'use strict';
  const audiences = Object.freeze({
    public: Object.freeze({ icon: '🌐', label: 'Public', description: 'Anyone on Spike' }),
    followers: Object.freeze({ icon: '👥', label: 'Followers', description: 'People who follow you' }),
    only_me: Object.freeze({ icon: '🔒', label: 'Only me', description: 'Only visible to you' }),
    private: Object.freeze({ icon: '🔒', label: 'Only me', description: 'Only visible to you' })
  });
  const labels = Object.freeze({
    message: 'Message',
    follow_accepted: 'New follower',
    friend_request: 'Friend request'
  });
  const icons = Object.freeze({
    message: '💬',
    follow_accepted: '👤+',
    friend_request: '🤝',
    announcement: '🔔',
    system: '🔔',
    security: '🛡️',
    mention: '@',
    like: '♥',
    comment: '💬'
  });
  const key = value => String(value || 'activity').trim().toLowerCase();
  const humanize = value => key(value).replace(/[_-]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
  function formatEventLabel(value) { const raw = key(value); return labels[raw] || humanize(raw); }
  function formatEventTitle(title, type) {
    const rawTitle = String(title || '').trim();
    const rawType = key(type);
    if (!rawTitle || rawTitle.toLowerCase() === rawType) return formatEventLabel(rawType);
    if (/^[a-z0-9]+(?:[_-][a-z0-9]+)+$/i.test(rawTitle)) return formatEventLabel(rawTitle);
    return rawTitle;
  }
  function formatEventIcon(value) {
    const raw = key(value);
    if (icons[raw]) return icons[raw];
    if (raw.includes('follow')) return '👤+';
    if (raw.includes('friend') || raw.includes('request')) return '🤝';
    if (raw.includes('message') || raw.includes('chat') || raw.includes('comment')) return '💬';
    if (raw.includes('mention')) return '@';
    if (raw.includes('announcement')) return '🔔';
    if (raw.includes('system') || raw.includes('security')) return '⚙️';
    if (raw.includes('like')) return '♥';
    return '🔔';
  }
  const audienceFor = value => audiences[key(value)] || audiences.public;
  window.SPIKE_DISPLAY = Object.freeze({ audiences, labels, icons, audienceFor, formatEventLabel, formatEventTitle, formatEventIcon });
})();
