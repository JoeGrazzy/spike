import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const migration = await readFile(new URL('../supabase/migrations/20261228160000_spike_security_definer_search_path_hardening.sql', import.meta.url), 'utf8');
const validator = await readFile(new URL('./validate-project.js', import.meta.url), 'utf8');

test('SECURITY DEFINER hardening preserves existing paths and appends pg_temp last', () => {
  assert.match(migration, /where p\.prosecdef[\s\S]*n\.nspname in \('public', 'private'\)/i);
  assert.match(migration, /v_path in \('', '\"\"'\)/i, 'empty stored search_path is normalized safely');
  assert.match(migration, /regexp_replace\([\s\S]*pg_temp[\s\S]*'g'\s*\)/i, 'existing pg_temp entries are moved before the final position');
  assert.match(migration, /v_sql_path := v_sql_path \|\| ', pg_temp'/i);
  assert.match(migration, /format\('%I', btrim\(v_item\)\)/i, 'each schema identifier is quoted independently');
  assert.match(migration, /alter function %s set search_path to %s/i, 'search path is emitted as a list of schema identifiers');
  assert.match(migration, /right\(rtrim\(split_part\(cfg.setting, '=', 2\)\), 7\) = 'pg_temp'/i, 'verification requires pg_temp at the end');
});

test('SECURITY DEFINER hardening migration remains in the checked-in source set without a remote-account baseline', async () => {
  const { access } = await import('node:fs/promises');
  await access(new URL('../supabase/migrations/20261228160000_spike_security_definer_search_path_hardening.sql', import.meta.url));
  assert.match(validator, /Validate only the checked-in migration source set/);
  assert.doesNotMatch(validator, /expectedRemoteVersions|expectedLocalVersions|known production baseline/);
});
