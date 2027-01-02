import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const config = read('js/spike-config.js');
const cli = read('supabase/config.toml');
const wrangler = read('wrangler.jsonc');
const ignore = read('.gitignore');
const expectedRef = 'becydkeobeascweqagde';
const urls = [...config.matchAll(/https:\/\/([a-z0-9-]+)\.supabase\.co/gi)].map(m => m[1]);
if (urls.length !== 1 || urls[0] !== expectedRef) errors.push('Browser runtime must target only the approved fresh Supabase project.');
if (!/supabasePublishableKey\s*:\s*['"]sb_publishable_[A-Za-z0-9_-]+['"]/.test(config)) errors.push('Browser runtime must use a publishable key.');
if (/sb_secret_|service_role|SUPABASE_SERVICE_ROLE_KEY|eyJ[A-Za-z0-9_-]{30,}\./i.test(config)) errors.push('A server-side secret or service-role credential appears in browser configuration.');
if (/^\s*project_id\s*=/m.test(cli)) errors.push('Committed Supabase CLI config must not link a remote project.');
if (!/^\s*\[db\.migrations\]\s*$/m.test(cli) || !/^\s*enabled\s*=\s*false\s*$/m.test(cli)) errors.push('Supabase migration automation must remain disabled until a clean baseline is approved.');
if (/https:\/\/[a-z0-9-]+\.supabase\.co|sb_(?:secret|publishable)_|SUPABASE_SERVICE_ROLE_KEY\s*[:=]/i.test(wrangler)) errors.push('Cloudflare config must not embed Supabase project credentials.');
for (const required of ['.env', '.env.*', '.dev.vars*', 'supabase/.temp/', 'supabase/.branches/']) {
  if (!ignore.split(/\r?\n/).includes(required)) errors.push(`Missing ignore rule: ${required}`);
}
for (const relative of ['.env', '.env.local', '.dev.vars', 'supabase/.temp', 'supabase/.branches']) {
  if (fs.existsSync(path.join(root, relative))) errors.push(`Local credential/CLI state must not be included: ${relative}`);
}
if (errors.length) {
  console.error(`Fresh-project isolation check failed (${errors.length})`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log('Fresh-project isolation check passed: approved runtime target, publishable-only browser key, unlinked CLI config, disabled migration automation, clean Cloudflare config, and local secret/state exclusions.');
