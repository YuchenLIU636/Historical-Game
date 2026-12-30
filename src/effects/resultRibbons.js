// Each folded strip uses the light and reverse sides of the same dyed silk.
const SILKS = [
  ['#ed6854', '#9c363a', '#ffa48a'],
  ['#55b9a5', '#246e67', '#a1dac5'],
  ['#efb848', '#b67428', '#ffe08b'],
];

function silkTexture(scene, dye) {
  const key = 'result-silk-' + dye;
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, 64, 100);
  const ctx = texture.getContext();
  ctx.scale(2, 2);
  const [face, back, glint] = SILKS[dye];
  ctx.fillStyle = back;
  ctx.fill(new Path2D('M22 3 C33 12 24 17 12 25 C6 29 8 32 12 35 L6 32 C-1 24 13 17 19 13 Q27 7 16 6 Z'));
  ctx.fillStyle = face;
  ctx.fill(new Path2D('M16 2 L24 3 Q31 6 25 13 Q26 8 19 8 L12 7 Z'));
  ctx.fill(new Path2D('M5 26 C5 31 15 31 20 35 C28 40 17 47 12 49 C19 40 14 39 8 36 Q0 33 5 26 Z'));
  ctx.strokeStyle = glint;
  ctx.lineWidth = 0.9;
  ctx.stroke(new Path2D('M16 3 Q24 3 26 6 M6 30 Q9 32 15 34'));
  texture.refresh();
  return key;
}

export function createResultRibbons(scene, x, y, plaqueWidth) {
  const half = plaqueWidth / 2;
  const group = scene.add.container(x, y).setName('result-ribbons');
  // Hang the colours around the silhouette, leaving the middle clear for the stars and text.
  const pieces = [
    [-half - 24, -124, 0, 0.86, -28], [-half * 0.72, -175, 1, 0.65, 32],
    [-half * 0.36, -215, 2, 0.52, -48], [half * 0.39, -210, 0, 0.55, 37],
    [half * 0.82, -166, 2, 0.68, -35], [half + 38, -110, 1, 0.89, 27],
    [-half - 72, -42, 2, 0.66, 24], [half + 76, -22, 0, 0.67, -32],
    [-half - 43, 55, 1, 0.77, -36], [half + 48, 75, 2, 0.73, 19],
  ];
  pieces.forEach(([px, py, dye, size, angle], index) => {
    const strip = scene.add.image(px, py, silkTexture(scene, dye))
      .setScale(size / 2).setAngle(angle).setFlipX(index % 2 === 1);
    group.add(strip);
    const sway = index % 2 === 0 ? 1 : -1;
    scene.tweens.add({
      targets: strip, x: px + sway * 7, y: py + 12 + (index % 4) * 3, angle: angle + sway * 21,
      duration: 1450 + (index % 5) * 200, delay: (index * 197) % 940,
      ease: 'Sine.easeInOut', yoyo: true, repeat: -1,
    });
  });
  return group;
}
