// Both reaction portraits share a robe silhouette. These are the sleeve edges
// measured across their 320px-high previews, from upper arm down to cuff.
const sleeveEdges = [
  [166, 22, 104], [178, 17, 109], [190, 14, 112],
  [202, 11, 115], [214, 10, 115], [220, 11, 114],
];

function edgesAt(y) {
  const next = sleeveEdges.findIndex(row => row[0] >= y);
  if (next <= 0) return next === 0 ? sleeveEdges[0].slice(1) : sleeveEdges.at(-1).slice(1);
  const [y0, left, right] = sleeveEdges[next - 1];
  const [y1, nextLeft, nextRight] = sleeveEdges[next];
  const t = (y - y0) / (y1 - y0);
  return [left + t * (nextLeft - left), right + t * (nextRight - right)];
}

export function strokeRope(graphics, points, scale) {
  graphics.lineStyle(7.4 * scale, 0x563922).strokePoints(points);
  graphics.lineStyle(4.9 * scale, 0xc79859).strokePoints(points);
  // Short twisted fibres make the cord readable against red cloth and grey armour.
  let spacing = 3 * scale;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.hypot(dx, dy);
    if (!distance) continue;
    if (spacing <= distance) {
      const x = a.x + dx * spacing / distance;
      const y = a.y + dy * spacing / distance;
      const ux = dx * scale / distance;
      const uy = dy * scale / distance;
      graphics.lineStyle(1.45 * scale, 0xf1d49a)
        .lineBetween(x - ux + 1.65 * uy, y - uy - 1.65 * ux,
          x + ux - 1.65 * uy, y + uy + 1.65 * ux);
      spacing += 7.6 * scale;
    }
    spacing -= distance;
  }
}

export function createGateRope(scene, actor) {
  const back = scene.add.graphics();
  const front = scene.add.graphics();
  const scale = actor.displayHeight / 320;
  const centerX = actor.displayWidth / 2;
  // Five half-turns alternate in front of and behind the portrait.
  const halfTurns = 5;
  const steps = 40;
  function reveal(progress) {
    back.clear();
    front.clear();
    const turnsShown = Math.min(1, Math.max(0, progress)) * halfTurns;
    for (let turn = 0; turn < turnsShown; turn++) {
      const fraction = Math.min(1, turnsShown - turn);
      const samples = Math.ceil(fraction * steps);
      const points = [];
      for (let i = 0; i <= samples; i++) {
        const position = turn + Math.min(i / steps, fraction);
        const angle = position * Math.PI;
        const height = 170 + position * 9.4;
        const [left, right] = edgesAt(height);
        const slack = 1 + 5 * (1 - progress);
        const x = (left + right) / 2 - ((right - left) / 2 + slack) * Math.cos(angle);
        points.push({ x: x * scale - centerX, y: (height + 4.8 * Math.sin(angle) - 160) * scale });
      }
      strokeRope(turn % 2 === 0 ? front : back, points, scale);
    }
  }
  return { back, front, reveal };
}
