/* SPIKE Header System — page registry. Keep primary-header selectors here. */
(function (w) {
  'use strict';
  const pages = {
  "admin.html": {
    "selector": "header.wallet-top",
    "label": "SPIKE Admin"
  },
  "feed.html": {
    "selector": "body > header.header",
    "label": "Feed"
  },
  "followers.html": {
    "selector": "header.social-top",
    "label": "Followers"
  },
  "friends.html": {
    "selector": "header.friends-header",
    "label": "Friends"
  },
  "help.html": {
    "selector": "header.hc-header",
    "label": "Help"
  },
  "whats-new.html": {
    "selector": "header.hc-header",
    "label": "What’s New"
  },
  "index.html": {
    "selector": "header.access-topbar",
    "label": "Welcome"
  },
  "legal-center.html": {
    "selector": "header.top",
    "label": "Legal centre"
  },
  "message.html": {
    "selector": "header.msg-topbar",
    "label": "Conversation"
  },
  "messages.html": {
    "selector": "div.msg-app > header.msg-topbar",
    "label": "Messages"
  },
  "notifications.html": {
    "selector": "header.notifications-header",
    "label": "Notifications"
  },
  "policy.html": {
    "selector": "header.top",
    "label": "Policy"
  },
  "profile.html": {
    "selector": "body > header.header",
    "label": "Profile"
  },
  "recovery_password.html": {
    "selector": "header.brand",
    "label": "Password recovery"
  },
  "referrals.html": {
    "selector": "header.ref-top",
    "label": "Referrals"
  },
  "room.html": {
    "selector": "div.room-shell > header.room-header",
    "label": "Room"
  },
  "rooms.html": {
    "selector": "div.rooms-app > header.rooms-topbar",
    "label": "Rooms"
  },
  "settings.html": {
    "selector": "header.top",
    "label": "Settings"
  },
  "user-profile.html": {
    "selector": "body > header.header",
    "label": "Member profile"
  },
  "wallet.html": {
    "selector": "header.wallet-top.wallet-brandbar",
    "label": "SPIKE Wallet"
  }
};
  w.SPIKE_HEADER_CONFIG = Object.freeze({
    version: '1.0.1',
    defaultHeight: 76,
    compactFeedHeight: 68,
    pages: Object.freeze(pages)
  });
})(window);
