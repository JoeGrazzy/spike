import { spawnSync } from 'node:child_process';

const checks = [
  ['Project validation', ['run', 'check']],
  ['Fresh-project isolation', ['run', 'supabase:isolation']],
];

for (const [label, args] of checks) {
  console.log(`\n[deploy preflight] ${label}`);
  const result = spawnSync('npm', args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.error) {
    console.error(`[deploy preflight] Could not run ${label}: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`[deploy preflight] BLOCKED: ${label} failed (exit ${result.status ?? 'unknown'}).`);
    process.exit(result.status || 1);
  }
}

console.log('\n[deploy preflight] PASS. No Supabase migration, database, or secret changes were performed.');
console.log('[deploy preflight] Wrangler deployment is a separate, explicitly invoked step.');
