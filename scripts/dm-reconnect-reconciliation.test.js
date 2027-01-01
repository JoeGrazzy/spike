import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-messages.js', import.meta.url), 'utf8');

test('DM thread reconciles message history and read state after realtime reconnect', () => {
  assert.match(source, /let threadHasSubscribed = false/);
  assert.match(source, /const recovered = threadHasSubscribed;\s*threadHasSubscribed = true/);
  assert.match(source, /if \(recovered\) reconcileThreadAfterReconnect\(\)/);
  assert.match(source, /threadReconcilePromise = \(async \(\) => \{\s*await loadMessages\(\);\s*await markRead\(\);\s*await refreshReadReceipt\(\);/);
});

test('DM reconnect and browser resume share one in-flight reconciliation', () => {
  assert.match(source, /if \(threadReconcilePromise\) return threadReconcilePromise/);
  assert.match(source, /threadReconcilePromise = null/);
  assert.match(source, /await reconcileThreadAfterReconnect\(\);\s*await refreshThreadPresence\(\)/);
});

test('DM thread subscription resets its reconnect marker for the active conversation', () => {
  assert.match(source, /function subscribeThread\(\) \{\s*threadHasSubscribed = false;/);
});
