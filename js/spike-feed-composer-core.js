/* SPIKE Feed Composer Core — pure rules and draft state. */
(() => {
  'use strict';
  const MAX_FILES = 8;
  const MAX_FILE_BYTES = 6 * 1024 * 1024;
  const MAX_BODY_LENGTH = 10000;
  const MIME_TYPES = Object.freeze({
    image: Object.freeze(['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
    video: Object.freeze(['video/mp4']),
    audio: Object.freeze(['audio/mpeg', 'audio/mp4', 'audio/webm'])
  });
  const ALLOWED_TYPES = new Set(Object.values(MIME_TYPES).flat());
  const VISIBILITIES = Object.freeze(['public', 'followers', 'private']);
  const kindOf = file => String(file?.type || '').startsWith('image/') ? 'image' : String(file?.type || '').startsWith('video/') ? 'video' : 'audio';
  const formatBytes = bytes => bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1048576).toFixed(2)} MB`;
  function validateDraft({ body = '', files = [], visibility = 'public' } = {}) {
    const text = String(body).trim();
    if (!VISIBILITIES.includes(visibility)) throw new Error('Choose a valid post audience.');
    if (!Array.isArray(files) || files.length > MAX_FILES) throw new Error(`You can add up to ${MAX_FILES} files to one post.`);
    if (text.length > MAX_BODY_LENGTH) throw new Error(`Your post must be ${MAX_BODY_LENGTH.toLocaleString()} characters or fewer.`);
    if (!text && !files.length) throw new Error('Add a message or attach media before publishing.');
    for (const file of files) {
      if (!(file instanceof Blob) || !file.size) throw new Error('One selected file is empty or cannot be read.');
      if (!ALLOWED_TYPES.has(String(file.type || '').toLowerCase())) throw new Error(`${file.name || 'This file'} is not a supported SPIKE media format.`);
      if (file.size > MAX_FILE_BYTES) throw new Error(`${file.name || 'This file'} is larger than the current 6 MB upload limit.`);
    }
    return Object.freeze({ body: text, files: [...files], visibility });
  }
  window.SPIKE_COMPOSER_CORE = Object.freeze({ MAX_FILES, MAX_FILE_BYTES, MAX_BODY_LENGTH, MIME_TYPES, ALLOWED_TYPES, VISIBILITIES, kindOf, formatBytes, validateDraft });
})();
