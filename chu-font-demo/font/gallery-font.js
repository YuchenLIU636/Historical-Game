import { drawChuInk, glyphMask, hasCalibratedGlyph, loadChuInk } from './chu-ink.js';
export { GALLERY_FAMILY } from './chu-ink.js';

let ready;

function file(name) {
  return new URL(name, import.meta.url).href;
}

async function load() {
  const manifestResponse = await fetch(file('./manifest.json'));
  if (!manifestResponse.ok) throw new Error('無法讀取字型來源');
  const { faces, proofingMetrics } = await manifestResponse.json();
  const response = await fetch(file(proofingMetrics));
  if (!response.ok) throw new Error('無法讀取字形校準資料');
  const channels = await response.json();
  await loadChuInk(faces.map(face => file(face.url.slice('./font/'.length))), channels);
  CanvasRenderingContext2D.prototype.fillText = drawChuInk;
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = file('./gallery-font.css');
  document.head.append(style);
}

export function loadGalleryFont() {
  return ready ??= load();
}

// Pass a plain-text HTML element after loadGalleryFont(). Original Unicode remains
// selectable and readable by assistive technology; only the ink is rendered as a mask.
export function balanceGalleryText(element) {
  const fragment = document.createDocumentFragment();
  let run = '';
  for (const char of element.textContent) {
    if (!hasCalibratedGlyph(char)) {
      run += char;
      continue;
    }
    if (run) { fragment.append(run); run = ''; }
    const tile = document.createElement('span');
    tile.className = 'chu-ink';
    const canvas = glyphMask(char);
    canvas.maskURL ??= 'url(' + canvas.toDataURL('image/png') + ')';
    tile.style.setProperty('--chu-mask', canvas.maskURL);
    const source = document.createElement('span');
    source.textContent = char;
    tile.append(source);
    fragment.append(tile);
  }
  if (run) fragment.append(run);
  element.replaceChildren(fragment);
}
