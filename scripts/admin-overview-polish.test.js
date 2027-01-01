import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../admin.html', import.meta.url), 'utf8');
const controller = await readFile(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');

test('Admin overview keeps one compact refresh action beside its heading', () => {
  assert.match(html, /class="admin-section-head admin-overview-head"[\s\S]*?id="adminRefresh"/);
  assert.equal((html.match(/id="adminRefresh"/g) || []).length, 1);
  assert.match(html, /aria-label="Refresh platform overview"/);
  assert.doesNotMatch(html, /<div class="admin-footer-actions">[\s\S]*?id="adminRefresh"/);
});

test('Admin overview hides implementation chatter and timestamp clutter', () => {
  assert.doesNotMatch(html, /Secure owner statistics|automatic refresh every 60 seconds|Registration period|id="adminUpdated"/i);
  assert.doesNotMatch(controller, /Platform overview refreshed\. Unsupported metrics are clearly marked unavailable\./);
  assert.doesNotMatch(controller, /adminUpdated/);
});

test('Admin registration metric retains a deterministic Nigeria-time daily range', () => {
  assert.match(controller, /timeZone: 'Africa\/Lagos'/);
  assert.match(controller, /return \{ start: start\.toISOString\(\), end: end\.toISOString\(\), label: 'today' \};/);
  assert.match(controller, /new_registrations_today: \{ title:'New registrations today'/);
});
