import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../admin.html', import.meta.url), 'utf8');
const controller = readFileSync(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');

test('audit CSV export is disabled until owner-protected records have loaded', () => {
  assert.match(html, /id="auditExport"[^>]*disabled/);
  assert.match(controller, /state\.auditEvents\s*=\s*rows\.slice\(0,\s*250\)/);
  assert.match(controller, /exportButton\.disabled\s*=\s*state\.auditEvents\.length\s*===\s*0/);
});

test('audit CSV export contains only loaded audit fields and is bounded to 250 rows', () => {
  assert.match(controller, /const rows = state\.auditEvents/);
  assert.match(controller, /rows\.forEach\(row => lines\.push/);
  assert.match(controller, /target_spike_id/);
  assert.match(controller, /previous_state/);
  assert.match(controller, /new_state/);
  assert.match(controller, /reason/);
});

test('audit CSV export neutralizes spreadsheet formulas and escapes CSV quotes', () => {
  assert.match(controller, /\^\[\\s\\u0000-\\u001f\]\*\[=\+\\-@\]/);
  assert.match(controller, /text\.replaceAll\('\"', '\"\"'\)/);
  assert.match(controller, /text = `'\$\{text\}`/);
});

test('audit export uses a temporary object URL and revokes it after download', () => {
  assert.match(controller, /URL\.createObjectURL\(blob\)/);
  assert.match(controller, /link\.download\s*=\s*`spike-audit-loaded-/);
  assert.match(controller, /URL\.revokeObjectURL\(url\)/);
  assert.match(controller, /auditExport.*addEventListener\('click',\s*exportAuditCsv\)/);
});
