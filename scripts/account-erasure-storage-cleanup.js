const ALLOWED_BUCKETS = new Set(['avatars', 'chat-attachments', 'identity-documents', 'post-media', 'room-media']);

/**
 * Remove a server-verified manifest in bounded batches.
 * The caller must obtain the manifest from trusted Storage ownership metadata,
 * never from browser-supplied paths. The remove adapter must treat provider
 * "object not found" responses as success (idempotent deletion).
 */
export async function deleteStorageManifest({ manifest, remove, checkpoint, batchSize = 100 }) {
  if (!Array.isArray(manifest) || typeof remove !== 'function' || typeof checkpoint !== 'function') {
    throw new TypeError('A verified manifest, remove adapter and checkpoint adapter are required.');
  }
  if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 100) {
    throw new RangeError('Storage batch size must be between 1 and 100.');
  }

  const grouped = new Map();
  for (const item of manifest) {
    if (!item || !ALLOWED_BUCKETS.has(item.bucket) || typeof item.path !== 'string' || !item.path.trim()) {
      throw new Error('Storage manifest contains an invalid bucket or object path.');
    }
    const path = item.path;
    const segments = path.split('/');
    const encodedTraversal = /%(?:2e|2f|5c)/i.test(path);
    if (path !== path.trim() || path.length > 1024 || path.startsWith('/') || path.includes('\\')
      || /[\u0000-\u001f\u007f]/.test(path) || encodedTraversal
      || segments.some((part) => !part || part === '.' || part === '..')) {
      throw new Error('Storage manifest contains an unsafe object path.');
    }
    if (!grouped.has(item.bucket)) grouped.set(item.bucket, new Set());
    grouped.get(item.bucket).add(item.path);
  }

  const completed = [];
  for (const bucket of [...grouped.keys()].sort()) {
    const paths = [...grouped.get(bucket)].sort();
    for (let offset = 0; offset < paths.length; offset += batchSize) {
      const batch = paths.slice(offset, offset + batchSize);
      // A failed batch is deliberately not checkpointed; retry repeats only
      // this batch, and provider-side missing-object responses are success.
      await remove(bucket, batch);
      await checkpoint({ bucket, offset, count: batch.length, paths: batch });
      completed.push({ bucket, offset, count: batch.length });
    }
  }
  return { ok: true, batches: completed.length, objects: completed.reduce((n, x) => n + x.count, 0), completed };
}


/**
 * Build a deletion manifest only from exact Storage ownership metadata AND an
 * exact application reference. An object with missing, conflicting, or
 * unrecognised ownership/reference evidence blocks the whole manifest.
 * Expected metadata shape is deliberately narrow: { id, bucket, name,
 * owner_id }. Expected application reference: { bucket, path, owner_id }.
 */
export function buildVerifiedStorageManifest({ objects, applicationReferences, targetUserId }) {
  if (!Array.isArray(objects) || !Array.isArray(applicationReferences)
    || typeof targetUserId !== 'string' || !targetUserId) {
    throw new TypeError('Storage objects, application references and target identity are required.');
  }
  const refs = new Map();
  for (const ref of applicationReferences) {
    if (!ref || !ALLOWED_BUCKETS.has(ref.bucket) || typeof ref.path !== 'string'
      || ref.owner_id !== targetUserId) {
      throw new Error('Application Storage reference is incomplete or has conflicting ownership.');
    }
    const key = `${ref.bucket}\u0000${ref.path}`;
    if (refs.has(key) && refs.get(key) !== targetUserId) {
      throw new Error('Application Storage references have conflicting owners.');
    }
    refs.set(key, ref.owner_id);
  }

  const manifest = [];
  for (const object of objects) {
    if (!object || !ALLOWED_BUCKETS.has(object.bucket) || typeof object.name !== 'string'
      || typeof object.owner_id !== 'string' || !object.owner_id) {
      throw new Error('Storage metadata has unknown bucket, key or owner; refusing cleanup.');
    }
    if (object.owner_id !== targetUserId) continue;
    const key = `${object.bucket}\u0000${object.name}`;
    if (refs.get(key) !== targetUserId) {
      throw new Error('Target-owned Storage object has no exact target-owned application reference.');
    }
    manifest.push({ bucket: object.bucket, path: object.name, storage_object_id: object.id });
  }

  for (const ref of applicationReferences) {
    if (ref.owner_id === targetUserId) {
      const found = objects.some((object) => object?.bucket === ref.bucket && object?.name === ref.path
        && object?.owner_id === targetUserId);
      if (!found) throw new Error('Application reference has no matching target-owned Storage object metadata.');
    }
  }
  return manifest;
}

export const ERASURE_STORAGE_BUCKETS = Object.freeze([...ALLOWED_BUCKETS]);
