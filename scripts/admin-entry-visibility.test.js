import { readSpikePage } from './spike-page-source.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (file) => file.endsWith('.html') ? readSpikePage(file) : fs.readFileSync(path.join(root, file), 'utf8');

test('Admin Tools entry exists only in the Feed header', () => {
  const htmlFiles = fs.readdirSync(root).filter((name) => name.endsWith('.html'));
  const entryPages = htmlFiles.filter((name) => /feedAdminEntry|id=["']adminBtn["']|id=["']menuAdmin["']/.test(read(name)));
  assert.deepEqual(entryPages, ['feed.html']);
  const feed = read('feed.html');
  assert.match(feed, /class="feed-admin-entry" data-admin-access="checking" id="feedAdminEntry"/);
  assert.match(feed, /js\/spike-owner-admin-entry\.js/);
});

test('Admin Tools visibility requires the exact owner email and active admin profile', () => {
  const source = read('js/spike-owner-admin-entry.js');
  const feed = read('feed.html');
  assert.match(source, /eletexjoeytex@gmail\.com/);
  assert.match(source, /profile\?\.role === 'admin'/);
  assert.match(source, /profile\?\.account_status === 'active'/);
  assert.match(source, /\? 'active' : 'no-access'/);
  assert.match(source, /setState\('no-access'\)/);
  assert.match(source, /setState\('signedout'\)/);
  assert.match(source, /setState\('unavailable'\)/);
  assert.match(source, /dataset\.adminAccess/);
  assert.match(source, /window\.location\.assign\('admin\.html'\)/);
  const css = read('css/feed-experience-bundle.css');
  assert.match(css, /data-admin-access=\"active\"/);
  assert.match(css, /data-admin-access=\"no-access\"/);
  assert.match(css, /data-admin-access=\"checking\"/);
  assert.doesNotMatch(feed, /class=\"feed-admin-entry\" hidden/);
});

test('Admin page and database owner policy retain independent authorization checks', () => {
  const guard = read('js/spike-supabase-guard.js');
  const controller = read('js/spike-admin-controller.js');
  const migrations = fs.readdirSync(path.join(root, 'supabase/migrations'));
  const ownerMigration = migrations.find((name) => name.includes('spike_single_owner_admin_access'));
  assert.ok(ownerMigration, 'owner-only database migration exists');
  assert.match(guard, /profile\.role !== 'admin'/);
  assert.match(guard, /eletexjoeytex@gmail\.com/);
  assert.match(controller, /profile\.role !== 'admin'/);
  assert.match(controller, /eletexjoeytex@gmail\.com/);
  assert.match(read(path.join('supabase/migrations', ownerMigration)), /lower\(u\.email\) = 'eletexjoeytex@gmail\.com'/);
});
