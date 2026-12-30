// The 朱印軍箋 artwork from the dialogue folio, in its 500 × 116 paper coordinates.
// The live version omits the seal and fits the pointer to each scene's speaker.
export const DIALOGUE_INK = '#36291f';
const RESOLUTION = 3;
const BACKING = new Path2D('M12 15 L464 12 L494 31 L492 105 L480 115 L15 115 L6 106 Z');
const FOLD = new Path2D('M466 7 Q472 17 468 30 L487 26 Z');
const BOTTOM_RULES = new Path2D('M36 101 Q116 100 166 102 M314 100 q64 -1 112 0');
const PAPER_FIBRES = [[3, 5, 10, -0.6], [37, 12, 6, -0.8], [23, 22, 7, 0.3], [50, 26, 12, -0.7]];

function fillAndStroke(ctx, path, fill, stroke, width) {
  ctx.fillStyle = fill;
  ctx.fill(path);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke(path);
}

function paintSheet(ctx, width, height, tip, thought) {
  const sx = width / 500;
  const sy = height / 116;
  ctx.save();
  ctx.scale(sx, sy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  fillAndStroke(ctx, BACKING, '#97744a', '#503d2c', 2);

  const edge = new Path2D('M10 8 Q85 6 154 8 Q244 9 320 6 Q399 4 466 7 L487 26 L489 98 L481 108');
  if (tip) {
    const right = (tip.baseX + tip.halfWidth) / sx;
    const left = (tip.baseX - tip.halfWidth) / sx;
    edge.quadraticCurveTo((481 + right) / 2, 112, right, 110);
    edge.lineTo(tip.x / sx, tip.y / sy);
    edge.lineTo(left, 110);
    edge.quadraticCurveTo((45 + left) / 2, 108, 45, 111);
  } else {
    edge.quadraticCurveTo(397, 112, 302, 108);
    edge.quadraticCurveTo(170, 108, 45, 111);
  }
  edge.lineTo(9, 105);
  edge.lineTo(7, 96);
  edge.closePath();
  const left = Math.min(7, tip ? tip.x / sx : 7);
  const bottom = Math.max(111, (tip?.y ?? 0) / sy);
  ctx.save();
  ctx.clip(edge);
  // Match the demo's gradient in the paper's bounding box at every aspect ratio.
  ctx.save();
  ctx.translate(left, 4);
  ctx.scale(489 - left, bottom - 4);
  const wash = ctx.createLinearGradient(0, 0, 0.13, 1);
  wash.addColorStop(0, '#fcf0cd');
  wash.addColorStop(0.5, '#f5e5bd');
  wash.addColorStop(1, '#eacb92');
  ctx.fillStyle = wash;
  ctx.fillRect(-0.01, -0.01, 1.02, 1.02);
  ctx.restore();
  ctx.beginPath();
  for (let y = 0; y < bottom; y += 29) {
    for (let x = 0; x < 500; x += 69) {
      for (const [dx, dy, length, slope] of PAPER_FIBRES) {
        ctx.moveTo(x + dx, y + dy);
        ctx.lineTo(x + dx + length, y + dy + slope);
      }
    }
  }
  ctx.strokeStyle = 'rgba(164,124,78,0.275)';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#6d4d32';
  ctx.lineWidth = 2.4;
  ctx.stroke(edge);

  fillAndStroke(ctx, FOLD, '#d7b582', '#956d43', 1.4);
  // Bound the left margin on long letters so the red rules stay clear of the ink.
  const margin = Math.min(26, 15 / sx);
  const gap = Math.min(4, 3 / sx);
  ctx.strokeStyle = 'rgba(173,92,70,0.68)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  for (const x of [margin, margin + gap]) {
    ctx.moveTo(x, 16);
    ctx.lineTo(x - 1, 95);
  }
  ctx.stroke();
  ctx.strokeStyle = '#ba9b70';
  ctx.lineWidth = 1.1;
  ctx.stroke(BOTTOM_RULES);
  ctx.restore();

  if (thought) {
    for (const [x, y, radius] of [[-13, 7, 6], [-6, 18, 3]]) {
      const dot = new Path2D();
      dot.ellipse(width / 2 + x, height + y, radius, radius * 0.82, 0, 0, Math.PI * 2);
      fillAndStroke(ctx, dot, '#efe8d1', '#554b3b', 1.6);
    }
  }
}

export function createDialogueLetter(scene, { x, y, width, height, tail, thought = false }) {
  let tip = null;
  if (tail) {
    const baseX = tail.baseX ?? tail.tipX - tail.lean * (tail.tipY - (y + height - 3)) * 0.45;
    tip = { x: tail.tipX - x, y: tail.tipY - y, baseX: baseX - x, halfWidth: tail.halfWidth };
  }
  const left = Math.floor(Math.min(0, tip?.x ?? 0)) - 2;
  const right = Math.ceil(Math.max(width, tip?.x ?? 0)) + 2;
  const bottom = Math.ceil(Math.max(height + (thought ? 23 : 0), tip?.y ?? 0)) + 2;
  const key = 'dialogue-letter-' + JSON.stringify([width, height, tip, thought]);
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, (right - left) * RESOLUTION, (bottom + 2) * RESOLUTION);
    const ctx = texture.getContext();
    ctx.save();
    ctx.scale(RESOLUTION, RESOLUTION);
    ctx.translate(-left, 2);
    paintSheet(ctx, width, height, tip, thought);
    ctx.restore();
    texture.refresh();
  }
  return scene.add.image(x + left, y - 2, key).setOrigin(0).setScale(1 / RESOLUTION);
}
