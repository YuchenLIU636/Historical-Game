const RESOLUTION = 2;
const ABOVE = 208;
const BELOW = 143;
const SIDE_MARGIN = 40;

function shape(ctx, outline, fill, stroke, weight = 1) {
  const path = new Path2D(outline);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(path);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke(path);
  }
}

function verticalWash(ctx, top, bottom, stops) {
  const wash = ctx.createLinearGradient(0, top, 0, bottom);
  for (const [offset, colour] of stops) wash.addColorStop(offset, colour);
  return wash;
}

// The stepped shoulders and rounded returns follow the shape of a carved wooden tablet.
function tablet(half, top, bottom) {
  return `M ${-half + 27} ${top} H ${half - 27}
    q 1 10 10 12 h 7 q 0 9 10 10 V ${bottom - 22}
    q -10 1 -10 10 h -7 q -9 2 -10 12 H ${-half + 27}
    q -1 -10 -10 -12 h -7 q 0 -9 -10 -10 V ${top + 22}
    q 10 -1 10 -10 h 7 q 9 -2 10 -12 Z`;
}

function woodFace(ctx, half) {
  const shell = tablet(half, -97, 122);
  ctx.save();
  ctx.translate(0, 5);
  shape(ctx, shell, '#6b3b22', '#432216', 3);
  ctx.restore();
  shape(ctx, shell, verticalWash(ctx, -97, 122, [
    [0, '#fff0a5'], [0.11, '#efb343'], [0.45, '#bd722d'], [0.74, '#e7a13e'], [1, '#af6129'],
  ]), '#75401e', 2.5);
  shape(ctx, tablet(half - 4, -93, 118), null, '#ffdf7e', 1.2);
  shape(ctx, tablet(half - 10, -86, 111), '#985524', '#78461d', 1.8);
  const face = tablet(half - 14, -82, 107);
  shape(ctx, face, verticalWash(ctx, -82, 107, [
    [0, '#f2b74d'], [0.16, '#ffdb73'], [0.46, '#ffe497'], [0.74, '#fbd374'], [1, '#e9ae4c'],
  ]), '#ffe69a', 1.8);

  ctx.save();
  ctx.clip(new Path2D(face));
  // Short, tapered grain strokes leave the inscription well lit and in clear ink.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.translate(-half, 0);
    const grain = [
      'M11 -62 C63 -73 102 -55 180 -62 C120 -51 64 -69 11 -60Z',
      'M46 -54 C89 -57 106 -50 147 -53 Q111 -47 80 -52 Q61 -55 46 -54Z',
      'M13 21 C43 18 55 6 77 11 C56 10 46 22 13 24Z',
      'M15 29 C43 25 57 14 72 15 Q55 19 39 26 Q27 30 15 30Z',
      'M14 81 C45 64 81 82 117 74 Q92 83 53 77 Q30 75 14 83Z',
      'M61 95 C114 83 169 99 215 88 Q183 102 122 94 Q89 91 61 95Z',
    ];
    for (const stroke of grain) shape(ctx, stroke, 'rgba(152,82,28,0.13)');
    ctx.restore();
  }
  ctx.restore();

  // Mirrored shallow cloud-scroll carvings at the ends of the top and bottom rails.
  for (const side of [-1, 1]) {
    for (const top of [true, false]) {
      ctx.save();
      ctx.translate(side * (half - 11), top ? -85 : 111);
      ctx.scale(-side, top ? 1 : -1);
      const carving = 'M2 39 Q3 30 12 29 Q22 29 22 21 Q21 15 15 17 '
        + 'Q11 19 14 22 Q6 21 8 15 Q9 10 17 10 Q31 10 34 4 H53';
      shape(ctx, carving, null, '#d19749', 3.7);
      ctx.translate(0, -1.2);
      shape(ctx, carving, null, '#fff0ae', 1.8);
      ctx.restore();
    }
  }
}

function weatherWood(ctx, half) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = verticalWash(ctx, -97, 126, [
    [0, 'rgba(87,76,67,.65)'], [0.45, 'rgba(150,130,105,.54)'], [1, 'rgba(88,70,57,.58)'],
  ]);
  ctx.fillRect(-half - 2, -100, half * 2 + 4, 230);

  // Uneven darkening of the end grain; the inscription sits on the lighter centre.
  for (const [x, y, radius] of [[-half + 14, -80, 147], [half - 12, -23, 105], [-half + 80, 123, 85]]) {
    const stain = ctx.createRadialGradient(x, y, 0, x, y, radius);
    stain.addColorStop(0, 'rgba(53,42,34,.46)');
    stain.addColorStop(1, 'rgba(53,42,34,0)');
    ctx.fillStyle = stain;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  const fibres = [
    [-half + 18, -59, 120], [-half + 27, -50, 88], [-half + 11, -44, 53],
    [-half + 4, 58, 81], [-half + 72, 88, 102], [-half + 51, 95, 66],
    [half - 124, -47, 103], [half - 108, -8, 91], [half - 73, 0, 68],
  ];
  for (const [x, y, length] of fibres) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(length / 100, 1);
    shape(ctx, 'M0 2 Q19 -2 43 0 T100 -2 Q72 2 45 1.5 T0 2Z', '#805e4090');
    shape(ctx, 'M4 3 Q25 .5 46 2 T79 1', null, '#e8d2a089', 0.8);
    ctx.restore();
  }

  // Stroke the exposed fibres first, then punch out the missing wood through
  // every layer, including the back of the tablet. The black scene shows through.
  const breaks = [
    [-half, 'M-7 -40 L6 -45 L10 -53 L21 -55 L18 -58 L39 -65 L34 -66 L54 -77 L50 -78 L75 -89 L80 -105', 'L-8 -105Z'],
    [half, 'M8 -38 L-10 -31 L-25 -32 L-40 -25 L-53 -26 L-89 -15 L-56 -21 L-44 -20 L-24 -26 L-12 -25 L8 -20', 'Z'],
    [-half + 98, 'M-33 132 L-19 119 L-11 118 L-4 108 L5 106 L22 94 L12 109 L9 110 L5 120 L5 132', 'Z'],
    [half * 0.40, 'M-28 -104 L-22 -94 L-11 -93 L-8 -88 L4 -90 L9 -86 L24 -92 L32 -103', 'Z'],
  ];
  for (const [x, fracture, closure] of breaks) {
    ctx.save();
    ctx.translate(x, 0);
    shape(ctx, fracture, null, '#77563b', 6);
    shape(ctx, fracture, null, '#c5a172', 2.7);
    ctx.globalCompositeOperation = 'destination-out';
    shape(ctx, fracture + closure, '#000');
    ctx.restore();
  }
  ctx.restore();
}

function silkKnot(ctx, half, side) {
  ctx.save();
  ctx.translate(side * (half - 12), -70);
  ctx.scale(side, 1);
  shape(ctx, 'M0 0 Q7 -6 15 -4 Q27 0 26 15 L26 23', null, '#7e3521', 3.7);
  shape(ctx, 'M0 0 Q7 -6 15 -4 Q27 0 26 15 L26 23', null, '#e09b4c', 1.6);
  ctx.translate(26, 33);
  const knot = 'M0 -13 C-9 -13 -9 -5 0 0 C7 7 13 3 10 -3 C7 -7 2 -5 0 0 '
    + 'C-3 6 -2 11 0 14 C5 9 6 4 0 0 C-6 -6 -13 -4 -10 3 C-6 8 -1 4 0 0 '
    + 'C5 -6 6 -12 0 -13Z';
  shape(ctx, knot, null, '#8e3422', 4.8);
  shape(ctx, knot, null, '#f58152', 2.4);
  shape(ctx, 'M-3 14 Q0 11 3 14 L3 18 Q0 22 -3 18Z', '#519583', '#f5cd77', 1.3);
  shape(ctx, 'M-2 21 L2 21 C7 28 3 39 9 43 L5 42 L7 46 L2 44 L1 47 '
    + 'C-4 44 -3 36 -5 42 Q-7 31 -2 21Z', '#c84b33', '#783823', 1.3);
  shape(ctx, 'M0 22 Q-2 36 2 42 M2 23 Q2 34 5 40', null, '#f5975f', 1);
  ctx.restore();
}

function honourInlay(ctx) {
  // A single folded strip of red silk seats the earned title below the inscription.
  ctx.save();
  ctx.scale(1.1, 1);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    shape(ctx, 'M151 44 L202 46 L191 62 L203 76 L153 80Z', '#a74227', '#965727', 1.4);
    shape(ctx, 'M160 76 L175 88 L174 68Z', '#713722', '#8c4b25');
    shape(ctx, 'M179 49 L197 50 M178 73 L198 72', null, '#e79d55', 1.4);
    ctx.restore();
  }
  const ribbon = 'M-174 40 Q0 31 174 40 V87 Q0 78 -174 87Z';
  shape(ctx, ribbon, verticalWash(ctx, 35, 87, [
    [0, '#be4c32'], [0.48, '#a3422e'], [1, '#883722'],
  ]), '#834325', 1.8);
  shape(ctx, 'M-171 43 Q0 34 171 43 M-171 83 Q0 74 171 83', null, '#e9a756', 1.2);
  ctx.restore();
}

export function createResultPlaque(scene, x, y, width, { plain = false } = {}) {
  const boardWidth = Math.ceil(width);
  const key = 'result-maple-plaque-' + (plain ? 'plain-' : '') + boardWidth;
  const canvasWidth = boardWidth + SIDE_MARGIN * 2;
  const canvasHeight = ABOVE + BELOW;
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, canvasWidth * RESOLUTION, canvasHeight * RESOLUTION);
    const ctx = texture.getContext();
    ctx.save();
    ctx.scale(RESOLUTION, RESOLUTION);
    ctx.translate(canvasWidth / 2, ABOVE);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    woodFace(ctx, boardWidth / 2);
    if (plain) {
      weatherWood(ctx, boardWidth / 2);
    } else {
      for (const side of [-1, 1]) silkKnot(ctx, boardWidth / 2, side);
      honourInlay(ctx);
    }
    ctx.restore();
    texture.refresh();
  }
  return scene.add.image(x, y, key).setOrigin(0.5, ABOVE / canvasHeight).setScale(1 / RESOLUTION);
}
