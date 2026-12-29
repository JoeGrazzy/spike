/* SPIKE Feed Composer Media — selection, validation, preview lifecycle and removal. */
(() => {
  'use strict';
  const core = () => window.SPIKE_COMPOSER_CORE;
  function createMediaManager({ input, host, announce }) {
    let files = [];
    let urls = [];
    let destroyed = false;
    const release = () => { urls.forEach(url => URL.revokeObjectURL(url)); urls = []; };
    const syncInput = () => {
      const transfer = new DataTransfer();
      files.forEach(file => transfer.items.add(file));
      input.files = transfer.files;
    };
    const make = (tag, className, content) => { const el = document.createElement(tag); if (className) el.className = className; if (content !== undefined) el.textContent = content; return el; };
    function render() {
      release(); host.replaceChildren(); host.hidden = files.length === 0;
      files.forEach((file, index) => {
        const kind = core().kindOf(file);
        const card = make('article', `spike-composer-media-card is-${kind}`);
        const preview = make('div', 'spike-composer-media-preview');
        const url = URL.createObjectURL(file); urls.push(url);
        if (kind === 'image') { const image = make('img'); image.src = url; image.alt = `Preview of ${file.name}`; image.loading = 'lazy'; image.decoding = 'async'; preview.append(image); }
        else if (kind === 'video') { const video = make('video'); video.src = url; video.controls = true; video.playsInline = true; video.preload = 'metadata'; video.setAttribute('aria-label', `Preview video ${file.name}`); preview.append(video); }
        else { const audio = make('audio'); audio.src = url; audio.controls = true; audio.preload = 'metadata'; audio.setAttribute('aria-label', `Preview audio ${file.name}`); preview.append(audio); }
        const details = make('div', 'spike-composer-media-details');
        details.append(make('strong', '', file.name), make('small', '', `${kind.toUpperCase()} · ${core().formatBytes(file.size)}`));
        const remove = make('button', 'spike-composer-media-remove', '×'); remove.type = 'button'; remove.setAttribute('aria-label', `Remove ${file.name}`);
        remove.addEventListener('click', () => { files.splice(index, 1); syncInput(); render(); announce(`${file.name} removed.`); });
        card.append(preview, details, remove); host.append(card);
      });
      host.dataset.count = String(files.length);
    }
    function add(selected) {
      if (destroyed) return false;
      const incoming = [...selected];
      const combined = [...files, ...incoming];
      try { core().validateDraft({ body: 'media', files: combined, visibility: 'public' }); }
      catch (error) { announce(error.message, 'error'); syncInput(); render(); return false; }
      const seen = new Set(files.map(file => `${file.name}:${file.size}:${file.lastModified}:${file.type}`));
      files = [...files, ...incoming.filter(file => { const key = `${file.name}:${file.size}:${file.lastModified}:${file.type}`; if (seen.has(key)) return false; seen.add(key); return true; })];
      syncInput(); render(); announce(files.length ? `${files.length} of ${core().MAX_FILES} attachments selected.` : 'No attachments selected.'); return true;
    }
    function clear() { files = []; syncInput(); render(); }
    function destroy() { destroyed = true; release(); files = []; }
    input.addEventListener('change', () => { add(input.files); });
    window.addEventListener('pagehide', event => { if (!event.persisted) destroy(); });
    return Object.freeze({ add, clear, getFiles: () => [...files], destroy, render });
  }
  window.SPIKE_COMPOSER_MEDIA = Object.freeze({ createMediaManager });
})();
