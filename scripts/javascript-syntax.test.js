import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const sourceDirectories = ['js', 'scripts', 'tests'];

function collectJavaScript(directory) {
  const absolute = resolve(root, directory);
  let files = [];
  for (const entry of readdirSync(absolute, { withFileTypes: true })) {
    const path = resolve(absolute, entry.name);
    if (entry.isDirectory()) files = files.concat(collectJavaScript(relative(root, path)));
    else if (entry.isFile() && entry.name.endsWith('.js')) files.push(path);
  }
  return files;
}

const sourceFiles = [...new Set(sourceDirectories.flatMap(collectJavaScript))].sort();

test('all checked-in JavaScript source and test files pass the Node syntax parser', () => {
  assert.ok(sourceFiles.length > 0, 'expected project JavaScript files to be discovered');
  const failures = [];
  for (const file of sourceFiles) {
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (result.status !== 0) failures.push(`${relative(root, file)}\n${result.stderr || result.stdout}`);
  }
  assert.deepEqual(failures, [], `JavaScript syntax errors:\n${failures.join('\n')}`);
});
