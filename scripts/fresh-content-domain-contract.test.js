import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const c = JSON.parse(fs.readFileSync(path.join(root, 'supabase/FRESH_CONTENT_DOMAIN_CONTRACT_V1.json'), 'utf8'));
const publisher = fs.readFileSync(path.join(root, 'js/spike-post-publisher.js'), 'utf8');
const profile = fs.readFileSync(path.join(root, 'js/spike-profile-runtime.js'), 'utf8');
const social = fs.readFileSync(path.join(root, 'js/spike-social-actions.js'), 'utf8');

test('content contract covers all six content tables and observed publisher fields', () => {
  for (const name of ['posts','comments','post_likes','saved_posts','post_media','post_locations']) assert.ok(c.tables[name], `missing ${name}`);
  for (const field of ['author_id','body','visibility','comments_enabled','status']) assert.ok(c.tables.posts.observed_columns.includes(field));
  assert.match(publisher, /db\.from\('posts'\)\.insert\(post\)/);
  assert.match(publisher, /db\.from\('post_media'\)\.insert\(uploaded\)/);
  assert.match(publisher, /db\.from\('post_locations'\)\.insert/);
});

test('engagement writes are owner-scoped and represented in the contract', () => {
  assert.deepEqual(c.tables.post_likes.observed_operations, ['select','insert','delete']);
  assert.deepEqual(c.tables.saved_posts.observed_operations, ['select','insert','delete']);
  assert.match(profile, /\.eq\('user_id',state\.user\.id\)/);
  assert.match(social, /from\('post_likes'\)/);
  assert.match(social, /from\('saved_posts'\)/);
});

test('content contract records privacy, location and private media controls', () => {
  assert.ok(c.tables.posts.security_requirements.some(x => x.includes('visibility')));
  assert.ok(c.tables.post_locations.security_requirements.some(x => x.includes('explicit user consent')));
  assert.ok(c.tables.post_media.security_requirements.some(x => x.includes('private objects')));
  assert.ok(c.integrity_requirements.some(x => x.includes('orphaned')));
});

test('unknown SQL details remain explicitly un-inferred and block deployment', () => {
  assert.ok(c.not_inferred.some(x => x.includes('Exact PostgreSQL types')));
  assert.equal(c.status, 'SOURCE_CONTRACT_REVIEWED_SQL_NOT_APPROVED');
  assert.match(c.deployment_gate, /^BLOCKED_UNTIL_/);
});
