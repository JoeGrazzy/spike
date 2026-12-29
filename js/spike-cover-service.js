/* SPIKE Cover Studio — the only cover upload and persistence path. */
(() => {
  'use strict';
  const client = () => window.SPIKE_SUPABASE || window.db;
  const normalize = frame => window.SPIKE_COVER_FRAMING.normalize(frame);
  async function saveFrame(frame) {
    const normalized = normalize(frame);
    const db = client();
    const { data, error } = await db.auth.updateUser({ data: { spike_cover_frame: { scale: normalized.zoom / 100, offsetX: normalized.x, offsetY: normalized.y } } });
    if (error) throw error;
    return { frame: normalized, user: data?.user || null };
  }
  async function uploadAndSave(file, userId, frame, previousPath) {
    if (!window.SPIKE_CLOUDINARY?.uploadImage) throw new Error('The cover upload service is not ready. Please retry.');
    if (!(file instanceof Blob) || !file.size) throw new Error('Choose a valid cover photo.');
    const { data: authData, error: authError } = await client().auth.getUser();
    if (authError) throw authError;
    if (!authData?.user || authData.user.id !== userId) throw new Error('Your session changed. Sign in again before uploading a cover.');
    const image = new Image();
    const probeUrl = URL.createObjectURL(file);
    try {
      await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('This image could not be decoded. Choose another photo.')); image.src = probeUrl; });
      if (!image.naturalWidth || !image.naturalHeight) throw new Error('This image has no usable dimensions.');
    } finally { URL.revokeObjectURL(probeUrl); }
    const asset = await window.SPIKE_CLOUDINARY.uploadImage(file, { userId, folder: 'profiles' });
    if (!asset?.secure_url) throw new Error('The cover image upload did not return a usable image URL.');
    const db = client();
    const { data: row, error: rowError } = await db.from('profiles').update({ cover_path: asset.secure_url, updated_at: new Date().toISOString() }).eq('id', userId).select('id,cover_path').single();
    if (rowError) throw rowError;
    if (!row?.cover_path) throw new Error('The new cover could not be attached to your profile.');
    try {
      const saved = await saveFrame(frame);
      return { url: row.cover_path, frame: saved.frame, user: saved.user };
    } catch (error) {
      const rollback = await db.from('profiles').update({ cover_path: previousPath || null, updated_at: new Date().toISOString() }).eq('id', userId).select('id').single();
      if (rollback.error) throw new Error(`The image uploaded, but its framing failed to save and the previous cover could not be restored automatically. Refresh your profile and contact support. ${error.message || ''}`.trim());
      throw new Error(`Your previous cover was restored because the new framing could not be saved. ${error.message || ''}`.trim());
    }
  }
  window.SPIKE_COVER_SERVICE = Object.freeze({ saveFrame, uploadAndSave });
})();
