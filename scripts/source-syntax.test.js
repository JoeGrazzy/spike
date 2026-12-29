import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
function collectJavaScript(directory) {
  const files = [];
  for (const entry of readdirSync(directory)) {
    const fullPath = join(directory, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      if (['node_modules', '.git', '.wrangler'].includes(entry)) continue;
      files.push(...collectJavaScript(fullPath));
    } else if (entry.endsWith('.js')) {
      files.push(fullPath);
    }
  }
  return files;
}

test('all first-party JavaScript files parse without syntax errors', () => {
  const files = collectJavaScript(root).filter(path => !path.endsWith('/js/supabase.min.js'));
  const failures = [];
  for (const file of files) {
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (result.status !== 0) {
      failures.push(`${relative(root, file)}\\n${result.stderr || result.stdout}`);
    }
  }
  assert.deepEqual(failures, [], failures.join('\\n\\n'));
});
