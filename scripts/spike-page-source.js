import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(new URL('..', import.meta.url).pathname);
let sharedTemplates;
function getTemplates() {
  if (sharedTemplates) return sharedTemplates;
  const source = readFileSync(path.join(root, 'js/spike-header-templates.js'), 'utf8');
  const start = source.indexOf('const templates = ') + 'const templates = '.length;
  const end = source.indexOf(';\n  class SpikeHeaderMount', start);
  sharedTemplates = JSON.parse(source.slice(start, end));
  return sharedTemplates;
}

// Test fixture: represent the parsed page after the shared header custom element
// has synchronously replaced its mount with the central template markup.
export function readSpikePage(page) {
  const html = readFileSync(path.join(root, page), 'utf8');
  const markup = getTemplates()[page];
  if (!markup) return html;
  return html.replace(`<spike-header data-spike-template="${page}"></spike-header>`, markup);
}
