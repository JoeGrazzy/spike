import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/spike-social-connections.js', import.meta.url), 'utf8');

test('Social connection realtime resubscription removes preserved BFCache channels before creating replacements', () => {
  assert.match(source, /const previousChannels = state\.socialChannels\.splice\(0\)/);
  assert.match(source, /await Promise\.allSettled\(previousChannels\.map\(channel => state\.db\.removeChannel\(channel\)\)\)/);
  assert.match(source, /window\.addEventListener\('pageshow',[\s\S]*?subscribeSocialUpdates\(session\)/);
});

test('Social connection fallback polling stops while hidden and resumes only once when visible', () => {
  assert.match(source, /function stopSocialPolling\(\)/);
  assert.match(source, /function startSocialPolling\(\)/);
  assert.match(source, /if \(state\.pollTimer \|\| document\.hidden\) return/);
  assert.match(source, /document\.addEventListener\('visibilitychange',[\s\S]*?stopSocialPolling\(\)[\s\S]*?startSocialPolling\(\)/);
});
