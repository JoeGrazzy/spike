import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');

test('Admin moderation requires confirmation before resolving or dismissing a report', () => {
  assert.match(source, /if \(action === 'resolved' \|\| action === 'dismissed'\)/);
  assert.match(source, /window\.spikeDialog\.confirm\(/);
  assert.match(source, /if \(!confirmed\) return/);
  assert.match(source, /action === 'dismissed' \? 'danger' : 'success'/);
  assert.match(source, /updateReport\(button\.dataset\.reportId, action, reviewReason\.trim\(\)\)/);
  assert.match(source, /spike_admin_review_report/);
  assert.match(source, /required: true/);
});

test('Every moderation decision records a required review reason through the guarded RPC', () => {
  assert.match(source, /Record the reason for this moderation decision/);
  assert.match(source, /p_review_reason: reviewReason/);
  assert.match(source, /spike_admin_get_report_review_events/);
  assert.match(source, /Review decision history/);
});

test('Mark investigating remains a direct reversible queue action', () => {
  assert.match(source, /\['reviewing', 'Mark investigating'\]/);
  assert.match(source, /action === 'resolved' \|\| action === 'dismissed'/);
});
