import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const controller = await readFile(new URL('../js/spike-admin-controller.js', import.meta.url), 'utf8');
const migration = await readFile(new URL('../supabase/migrations-unapplied-review/20270101180000_spike_admin_account_deletion_preflight_v1.sql', import.meta.url), 'utf8');
const migrationSafety = await readFile(new URL('./migration-safety.js', import.meta.url), 'utf8');

test('Owner can inspect and decide a pending account-deletion request in Admin', () => {
  assert.match(controller, /spike_admin_get_account_deletion_request/);
  assert.match(controller, /spike_admin_review_account_deletion/);
  assert.match(controller, /Approve secure erasure review/);
  assert.match(controller, /Cancel review and restore account/);
  assert.match(controller, /Physical deletion has NOT occurred/);
  assert.match(controller, /spike_admin_account_deletion_preflight/);
  assert.match(controller, /The deletion preflight is not installed in this database yet/);
  assert.match(controller, /err\?\.code==='PGRST202'/);
  assert.match(controller, /Start deletion review/);
  assert.doesNotMatch(controller, /addAction\('Start permanent deletion review'/);
});

test('Deletion preflight is owner-guarded, approved-request-only and strictly read-only', () => {
  assert.match(migration, /IF NOT private\.is_admin\(\)/);
  assert.match(migration, /v_status <> 'approved_for_erasure'/);
  assert.match(migration, /The SPIKE owner account cannot be deleted/);
  assert.match(migration, /FROM storage\.objects/);
  assert.match(migration, /pg_constraint/);
  assert.match(migration, /Composite foreign key references profiles\.id or auth\.users\.id/);
  assert.match(migration, /array_length\(con\.conkey, 1\) > 1/);
  assert.match(migration, /foreign_key_blockers_clear/);
  assert.match(migration, /Read-only preflight only/);
  assert.doesNotMatch(migration, /\b(DELETE\s+FROM|TRUNCATE|UPDATE\s+public\.profiles)\b/i);
  assert.match(migration, /REVOKE ALL ON FUNCTION public\.spike_admin_account_deletion_preflight\(uuid\) FROM PUBLIC, anon/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.spike_admin_account_deletion_preflight\(uuid\) TO authenticated/);
});

test('Unapplied deletion preflight remains quarantined from automatic production migration discovery', () => {
  assert.match(migrationSafety, /unapplied_review_versions/);
  assert.match(migrationSafety, /must not be active/);
});

test('Deletion preflight keeps privileged SQL execution constrained and never reads member content', () => {
  assert.match(migration, /SECURITY DEFINER/);
  assert.match(migration, /SET search_path TO 'pg_catalog', 'public', 'auth', 'private', 'storage', 'pg_temp'/);
  assert.match(migration, /IF NOT private\.is_admin\(\)/);
  assert.match(migration, /SELECT lower\(email\) INTO v_email FROM auth\.users WHERE id = v_target/);
  assert.match(migration, /The SPIKE owner account cannot be deleted/);
  assert.match(migration, /SELECT count\(\*\) FROM %I\.%I WHERE %I = \$1/);
  assert.doesNotMatch(migration, /SELECT\s+\*\s+FROM\s+%I\.%I/i);
  assert.doesNotMatch(migration, /jsonb_build_object\([^;]*(?:email|message|content|body|payload)/is);
});

test('Admin deletion workflow cannot report or attempt physical erasure from the browser', () => {
  assert.match(controller, /permanent_erasure!==false/);
  assert.match(controller, /Physical deletion has NOT occurred/);
  assert.match(controller, /No account data was deleted/);
  assert.doesNotMatch(controller, /auth\.admin\.deleteUser/);
  assert.doesNotMatch(controller, /\.from\(['"]auth\.users['"]\)\.delete\(/);
  assert.doesNotMatch(controller, /permanently deleted successfully/i);
});


test('Deletion preflight inventories restrictive references to both profiles and Auth users', () => {
  assert.match(migration, /con\.confrelid IN \('public\.profiles'::regclass, 'auth\.users'::regclass\)/);
  assert.match(migration, /con\.confrelid::regclass::text AS referenced_table/);
  assert.match(migration, /'references', v_item\.referenced_table/);
  assert.match(migration, /Composite foreign key references profiles\.id or auth\.users\.id/);
  assert.match(migration, /Non-FK references, JSON references, external systems/);
});

test('Deletion preflight catches Storage objects by owner metadata and UUID path prefix without double-counting', () => {
  assert.match(migration, /owner_id = v_target::text[\s\S]*OR name LIKE v_target::text \|\| '\/%'/);
  assert.match(migration, /count\(\*\) FILTER \(WHERE owner_id = v_target::text\)/);
  assert.match(migration, /count\(\*\) FILTER \(WHERE name LIKE v_target::text \|\| '\/%'\)/);
  assert.match(migration, /'rows_union', v_storage_count/);
  assert.match(migration, /'storage_buckets', v_storage_buckets/);
  assert.match(migration, /including Cloudinary/);
});


test('Cloudinary uploads keep user-scoped folders and never expose provider deletion credentials', async () => {
  const cloudinary = await readFile(new URL('../js/spike-cloudinary-storage.js', import.meta.url), 'utf8');
  const mediaRouting = await readFile(new URL('../js/spike-media-routing.js', import.meta.url), 'utf8');
  assert.match(cloudinary, /const folder = `spike\/\$\{folderPart \|\| 'media'\}\/\$\{userPart\}`;/);
  assert.match(cloudinary, /public_id: result\.public_id/);
  assert.doesNotMatch(cloudinary, /api_secret|apiKey|cloudinary\.config\([^)]*api_secret/i);
  assert.match(mediaRouting, /folder: 'profiles'/);
});


test('Cloudinary upload requires a valid user UUID and returns provider asset identity metadata', async () => {
  const cloudinary = await readFile(new URL('../js/spike-cloudinary-storage.js', import.meta.url), 'utf8');
  assert.match(cloudinary, /A valid signed-in user ID is required for media uploads/);
  assert.match(cloudinary, /\^\[0-9a-f\]\{8\}-\[0-9a-f\]\{4\}-\[1-8\]\[0-9a-f\]\{3\}-\[89ab\]\[0-9a-f\]\{3\}-\[0-9a-f\]\{12\}\$/);
  assert.match(cloudinary, /asset_id: result\.asset_id \|\| null/);
  assert.match(cloudinary, /public_id: result\.public_id/);
  assert.match(cloudinary, /resource_type: result\.resource_type/);
  assert.match(cloudinary, /folder: result\.folder \|\| folder/);
});


test('Media routing verifies the live Supabase identity before either public or private uploads', async () => {
  const routing = await readFile(new URL('../js/spike-media-routing.js', import.meta.url), 'utf8');
  assert.match(routing, /const isUuid = value =>/);
  assert.match(routing, /const user = await currentUser\(\);[\s\S]*?user\.id !== userId/);
  assert.match(routing, /const path = `\$\{user\.id\}\/\$\{conversationId\}\//);
  assert.match(routing, /return window\.SPIKE_CLOUDINARY\.upload\(file, \{ userId: user\.id, folder \}\);/);
  assert.match(routing, /A valid signed-in user and conversation are required/);
  assert.doesNotMatch(routing, /const path = `\$\{userId\}\/\$\{conversationId\}\//);
});


test('Private attachment signed URLs are authenticated, bucket-scoped and short-lived', async () => {
  const routing = await readFile(new URL('../js/spike-media-routing.js', import.meta.url), 'utf8');
  assert.match(routing, /bucket !== 'chat-attachments'/);
  assert.match(routing, /segments\.length !== 3/);
  assert.match(routing, /!isUuid\(segments\[0\]\) \|\| !isUuid\(segments\[1\]\)/);
  assert.match(routing, /ttl < 60 \|\| ttl > 600/);
  assert.match(routing, /await currentUser\(\);[\s\S]*?createSignedUrl\(normalizedPath, ttl\)/);
  assert.match(routing, /Storage RLS remains the authority for conversation access/);
});
