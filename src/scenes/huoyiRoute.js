import Phaser from 'phaser';
import { addMarchCommander } from '../characters/marchCommander.js';
import { drawMapArrow } from './hedongNarration.js';
import { residenceFigures } from './yuanResidenceStage.js';

// The route is printed into bg.3.1. Cover just its ink on a separate layer
// with plain terrain from the same illustration, preserving the cities and labels.
function terrainCover(scene, map) {
  const key = 'huoyi-route-terrain';
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, 976, 357);
    const ctx = texture.getContext();
    ctx.translate(-350, -300);
    ctx.save();
    ctx.filter = 'blur(3px)';
    ctx.lineWidth = 32;
    ctx.stroke(new Path2D(
      'M375 324 Q455 369 534 383 C642 383 806 358 876 488 ' +
      'C965 427 1026 432 1084 426 Q1193 411 1294 351 M876 488 Q806 562 814 656',
    ));
    for (const [x, y] of [[390, 336], [534, 383], [765, 401], [876, 488], [1084, 426], [1275, 360], [814, 640]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 35, 31, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    const source = map.texture.getSourceImage();
    ctx.globalCompositeOperation = 'source-atop';
    // Mirror at tile boundaries to keep the paper grain continuous.
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 8; x++) {
        ctx.save();
        ctx.translate(350 + (x + x % 2) * 128, 300 + (y + y % 2) * 60);
        ctx.scale(x % 2 ? -1 : 1, y % 2 ? -1 : 1);
        ctx.drawImage(source, 401, 279, 92, 43, 0, 0, 128, 60);
        ctx.restore();
      }
    }
    // The printed arrow ends right on the thin upper edge of the 霍邑 plaque.
    ctx.drawImage(source, 841, 654, 80, 3, 774, 654, 80, 3);
    texture.refresh();
  }
  return scene.add.image(350, 300, key).setOrigin(0);
}

export function prepareHuoyiRoute(scene, map, onArrival, arrived = false) {
  const corner = map.getTopLeft();
  const layer = scene.add.container(corner.x, corner.y).setScale(map.scaleX);
  map.once('destroy', () => layer.destroy());
  const yuan = addMarchCommander(scene, 'yuan', residenceFigures.yuan, 1210, { showFlag: false })
    .setName('huoyi-route-yuan').setPosition(160, 244).setScale(1.62);
  layer.add([terrainCover(scene, map), yuan]);

  // Routes and portrait offsets use the original 1672 × 941 illustration.
  // Offset the waist from the moving tip to leave the arrow and place names visible.
  function march(name, points, duration, onProgress, done) {
    const curve = new Phaser.Curves.CubicBezier(points);
    const arrow = drawMapArrow(scene, name, curve, done, {
      ink: 0xcf3521, edge: 0x812114, duration: arrived ? 0 : duration, onProgress,
    });
    layer.addAt(arrow, layer.getIndex(yuan));
    if (arrived) done();
  }

  function toHuoyi() {
    march('jiahubao-huoyi', [1334, 365, 1160, 504, 870, 482, 850, 644], 1750,
      (tip, t) => yuan.setPosition(tip.x - 96 + 16 * t, tip.y - 31 + 15 * t),
      onArrival);
  }
  return () => {
    march('xihe-jiahubao', [350, 321, 500, 435, 1080, 446, 1302, 348], 2450,
      (tip, t) => yuan.setPosition(tip.x - 190 + 126 * t, tip.y - 14 - 63 * Math.max(0, 1 - t * 6)),
      arrived ? toHuoyi : () => scene.time.delayedCall(400, toHuoyi));
  };
}
