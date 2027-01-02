import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const packageJson = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const preflight = fs.readFileSync(new URL('./deploy-preflight.js', import.meta.url), 'utf8');

test('Cloudflare deploy command requires the explicit safety preflight first', () => {
  assert.match(packageJson.scripts.deploy, /^npm run deploy:preflight && wrangler deploy$/);
});

test('deploy preflight runs project validation and fresh-project isolation', () => {
  assert.match(preflight, /\['run', 'check'\]/);
  assert.match(preflight, /\['run', 'supabase:isolation'\]/);
  assert.match(preflight, /process\.exit\(result\.status \|\| 1\)/);
});

test('deploy preflight does not run Supabase migration or remote database commands', () => {
  assert.doesNotMatch(preflight, /db\s+(?:push|pull|reset|repair)|migration\s+up/i);
});
