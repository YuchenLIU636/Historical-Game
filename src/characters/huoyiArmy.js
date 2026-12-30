export const armies = [
  { id: 'yuan', commander: '李淵', division: '小股部隊', reserveLabelOffset: -18,
    x: 510, blocks: 1, rows: 4, columns: 5, cloth: '#8a4781', fold: '#552750',
    emblem: 'M14 14 A4 4 0 1 1 6 14 A4 4 0 1 1 14 14Z' },
  { id: 'lee', commander: '李世民', division: '右軍', reserveLabelOffset: 23,
    x: 692, blocks: 2, rows: 8, columns: 8, cloth: '#c63420', fold: '#8b1b13',
    emblem: 'M4 10 L10 13 L16 10 L10 18Z' },
  { id: 'jiancheng', commander: '李建成', division: '左軍', reserveLabelOffset: -11,
    x: 891, blocks: 1, rows: 8, columns: 8, cloth: '#187663', fold: '#114534',
    emblem: 'M10 9 L15 14 L10 19 L5 14Z' },
  { id: 'chaishao', commander: '柴紹', division: '中軍', reserveLabelOffset: 0,
    x: 1050, blocks: 1, rows: 8, columns: 8, cloth: '#315e99', fold: '#173867',
    emblem: 'M5 17 L10 10 L15 17Z' },
];

// One cached illustration per command keeps even the paired ranks a single drag target.
const ink = '#35251e';
const gold = '#ffdb81';
const spacing = 10;

function paint(ctx, path, fill, edge = ink, weight = 0.85) {
  const shape = new Path2D(path);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(shape);
  }
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = weight;
    ctx.stroke(shape);
  }
}

export function infantryStamp(cloth, { step = 0, thrust = 0, bow = false } = {}) {
  const soldier = document.createElement('canvas');
  // Leave room for the spear to swing out past the shield in combat.
  soldier.width = thrust ? 78 : 45;
  soldier.height = 72;
  const ctx = soldier.getContext('2d');
  ctx.scale(3, 3);
  ctx.translate(thrust ? 19 : 8, 21);
  ctx.lineJoin = ctx.lineCap = 'round';
  // Feet at the origin. Spears lean towards the city, with the shield on the near arm.
  paint(ctx, `M-3 -5 L${-3.6 - step} 0 H${-1 - step} L0 -3 L${1 + step} 0 H${4 + step} L3 -5Z`, '#45302a');
  paint(ctx, 'M-3 -10 Q0 -12 3 -10 L4 -3 Q1 -1 -4 -3Z', cloth);
  paint(ctx, 'M-2 -8 H2 L2.6 -4 H-2.5Z', '#656061');
  paint(ctx, 'M-2 -6 H2', null, '#ebbd61', 0.8);
  if (bow) {
    paint(ctx, 'M-3 -15 Q-11 -8 -3 -1', null, ink, 1.4);
    paint(ctx, 'M-3 -15 L1 -8 L-3 -1', null, gold, 0.55);
    paint(ctx, 'M-7.8 -8 H2', null, ink, 0.9);
  } else {
    ctx.save();
    ctx.translate(-3 - thrust * 2, -7);
    ctx.rotate(-thrust * 1.12);
    ctx.translate(3, 7);
    paint(ctx, 'M-2 -2 L-5.2 -16', null, ink, 1.25);
    paint(ctx, 'M-6.1 -20 L-3.9 -16 L-5.9 -15.6Z', '#fff2bc', ink, 0.55);
    paint(ctx, 'M-5 -15.5 L-7 -12.5 L-4.5 -13Z', cloth, null);
    ctx.restore();
  }
  paint(ctx, 'M-3.5 -12 L-3.4 -8 Q-2 -6 1 -7 L2 -12Z', '#ffcf92');
  paint(ctx, 'M-2.6 -10 V-9', null, ink, 1.1);
  paint(ctx, 'M0 -14 Q0 -18.5 4 -17 L1 -14Z', cloth, ink, 0.55);
  paint(ctx, 'M-4 -11 Q-3.6 -15.8 0 -15 Q3.8 -15 3.6 -11 L4 -8 L1 -9 L0 -11Z', '#5a5051');
  paint(ctx, 'M-3.7 -11.4 Q-2.8 -15 0 -14.5 L-1.2 -12Z', '#e2d3af', null);
  paint(ctx, 'M-0.3 -9 Q2.5 -11 5 -9 V-5 L2.5 -2.7 L0 -5Z', cloth, ink, 0.65);
  paint(ctx, 'M1 -9 H4', null, gold, 0.8);
  return soldier;
}

export function drawStandard(ctx, { cloth, fold, emblem }) {
  // A silk swallowtail and a distinct, non-lettered device identify each regiment.
  paint(ctx, 'M0 40 V5', null, ink, 2.8);
  paint(ctx, 'M-0.3 40 V5', null, '#d89a48', 1);
  paint(ctx, 'M0 0 L2.6 4 L0 8 L-2.6 4Z', gold);
  paint(ctx, 'M0 7 C13 1 20 13 34 6 L28 15 L35 22 C22 28 13 17 0 24Z', cloth, ink, 1.4);
  paint(ctx, 'M18 8 Q23 14 18 21 Q28 26 34 22 L28 15 L34 6 Q25 10 18 8Z', fold, null);
  paint(ctx, 'M2 9 Q9 6 18 10 T30 10 M2 21 Q9 18 18 21 T30 21', null, gold, 1.1);
  paint(ctx, emblem, '#ffe7a0', null);
  paint(ctx, 'M0 7 Q-6 7 -8 14 L-4 12 L-5 17 Q0 13 0 7Z', cloth);
}

export function armyTexture(scene, unit) {
  const key = 'huoyi-army-' + unit.id;
  if (scene.textures.exists(key)) return key;

  const blockWidth = unit.columns * spacing + 8;
  const width = (blockWidth + 8) * unit.blocks + 2;
  const rowSpacing = 8;
  const height = 50 + (unit.rows - 1) * rowSpacing;
  const art = document.createElement('canvas');
  art.width = width * 3;
  art.height = height * 3;
  const ctx = art.getContext('2d');
  ctx.scale(3, 3);
  ctx.lineJoin = ctx.lineCap = 'round';
  const soldier = infantryStamp(unit.cloth);

  for (let block = 0; block < unit.blocks; block++) {
    const left = 5 + block * (blockWidth + 8);
    ctx.save();
    ctx.translate(left + blockWidth / 2 - 9, 1);
    drawStandard(ctx, unit);
    ctx.restore();
    for (let row = 0; row < unit.rows; row++) {
      for (let col = 0; col < unit.columns; col++) {
        const x = left + 6 + col * spacing + unit.rows - 1 - row;
        const y = 45 + row * rowSpacing;
        ctx.fillStyle = 'rgba(60,32,15,0.38)';
        ctx.beginPath();
        ctx.ellipse(x + 1.4, y, 5.6, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(soldier, x - 8, y - 21, 15, 24);
      }
    }
  }

  // Downsample once so the fine spear points stay smooth at map scale.
  const texture = scene.textures.createCanvas(key, width, height);
  const output = texture.getContext();
  output.imageSmoothingQuality = 'high';
  output.drawImage(art, 0, 0, width, height);
  texture.refresh();
  return key;
}
