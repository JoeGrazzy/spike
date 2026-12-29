/* SPIKE Cover Studio — shared geometry for editor preview and saved banner. */
(() => {
  'use strict';
  const DEFAULT = Object.freeze({ zoom: 100, x: 50, y: 20 });
  function normalize(frame) {
    const zoom = frame?.zoom != null ? Number(frame.zoom) : frame?.scale != null ? Number(frame.scale) * 100 : 100;
    return {
      zoom: Math.max(100, Math.min(300, Number.isFinite(zoom) && zoom ? zoom : 100)),
      x: Math.max(0, Math.min(100, Number(frame?.x ?? frame?.offsetX ?? 50))),
      y: Math.max(0, Math.min(100, Number(frame?.y ?? frame?.offsetY ?? 20)))
    };
  }
  function apply(stage, image, frame) {
    if (!stage || !image || !image.naturalWidth || !image.naturalHeight) return;
    const rect = stage.getBoundingClientRect();
    const stageWidth = stage.clientWidth || rect.width;
    const stageHeight = stage.clientHeight || rect.height;
    if (!stageWidth || !stageHeight) return;
    const f = normalize(frame);
    const fit = Math.max(stageWidth / image.naturalWidth, stageHeight / image.naturalHeight);
    const width = image.naturalWidth * fit * f.zoom / 100;
    const height = image.naturalHeight * fit * f.zoom / 100;
    const left = (stageWidth - width) * f.x / 100;
    const top = (stageHeight - height) * f.y / 100;
    image.style.width = `${width}px`;
    image.style.height = `${height}px`;
    image.style.maxWidth = 'none';
    image.style.maxHeight = 'none';
    image.style.left = `${left}px`;
    image.style.top = `${top}px`;
    image.style.transform = 'none';
    image.style.objectFit = 'fill';
  }
  function fromDrag(frame, dx, dy, stage, image) {
    const rect = stage.getBoundingClientRect();
    const stageWidth = stage.clientWidth || rect.width;
    const stageHeight = stage.clientHeight || rect.height;
    if (!stageWidth || !stageHeight || !image.naturalWidth || !image.naturalHeight) return normalize(frame);
    const fit = Math.max(stageWidth / image.naturalWidth, stageHeight / image.naturalHeight);
    const width = image.naturalWidth * fit * frame.zoom / 100;
    const height = image.naturalHeight * fit * frame.zoom / 100;
    const rangeX = Math.max(0, width - stageWidth);
    const rangeY = Math.max(0, height - stageHeight);
    return normalize({ ...frame, x: rangeX ? frame.x - dx / rangeX * 100 : 50, y: rangeY ? frame.y - dy / rangeY * 100 : 50 });
  }
  function withPinch(frame, distanceRatio) {
    return normalize({ ...frame, zoom: frame.zoom * distanceRatio });
  }
  window.SPIKE_COVER_FRAMING = Object.freeze({ DEFAULT, normalize, apply, fromDrag, withPinch });
})();
