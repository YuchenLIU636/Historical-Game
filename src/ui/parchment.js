// Approved UI Showcase skin, rendered by Phaser at the original UI dimensions.
// Character speech/thought bubbles deliberately keep their own visual styles.
export const SOURCE_KEY = 'ui-parchment-source';
export const SOURCE_URL = new URL('../../assets/ui/parchment-panel.webp', import.meta.url).href;
const RESOLUTION = 2;
const SLICE = 200;

export const PARCHMENT_INK = '#48321f';
export const OPENING_PARCHMENT_ALPHA = 0.78;

export function preloadParchment(scene) {
  if (!scene.textures.exists(SOURCE_KEY)) scene.load.image(SOURCE_KEY, SOURCE_URL);
}

export function getParchmentSource(scene) {
  return scene.textures.get(SOURCE_KEY).getSourceImage();
}

function panelTexture(scene, width, height, hovered = false) {
  const pixelWidth = Math.round(width * RESOLUTION);
  const pixelHeight = Math.round(height * RESOLUTION);
  const key = `ui-parchment-${pixelWidth}x${pixelHeight}${hovered ? '-hover' : ''}`;
  if (scene.textures.exists(key)) return key;

  const source = getParchmentSource(scene);
  const texture = scene.textures.createCanvas(key, pixelWidth, pixelHeight);
  const context = texture.getContext();
  const edge = Math.round(Math.min(26, height * .23) * RESOLUTION);
  const sx = [0, SLICE, source.width - SLICE, source.width];
  const sy = [0, SLICE, source.height - SLICE, source.height];
  const dx = [0, edge, pixelWidth - edge, pixelWidth];
  const dy = [0, edge, pixelHeight - edge, pixelHeight];
  context.imageSmoothingQuality = 'high';
  if (hovered) context.filter = 'brightness(1.06)';

  // One raster surface with integer boundaries avoids the CSS nine-slice seams
  // removed in the reviewed Demo. Corners stay small while the paper stretches.
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      context.drawImage(source,
        sx[col], sy[row], sx[col + 1] - sx[col], sy[row + 1] - sy[row],
        dx[col], dy[row], dx[col + 1] - dx[col], dy[row + 1] - dy[row]);
    }
  }
  context.filter = 'none';
  texture.refresh();
  return key;
}

/** Coordinates are the panel's top-left, local to its eventual container. */
export function createParchmentPanel(scene, x, y, width, height) {
  return scene.add.image(x, y, panelTexture(scene, width, height))
    .setOrigin(0, 0).setDisplaySize(width, height).setName('parchment-panel')
    .setData({ parchmentWidth: width, parchmentHeight: height });
}

export function setParchmentHover(panel, hovered) {
  const width = panel.getData('parchmentWidth');
  const height = panel.getData('parchmentHeight');
  panel.setTexture(panelTexture(panel.scene, width, height, hovered))
    .setDisplaySize(width, height);
}
