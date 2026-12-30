// The live game and the gallery use the same calibrated ink and character advances.
export const GALLERY_FAMILY = '"Chu Gallery"';
const FAMILY = 'Chu Gallery';
const EM = 224;
const BASELINE = 0.85;
const glyphs = new Map();
const masks = new Map();
const tinted = new Map();
const nativeFill = CanvasRenderingContext2D.prototype.fillText;
function inkSurface() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = EM;
  return canvas;
}

export function glyphMask(char) {
  if (masks.has(char)) return masks.get(char);
  const [scaleUnits, strokeUnits] = glyphs.get(char);
  const scale = 1 + scaleUnits / 1000;
  const canvas = inkSurface();
  const ctx = canvas.getContext('2d');
  ctx.font = EM + 'px ' + GALLERY_FAMILY;
  ctx.textBaseline = 'alphabetic';
  const bounds = ctx.measureText(char);
  const baseline = BASELINE * EM;
  const oldX = (bounds.actualBoundingBoxRight - bounds.actualBoundingBoxLeft) / 2;
  const oldY = baseline + (bounds.actualBoundingBoxDescent - bounds.actualBoundingBoxAscent) / 2;
  const x = 0.4 * oldX + 0.6 * EM / 2;
  const y = 0.4 * oldY + 0.6 * EM / 2;
  ctx.setTransform(scale, 0, 0, scale, x - scale * oldX, y - scale * oldY);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.abs(strokeUnits) * EM / (1000 * scale);
  if (strokeUnits > 0) ctx.strokeText(char, 0, baseline);
  nativeFill.call(ctx, char, 0, baseline);
  if (strokeUnits < 0) {
    // Soften heavy edges while retaining fine brush tips and narrow connecting strokes.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = 0.80;
    ctx.lineWidth /= ctx.globalAlpha;
    ctx.strokeText(char, 0, baseline);
  }
  masks.set(char, canvas);
  return canvas;
}

function glyphInColor(char, color) {
  const key = char + color;
  if (tinted.has(key)) return tinted.get(key);
  const canvas = inkSurface();
  const ctx = canvas.getContext('2d');
  ctx.drawImage(glyphMask(char), 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, EM, EM);
  // Long review sessions can visit many colours. Each cached tile has a fixed size.
  if (tinted.size >= 128) tinted.delete(tinted.keys().next().value);
  tinted.set(key, canvas);
  return canvas;
}

export function hasCalibratedGlyph(char) {
  return glyphs.has(char);
}

const hasHan = /[\u3400-\u9fff]/u;

export function drawChuInk(text, x, y, ...args) {
  if (!this.font.includes(FAMILY) || !hasHan.test(text) || typeof this.fillStyle !== 'string' ||
      this.textBaseline !== 'alphabetic' || args.length || this.direction === 'rtl') {
    return nativeFill.call(this, text, x, y, ...args);
  }
  const size = Number(this.font.match(/([\d.]+)px/)?.[1]);
  if (!size) return nativeFill.call(this, text, x, y);
  const width = this.measureText(text).width;
  let cursor = x;
  if (this.textAlign === 'center') cursor -= width / 2;
  if (this.textAlign === 'right' || this.textAlign === 'end') cursor -= width;
  this.save();
  this.textAlign = 'left';
  this.imageSmoothingEnabled = true;
  this.imageSmoothingQuality = 'high';
  let nativeRun = '';
  const flush = () => {
    if (!nativeRun) return;
    nativeFill.call(this, nativeRun, cursor, y);
    cursor += this.measureText(nativeRun).width;
    nativeRun = '';
  };
  for (const char of String(text)) {
    if (!glyphs.has(char)) {
      nativeRun += char;
      continue;
    }
    flush();
    this.drawImage(glyphInColor(char, this.fillStyle), cursor, y - BASELINE * size, size, size);
    cursor += this.measureText(char).width;
  }
  flush();
  this.restore();
}

// Register the range-limited supplements after the base face.
export async function loadChuInk(urls, channels) {
  const loaded = await Promise.all(urls.map(async (src, index) => {
    const { characters } = channels[index];
    const descriptors = { style: 'normal', weight: '400', display: 'swap' };
    if (index > 0) {
      descriptors.unicodeRange = Array.from(characters, c => 'U+' + c.codePointAt(0).toString(16)).join(',');
    }
    return new FontFace(FAMILY, 'url(' + JSON.stringify(src) + ')', descriptors).load();
  }));
  loaded.forEach(face => document.fonts.add(face));
  for (const { characters, adjustments } of channels) {
    Array.from(characters).forEach((char, i) => glyphs.set(char, adjustments[i]));
  }
}
