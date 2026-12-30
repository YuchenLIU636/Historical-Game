import { GALLERY_FAMILY, drawChuInk, loadChuInk } from '../../chu-font-demo/font/chu-ink.js';
import channels from '../../chu-font-demo/font/optical-metrics.json';
import chuFace from '../../assets/fonts/chu-regular.woff?url';
import modelbookFace from '../../chu-font-demo/font/chu-modelbook.woff2?url';
import ouyangFace from '../../assets/fonts/ouyang-supplement.woff?url';
import huoyiFace from '../../assets/fonts/chu-huoyi.woff?url';

const KEYCAPS = new Set(['W/S', 'W/A/S/D', 'K/L/J', 'SPACE']);
const FALLBACK = '"Songti TC", "PMingLiU", serif';
let loaded = false;

export async function loadGameFont() {
  // Chapter subsets retain the original outlines, advances, hinting and font names.
  // Modelbook glyph sources are credited in public/assets/fonts/MODELBOOK-SOURCES.md.
  // Extend the subset with 伏 from the same Chu face as 位, at matching ink weight.
  const huoyi = { characters: '伏', adjustments: [[-70, 3]] };
  await loadChuInk([chuFace, modelbookFace, ouyangFace, huoyiFace], [...channels, huoyi]);
  loaded = true;
}

export function gameTextStyle(baseSize, overrides = {}) {
  return {
    padding: 1,
    ...overrides,
    fontFamily: GALLERY_FAMILY,
    fontStyle: 'normal',
    fontSize: Number((parseFloat(baseSize) * 1.10).toFixed(2)) + 'px',
    resolution: Math.max(2, overrides.resolution ?? 1),
    testString: '|MÉqgy大業軍人門綿',
  };
}

export function gameText(scene, x, y, content, style) {
  if (!loaded) style = { ...style, fontFamily: FALLBACK };
  if (KEYCAPS.has(content)) {
    style = { ...style, padding: { ...style.padding, x: 2 } };
  }
  const label = scene.add.text(x, y, '', style);
  if (loaded) {
    const context = label.context;
    context.fillText = drawChuInk;
    // Phaser pools text canvases. Release the override when it returns to the pool.
    label.once('destroy', () => { delete context.fillText; });
  }
  return label.setText(content);
}
