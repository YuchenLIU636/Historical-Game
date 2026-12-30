// Reuse the complete centre formation from 霍邑列陣 and the flanking standards
// from 城前議策. Direct previews need the same two textures as the story route.
const ranks = 'huoyi-challenge-ranks';
const formation = 'huoyi-formation';
const council = 'huoyi-council';
const frontRank = [99, 247, 389, 531, 676, 821, 966, 1110, 1259, 1421];

export function preloadChallengeRanks(scene) {
  if (!scene.textures.exists(formation)) {
    scene.load.image(formation, new URL('../../assets/3/bg3.4.png', import.meta.url).href);
  }
  if (!scene.textures.exists(council)) {
    scene.load.image(council, new URL('../../assets/3/bg3.5.png', import.meta.url).href);
  }
}

// The silhouettes use double-resolution coordinates local to each source crop.
function drawStandards(ctx, source) {
  for (const [x, pole] of [[397, 349], [1126, 806]]) {
    ctx.save();
    ctx.translate(x, 54);
    ctx.clip(new Path2D(`M-4 206 V57 Q-10 45 0 25 Q9 41 5 56
      Q26 48 53 62 C81 75 91 62 112 63 L114 70 L92 76 L115 127 L122 132
      Q99 146 57 131 Q29 120 5 135 V206 Z`));
    ctx.drawImage(source, 70, 856, 480, 127, -pole, 0, 960, 254);
    ctx.restore();
  }
}

function drawRanks(ctx, source) {
  // Trace the receding ranks, keeping the gaps between lances transparent.
  const outline = new Path2D(`M37 540 L54 491 L54 450 L97 415 L106 378 L119 415
    L139 397 L175 365 L199 345 L229 313 L234 295 L248 329 L273 292
    L298 283 L335 237 L344 248 L369 214 L385 219 L403 186 L437 204
    L468 174 L501 204 L534 177 L558 203 L599 179 L626 201 L657 177
    L689 201 L716 173 L756 214 L792 181 L823 212 L856 175 L887 204
    L915 173 L955 204 L981 176 L1014 205 L1034 181 L1075 210 L1118 176
    L1148 213 L1172 184 L1192 214 L1214 208 L1225 236 L1250 244
    L1274 267 L1300 298 L1317 298 L1342 332 L1365 356 L1394 382
    L1412 413 L1420 382 L1432 419 L1472 450 L1490 542 L1476 620
    L1374 620 L1366 598 L1312 598 L1301 620 L1214 620 L1204 580
    L1162 580 L1158 620 L1062 620 L1050 578 L1017 578 L1011 620
    L922 620 L903 579 L871 579 L866 620 L775 620 L755 581 L731 581
    L721 620 L630 620 L619 580 L589 580 L579 620 L489 620 L474 579
    L446 579 L437 620 L343 620 L335 581 L301 581 L298 620 L197 620
    L186 579 L154 579 L148 620 L55 620 Z`);
  // Front-rank boots, standard and spear tips.
  for (const x of frontRank) {
    outline.moveTo(x - 42, 610);
    for (const [dx, y] of [[42, 610], [39, 661], [45, 668], [17, 673],
      [5, 624], [-5, 624], [-16, 672], [-46, 670], [-35, 656]]) outline.lineTo(x + dx, y);
    outline.closePath();
  }
  outline.addPath(new Path2D(`M745 243 V60 L741 50 L749 21 L757 50 L754 61
    C831 35 829 102 920 79 L921 87 L881 93 L901 162 L925 166
    C861 200 819 127 756 169 V243 Z`));
  for (const [x, y] of [[133, 347], [179, 315], [273, 257], [335, 207],
    [431, 64], [500, 73], [534, 106], [577, 102], [641, 81], [688, 85],
    [995, 85], [1044, 76], [1068, 105], [1097, 64], [1166, 68], [1354, 313]]) {
    outline.addPath(new Path2D(`M${x - 3} ${y + 152} v-114 l-3 -6 6 -32 6 32 -3 6 v114 Z`));
  }
  outline.addPath(new Path2D('M40 627 L25 506 L19 454 L34 499 L47 627 Z'));
  ctx.clip(outline);
  ctx.drawImage(source, 640, 670, 762, 345, 0, 0, 1524, 690);
}

export function createChallengeRanks(scene) {
  if (!scene.textures.exists(ranks)) {
    const texture = scene.textures.createCanvas(ranks, 762, 352);
    const ctx = texture.getContext();
    ctx.scale(0.5, 0.5);
    ctx.fillStyle = 'rgba(57,34,12,0.25)';
    ctx.filter = 'blur(4px)';
    ctx.fill(new Path2D('M52 677 L426 425 H1100 L1480 677 Z'));
    for (const x of frontRank) {
      ctx.beginPath();
      ctx.ellipse(x, 671, 57, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.filter = 'none';
    drawStandards(ctx, scene.textures.get(council).getSourceImage());
    drawRanks(ctx, scene.textures.get(formation).getSourceImage());
    texture.refresh();
  }
  // The front rank stands between the open archway and the rocks on the right.
  return scene.add.image(806, 663, ranks).setOrigin(0.5, 336 / 352)
    .setScale(0.72).setName(ranks);
}
