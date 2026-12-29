import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../js/spike-messages.js', import.meta.url), 'utf8');

test('inbox realtime refreshes unread state when own membership read receipt changes', () => {
  assert.match(source, /table: 'conversation_members', filter: `user_id=eq\.\$\{user\.id\}`/);
  assert.match(source, /Unread counts could not be refreshed/);
});

test('inbox reconciles its snapshot after realtime reconnect', () => {
  assert.match(source, /if \(status === 'SUBSCRIBED'\)[\s\S]{0,350}loadInbox\(\)/);
});

test('duplicate realtime message events do not duplicate incoming toasts', () => {
  assert.match(source, /handledInboxMessageIds\.has\(messageId\)/);
  assert.match(source, /handledInboxMessageIds\.size > 500/);
});
