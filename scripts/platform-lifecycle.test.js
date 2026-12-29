import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-platform-bootstrap.js', import.meta.url), 'utf8');

test('Android device ownership polling pauses while the page is hidden and resumes on return', () => {
  assert.match(source, /const startAndroidDeviceChecks = \(\) => \{/);
  assert.match(source, /const stopAndroidDeviceChecks = \(\) => \{/);
  assert.match(source, /document\.visibilityState === 'hidden'\) return;/);
  assert.match(source, /if \(document\.visibilityState === 'hidden'\) \{ stopHeartbeat\(\); stopPresence\(\); stopAndroidDeviceChecks\(\); \}/);
  assert.match(source, /else \{ startHeartbeat\(\); startPresence\(\); startAndroidDeviceChecks\(\); void touchSpikeActivity\(\); \}/);
  assert.match(source, /window\.addEventListener\('pageshow',[\s\S]*?startAndroidDeviceChecks\(\)/);
  assert.match(source, /window\.addEventListener\('pagehide',[^\n]*stopAndroidDeviceChecks\(\)/);
});

test('Android device polling remains session- and registration-gated', () => {
  assert.match(source, /!isAndroidDevice \|\| !androidDeviceRegistered \|\| !currentSession\?\.user \|\| androidDeviceLogoutStarted/);
  assert.match(source, /androidDeviceRegistered = true;\s*startAndroidDeviceChecks\(\)/);
  assert.match(source, /stopAndroidDeviceChecks\(\);\s*try \{ await client\.auth\.signOut\(\{ scope: 'local' \}\)/);
});

test('presence refresh no longer carries an unused busy flag', () => {
  assert.doesNotMatch(source, /presenceBusy/);
});
