import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportPath = path.join(root, 'supabase/FRESH_DATABASE_INTEGRITY_CONTRACT_V1.json');

test('fresh database integrity audit is reproducible and fail-closed', () => {
  const run = spawnSync('python', [path.join(root, 'scripts/audit-fresh-database-integrity.py')], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr || run.stdout);
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  assert.equal(report.frontend_table_count, 26);
  assert.equal(report.frontend_column_count, 169);
  assert.equal(report.deployment_gate, 'NO-GO: the clean baseline is not complete; this audit does not generate or apply migrations.');
  assert.ok(report.unresolved_requirements.some(x => x.includes('ON DELETE')));
  assert.ok(report.unresolved_requirements.some(x => x.toLowerCase().includes('timestamp')));
  assert.ok(report.active_incremental_foreign_key_evidence.every(x => x.source_status === 'active_incremental_not_baseline'));
  assert.ok(report.quarantined_historical_foreign_key_evidence.every(x => x.source_status === 'quarantined_historical_not_approved'));
});
