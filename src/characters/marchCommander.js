import { gameTextStyle } from '../ui/gameFont.js';

// The pole is behind the commander's right shoulder. Keep the silk and
// lettering on a single cached surface, including the edging and folds.
function tangStandard(scene) {
  const key = 'march-tang-standard';
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, 162, 294);
  const ctx = texture.getContext();
  ctx.scale(3, 3);
  ctx.lineJoin = ctx.lineCap = 'round';
  const paint = (d, color, edge = '#532810', width = 1.5) => {
    const path = new Path2D(d);
    if (color) {
      ctx.fillStyle = color;
      ctx.fill(path);
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = edge;
    ctx.stroke(path);
  };
  paint('M4 11 H7 V95 H4 Z', '#c3853e');
  paint('M5.5 1 Q13 9 5.5 12 Q-2 9 5.5 1Z', '#ffe089');
  paint('M2 13 H51 V16 H2 Z', '#edb966');
  const silk = ctx.createLinearGradient(8, 0, 49, 0);
  for (const [position, color] of [[0, '#d1852c'], [0.26, '#ffcd4b'], [0.6, '#ffe797'],
    [0.84, '#ffd054'], [1, '#df9530']]) silk.addColorStop(position, color);
  paint('M9 16 H48 V70 Q30 72 9 70 Z', silk);
  paint('M12 19 H45 V67 Q30 69 12 67 Z', null, '#aa541b', 1.2);
  paint('M16 21 H41 M16 65 H41', null, '#fff2ad', 1);
  for (const x of [14, 42]) {
    paint('M' + x + ' 11 v7', null, '#703913', 4);
    paint('M' + x + ' 11 v7', null, '#ffe085', 2);
  }
  const { fontFamily, fontSize } = gameTextStyle(24);
  ctx.font = fontSize + ' ' + fontFamily + ', serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ctx.strokeStyle = '#692610';
  ctx.lineWidth = 0.6;
  ctx.strokeText('唐', 28.5, 43);
  ctx.fillText('唐', 28.5, 43);
  texture.refresh();
  return key;
}

export function addMarchCommander(scene, id, figure, waistY, { showFlag = true } = {}) {
  const key = 'march-bust-' + id;
  const [x, y, width] = figure.bounds;
  const height = waistY - y;
  const size = 84;
  const w = Math.round(size * width / height);
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, (w + 8) * 3, (size + 8) * 3);
    const ctx = texture.getContext();
    ctx.scale(3, 3);
    ctx.imageSmoothingQuality = 'high';
    // Soften the waist crop into a shallow arc, preserving the face and armour.
    ctx.clip(new Path2D('M0 0 H' + (w + 8) + ' V80 Q' + (w / 2 + 4) + ' 96 0 80 Z'));
    ctx.shadowBlur = 4;
    ctx.shadowColor = '#fff3c8';
    const source = scene.textures.get(figure.key).getSourceImage();
    ctx.drawImage(source, x, y, width, height, 4, 4, w, size);
    texture.refresh();
  }
  const shadow = scene.add.ellipse(3, -2, w * 1.1, 9, 0x332111, 0.36);
  const bust = scene.add.image(0, 4, key).setOrigin(0.5, 1).setScale(1 / 3);
  const layers = [shadow];
  if (showFlag) layers.push(scene.add.image(14, -1, tangStandard(scene)).setOrigin(0, 1).setScale(1 / 3));
  return scene.add.container(0, 0, [...layers, bust]).setName('jingyang-' + id).setDepth(2);
}
