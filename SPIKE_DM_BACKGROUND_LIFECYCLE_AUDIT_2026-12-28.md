# SPIKE DM Background & Lifecycle Reliability Audit — 2026-12-28

## Changes made

- DM inbox and open conversation now reconcile their latest server state when the browser returns to the foreground, the page is restored from the back/forward cache, or network connectivity returns.
- Open conversations reload recent messages, update the current user's read receipt, and refresh the peer read receipt/presence on resume.
- Inbox resume refreshes the latest conversation previews, unread state, and presence.
- Inbox realtime reconnect reconciliation now skips the initial subscription callback, avoiding a redundant concurrent fetch during startup.
- Notifications page refreshes its list after resume/reconnect and queues a refresh if one is already in progress.
- Header unread notification badge refreshes after focus, visibility restoration, network recovery, page restoration, and realtime reconnect. Forced refreshes arriving during an in-flight request are queued rather than lost.
- Notification sound is not played for an incoming notification event while the notification page is hidden.

## Important capability boundary

The current Cloudflare Worker only serves static assets. This project does not currently contain a service-worker push handler, browser push subscription flow, or server-side push delivery implementation. Realtime events and resume reconciliation improve in-app updates while the page is running and when the user returns, but cannot guarantee alerts while the browser/app is fully closed or suspended. Implementing true background push would require a separate, deliberate service-worker and server delivery feature, including permission UX and secure subscription storage.

## Verification

- `npm test`: 86 tests passed, including new background lifecycle coverage and messages page smoke tests.
- `npm run check`: passed; 61 JavaScript files, 28 HTML pages, 65 CSS files, local references, Worker config, and migration baseline validated.
- No database schema changes or migrations applied.
- No staging branch created.
- No live authenticated multi-account/device test was possible in this static project audit.
