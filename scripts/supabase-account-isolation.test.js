import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const config = await readFile(new URL('../js/spike-config.js', import.meta.url), 'utf8');
const cliConfig = await readFile(new URL('../supabase/config.toml', import.meta.url), 'utf8');
const wrangler = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
const validator = await readFile(new URL('./validate-project.js', import.meta.url), 'utf8');

test('browser Supabase configuration targets only the approved fresh project with a publishable key', () => {
  assert.match(config, /https:\/\/becydkeobeascweqagde\.supabase\.co/);
  assert.match(config, /sb_publishable_[A-Za-z0-9_-]{12,}/);
  assert.doesNotMatch(config, /sb_secret_[A-Za-z0-9_-]{12,}/);
  assert.doesNotMatch(config, /service_role|eyJ[A-Za-z0-9_-]{30,}\./);
});

test('Supabase CLI config has no linked project reference', () => {
  assert.doesNotMatch(cliConfig, /^\s*project_id\s*=/m);
});

test('Cloudflare deployment config contains no embedded Supabase URL or secret', () => {
  assert.doesNotMatch(wrangler, /https:\/\/[a-z0-9]{20,30}\.supabase\.co/i);
  assert.doesNotMatch(wrangler, /sb_(?:secret|publishable)_[A-Za-z0-9_-]{12,}/);
  assert.doesNotMatch(wrangler, /SUPABASE_SERVICE_ROLE_KEY\s*[:=]/);
});

test('migration validation is based on local sources, never a historical remote ledger', () => {
  assert.match(validator, /Validate only the checked-in migration source set/);
  assert.doesNotMatch(validator, /expectedRemoteVersions|expectedLocalVersions|known production baseline/);
});

test('account-erasure and web-push Edge Functions remain part of SPIKE source', async () => {
  const root = new URL('../supabase/functions/', import.meta.url);
  const entries = await readdir(root);
  assert.ok(entries.includes('spike-account-erasure'));
  assert.ok(entries.includes('send-web-push'));
});


test('historical no-op and retired migrations are kept outside Supabase CLI discovery', async () => {
  const active = await readdir(new URL('../supabase/migrations/', import.meta.url));
  const quarantine = await readdir(new URL('../supabase/migrations-legacy-quarantine/', import.meta.url));
  assert.ok(quarantine.length >= 70, 'legacy placeholders should remain quarantined for traceability');
  assert.equal(active.some(name => /retired_legacy_migration/i.test(name)), false);
  assert.equal(active.some(name => /20261119112435_spike_user_moderation_controls_v1/i.test(name)), false);
  assert.ok(quarantine.includes('20261119112435_spike_user_moderation_controls_v1.sql'));
});
