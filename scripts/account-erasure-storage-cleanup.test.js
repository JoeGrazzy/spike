import test from 'node:test';
import assert from 'node:assert/strict';
import { deleteStorageManifest } from './account-erasure-storage-cleanup.js';

test('storage cleanup deduplicates paths and checkpoints only confirmed batches', async () => {
  const removed = [];
  const checkpoints = [];
  const manifest = [
    { bucket: 'avatars', path: 'u1/avatar.webp' },
    { bucket: 'avatars', path: 'u1/avatar.webp' },
    { bucket: 'post-media', path: 'u1/post-1.webp' },
  ];
  const result = await deleteStorageManifest({
    manifest,
    batchSize: 1,
    remove: async (bucket, paths) => removed.push([bucket, ...paths]),
    checkpoint: async (entry) => checkpoints.push(entry),
  });
  assert.equal(result.objects, 2);
  assert.equal(result.batches, 2);
  assert.deepEqual(removed, [['avatars', 'u1/avatar.webp'], ['post-media', 'u1/post-1.webp']]);
  assert.equal(checkpoints.length, 2);
});

test('storage cleanup leaves a failed batch uncheckpointed so a retry can safely repeat it', async () => {
  const checkpoints = [];
  let calls = 0;
  const args = {
    manifest: [{ bucket: 'chat-attachments', path: 'u1/c1/a.bin' }],
    remove: async () => { calls++; if (calls === 1) throw new Error('temporary storage outage'); },
    checkpoint: async (entry) => checkpoints.push(entry),
  };
  await assert.rejects(deleteStorageManifest(args), /temporary storage outage/);
  assert.equal(checkpoints.length, 0);
  const result = await deleteStorageManifest(args);
  assert.equal(result.objects, 1);
  assert.equal(calls, 2);
  assert.equal(checkpoints.length, 1);
});

test('storage cleanup rejects unknown buckets, unsafe paths and oversized batches', async () => {
  const noop = async () => {};
  await assert.rejects(deleteStorageManifest({ manifest: [{ bucket: 'unknown', path: 'a' }], remove: noop, checkpoint: noop }), /invalid bucket/);
  await assert.rejects(deleteStorageManifest({ manifest: [{ bucket: 'avatars', path: '../secrets' }], remove: noop, checkpoint: noop }), /unsafe object path/);
  await assert.rejects(deleteStorageManifest({ manifest: [], remove: noop, checkpoint: noop, batchSize: 101 }), /between 1 and 100/);
});


test('storage cleanup rejects ambiguous, encoded-traversal and malformed object keys', async () => {
  const noop = async () => {};
  for (const path of ['/absolute/key', 'a//b', 'a/./b', 'a/../b', 'a\\b', 'a/%2e%2e/b', ' a/b', 'a/b ', 'a\u0000b']) {
    await assert.rejects(
      deleteStorageManifest({ manifest: [{ bucket: 'avatars', path }], remove: noop, checkpoint: noop }),
      /unsafe object path/,
      `Expected unsafe path to be rejected: ${JSON.stringify(path)}`,
    );
  }
});

import { buildVerifiedStorageManifest, ERASURE_STORAGE_BUCKETS } from './account-erasure-storage-cleanup.js';

test('Storage manifest requires exact target ownership metadata and exact application references across all five buckets', () => {
  assert.deepEqual([...ERASURE_STORAGE_BUCKETS].sort(), [
    'avatars', 'chat-attachments', 'identity-documents', 'post-media', 'room-media',
  ]);
  const objects = [...ERASURE_STORAGE_BUCKETS].map((bucket, index) => ({
    id: `object-${index}`, bucket, name: `user-1/${bucket}/asset-${index}`, owner_id: 'target-user',
  }));
  const applicationReferences = objects.map(({ bucket, name }) => ({ bucket, path: name, owner_id: 'target-user' }));
  const manifest = buildVerifiedStorageManifest({ objects, applicationReferences, targetUserId: 'target-user' });
  assert.equal(manifest.length, 5);
  assert.deepEqual(new Set(manifest.map((item) => item.bucket)), new Set(ERASURE_STORAGE_BUCKETS));
});

test('Storage manifest refuses unowned, unreferenced, mismatched and incomplete objects', () => {
  const ref = [{ bucket: 'avatars', path: 'target/avatar.webp', owner_id: 'target-user' }];
  assert.throws(() => buildVerifiedStorageManifest({
    objects: [{ bucket: 'avatars', name: 'target/avatar.webp' }], applicationReferences: ref, targetUserId: 'target-user',
  }), /unknown bucket, key or owner/);
  assert.throws(() => buildVerifiedStorageManifest({
    objects: [{ bucket: 'avatars', name: 'target/other.webp', owner_id: 'target-user' }], applicationReferences: ref, targetUserId: 'target-user',
  }), /no exact target-owned application reference/);
  assert.throws(() => buildVerifiedStorageManifest({
    objects: [{ bucket: 'avatars', name: 'target/avatar.webp', owner_id: 'someone-else' }], applicationReferences: ref, targetUserId: 'target-user',
  }), /no matching target-owned Storage object metadata/);
  assert.throws(() => buildVerifiedStorageManifest({
    objects: [{ bucket: 'unknown', name: 'target/avatar.webp', owner_id: 'target-user' }], applicationReferences: ref, targetUserId: 'target-user',
  }), /unknown bucket, key or owner/);
});
