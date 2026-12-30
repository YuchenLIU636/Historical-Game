// Joint and sleeve landmarks measured on the trimmed, 400-pixel-high illustrations.
// A detached arm is drawn onto its own character's canvas, keeping the original foot anchor.
const FIGURE_HEIGHT = 400;
const MARGIN = 76;
const rigs = {
  yuan: {
    attachment: [[61, 178], [49, 218]], fabric: '#50307b',
    shoulder: [56, 192], elbow: [31, 238], wrist: [23, 285], side: -1,
    cloth: ['#5b3882', '#53307a', '#47246b'], edge: '#452761', half: 14,
    cut: [[4, 180], [59, 180], [57, 193], [48, 214], [40, 239], [34, 266], [29, 300], [4, 302]],
  },
  lee: {
    attachment: [[60, 182], [48, 216]], fabric: '#a10202',
    shoulder: [57, 191], elbow: [40, 229], wrist: [31, 277], side: -1,
    cloth: ['#a20e12', '#95090d', '#78070b'], edge: '#750b10', half: 13,
    cut: [[9, 179], [59, 180], [56, 199], [47, 219], [42, 248], [38, 269], [34, 289], [9, 290]],
  },
  liu: {
    attachment: [[99, 179], [114, 216]], fabric: '#a73030',
    shoulder: [106, 193], elbow: [127, 236], wrist: [131, 286], side: 1,
    cloth: ['#ac3438', '#a32e32', '#95272b'], edge: '#842329', half: 14,
    cut: [[102, 175], [156, 176], [156, 300], [126, 300], [121, 268], [119, 240], [114, 211]],
  },
  pei: {
    attachment: [[97, 179], [113, 214]], fabric: '#a83030',
    shoulder: [103, 191], elbow: [126, 246], wrist: [86, 247], side: 1,
    cloth: ['#a4383c', '#9c3035', '#8c292e'], edge: '#7c2427', half: 15,
    cut: [[98, 177], [151, 177], [151, 274], [119, 272], [116, 256], [82, 262], [78, 255], [81, 238], [101, 227]],
    // Rebuild the tunic under the folded right sleeve. The other hand holds the scroll.
    torso: [[98, 179], [109, 204], [112, 227], [117, 267], [117, 276], [81, 273], [81, 234], [95, 223]], sample: 99,
  },
};

function path(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) {
    ctx.lineTo(...point);
  }
  ctx.closePath();
}

function mix(start, end, progress) {
  return start + (end - start) * progress;
}

function between(start, end, progress) {
  return [mix(start[0], end[0], progress), mix(start[1], end[1], progress)];
}

function timed(time, start, end) {
  const progress = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return progress * progress * (3 - 2 * progress);
}

function ellipse(ctx, x, y, radiusX, radiusY, color, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, angle, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

// Project an upright painted figure as seen from below. Adjacent rows share their
// source edges; the hem is nearer the viewer than the hat. Apply this AFTER drawing
// each complete pose so the sword and sleeves receive the same projection as the body.
function lowAngleProjector(texture, depth) {
  const { width, height } = texture;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const target = texture.getContext();
  const sourceY = v => height * (1 + depth) * v / (1 + depth * v);
  const bands = [];
  for (let y = 0; y < height; y += 3) {
    const end = Math.min(y + 3, height);
    const top = sourceY(y / height);
    const bottom = sourceY(end / height);
    const scale = (1 + depth * 0.23) / (1 + depth * (1 - (top + bottom) / (2 * height)));
    const w = width * scale;
    bands.push([0, top, width, bottom - top, (width - w) / 2, y, w, end - y]);
  }
  return {
    painter: canvas.getContext('2d'),
    present() {
      target.clearRect(0, 0, width, height);
      for (const band of bands) target.drawImage(canvas, ...band);
    },
  };
}

function makeRig(scene, actor, id, {
  rig = rigs[id], key = 'uprising-gesture-' + id, margin = MARGIN, drawSword = id === 'yuan', lowAngle = 0,
} = {}) {
  const frame = actor.frame;
  const width = Math.round(frame.cutWidth * FIGURE_HEIGHT / frame.cutHeight);
  const drawFigure = ctx => ctx.drawImage(
    frame.source.image, frame.cutX, frame.cutY, frame.cutWidth, frame.cutHeight,
    0, 0, width, FIGURE_HEIGHT,
  );
  const base = document.createElement('canvas');
  base.width = width;
  base.height = FIGURE_HEIGHT;
  const ctx = base.getContext('2d');
  drawFigure(ctx);
  ctx.save();
  path(ctx, rig.cut);
  ctx.clip();
  ctx.clearRect(0, 0, width, FIGURE_HEIGHT);
  if (rig.torso) {
    path(ctx, rig.torso);
    ctx.clip();
    // A narrow strip of the same tunic contains the proper belt and lamellar bands.
    const sourceScale = frame.cutHeight / FIGURE_HEIGHT;
    if (rig === rigs.pei) {
      // The folded sleeve covered both tunic and document. Sample clear cloth
      // above it and continue the exposed roll on its original slant.
      ctx.drawImage(frame.source.image, frame.cutX + 68 * sourceScale, frame.cutY + 193 * sourceScale,
        18 * sourceScale, 10 * sourceScale, 75, 175, 45, 104);
      const slope = -0.32;
      ctx.transform(1, 0, slope, 1, -228 * slope, 0);
      ctx.drawImage(frame.source.image, frame.cutX + 71 * sourceScale, frame.cutY + 226 * sourceScale,
        26 * sourceScale, 3 * sourceScale, 71, 228, 26, 38);
    } else {
      const sampleX = frame.cutX + rig.sample * sourceScale;
      ctx.drawImage(frame.source.image, sampleX, frame.cutY, 2 * sourceScale, frame.cutHeight,
        0, 0, width, FIGURE_HEIGHT);
    }
  }
  ctx.restore();
  if (drawSword) {
    // Erase just the painted grip. The guarding hand, dark sheath and brass tip stay put.
    ctx.save();
    path(ctx, [[94, 253], [103, 245], [114, 246], [119, 260], [125, 266], [115, 271], [103, 270]]);
    ctx.clip();
    const cloth = ctx.createLinearGradient(96, 249, 120, 269);
    cloth.addColorStop(0, '#533279');
    cloth.addColorStop(1, '#5b3882');
    ctx.fillStyle = cloth;
    ctx.fillRect(91, 242, 40, 34);
    ctx.restore();
  }

  const actorScale = actor.displayHeight / FIGURE_HEIGHT;
  const texture = scene.textures.createCanvas(key, width + margin * 2, FIGURE_HEIGHT);
  const projection = lowAngle ? lowAngleProjector(texture, lowAngle) : null;
  const painter = projection?.painter ?? texture.getContext();
  return {
    rig,
    activate(scale = actorScale) {
      actor.setTexture(key).setOrigin(0.5, 1).setScale(scale);
    },
    paint(drawPose, originalAlpha) {
      painter.setTransform(1, 0, 0, 1, 0, 0);
      painter.clearRect(0, 0, texture.width, FIGURE_HEIGHT);
      painter.save();
      painter.translate(margin, 0);
      if (originalAlpha < 1) {
        painter.drawImage(base, 0, 0);
        drawPose(painter, rig);
      }
      if (originalAlpha > 0) {
        painter.globalAlpha = originalAlpha;
        drawFigure(painter);
      }
      painter.restore();
      projection?.present();
      texture.refresh();
    },
    release() {
      scene.textures.remove(key);
    },
  };
}

// Sew the sleeve between two fixed points of the robe, from the collar to the
// underarm. Only the elbow and cuff travel; no rotating cut edge crosses the chest.
function sleeve(ctx, rig, elbow, wrist) {
  const [collar, underarm] = rig.attachment;
  const shoulder = rig.shoulder;
  function unit(start, end) {
    const dx = end[0] - start[0], dy = end[1] - start[1];
    const length = Math.hypot(dx, dy) || 1;
    return [dx / length, dy / length];
  }
  const lower = unit(elbow, wrist);
  const cuff = [wrist[0] - lower[0] * 4, wrist[1] - lower[1] * 4];
  const shade = ctx.createLinearGradient(...shoulder, ...wrist);
  shade.addColorStop(0, rig.fabric);
  shade.addColorStop(0.58, rig.cloth[1]);
  shade.addColorStop(1, rig.cloth[2]);

  // Make one rounded cloth silhouette, even when the forearm folds tightly
  // against the upper arm. Two independently outlined segments leave a dark seam.
  function clothShape(inset, colour) {
    const radius = rig.half - inset;
    const cuffRadius = rig.half * 0.80 - inset;
    const upper = unit(shoulder, elbow);
    const offset = ([x, y], [dx, dy], amount) => [x - dy * amount, y + dx * amount];
    const topSign = -rig.side;
    const mid = [shoulder[0] - rig.side * 2, shoulder[1] + 3];
    const elbowTop = offset(elbow, upper, radius * topSign);
    const elbowBottom = offset(elbow, upper, -radius * topSign);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(...collar);
    ctx.quadraticCurveTo(...offset(mid, upper, (radius + 1) * topSign), ...elbowTop);
    ctx.lineTo(...elbowBottom);
    ctx.quadraticCurveTo(...offset(mid, upper, radius * -topSign), ...underarm);
    // Underlap the original cut on its torso side. Both attachments are fixed
    // even while the outer shoulder curves into different arm directions.
    ctx.lineTo(underarm[0] - rig.side * 7, underarm[1] - 3);
    ctx.lineTo(collar[0] - rig.side * 5, collar[1] + 5);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, ...elbow, radius, radius, colour);
    path(ctx, [offset(elbow, lower, radius), offset(cuff, lower, cuffRadius),
      offset(cuff, lower, -cuffRadius), offset(elbow, lower, -radius)]);
    ctx.fill();
  }
  clothShape(0, rig.edge);
  clothShape(1.1, shade);
  const endWidth = rig.half * 0.8;
  ctx.beginPath();
  ctx.moveTo(cuff[0] - lower[1] * endWidth, cuff[1] + lower[0] * endWidth);
  ctx.lineTo(cuff[0] + lower[1] * endWidth, cuff[1] - lower[0] * endWidth);
  ctx.strokeStyle = rig.edge;
  ctx.lineWidth = 1.7;
  ctx.stroke();
}
function fist(ctx, wrist, angle, gripping) {
  ctx.save();
  ctx.translate(...wrist);
  ctx.rotate(angle);
  ellipse(ctx, 0, 0, 7.5, 6.2, '#c6917d');
  ellipse(ctx, -0.5, -0.8, 7, 5.6, '#f9d8c4');
  ellipse(ctx, 3, -3.2, 4.2, 2.5, '#fbe1cf', -0.37);

  ctx.strokeStyle = '#d7a38c';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(-2, 1);
  ctx.lineTo(-3, 3.1);
  ctx.moveTo(0.9, 1.3);
  ctx.lineTo(0.3, 3.3);
  ctx.stroke();
  if (gripping) {
    ctx.fillStyle = '#f4c8ae';
    ctx.fillRect(-4, 2.5, 6, 1);
  }
  ctx.restore();
}

// Replace just one painted sleeve on a front-facing figure. Leaving the other
// hand and scabbard in the source artwork also keeps a three-quarter gesture readable.
export function createFrontArmPose(scene, actor, id, landmarks = {}) {
  const rig = { ...rigs[id], ...landmarks };
  const model = makeRig(scene, actor, id, {
    rig, key: scene.scene.key + '-arm-' + id, margin: 14, drawSword: false,
  });
  return {
    paint(height, elbow, wrist, gripping) {
      model.activate(height / FIGURE_HEIGHT);
      model.paint(ctx => {
        // Keep the two sides of a tightly folded sleeve from crossing at the elbow.
        // Its round fabric contour continues right up to the wrist holding the paper.
        const bendIn = between(rig.shoulder, elbow, 0.76);
        const bendOut = between(elbow, wrist, 0.24);
        const cuff = between(elbow, wrist, 0.88);
        const fabric = ctx.createLinearGradient(...rig.shoulder, ...wrist);
        rig.cloth.forEach((color, index) => fabric.addColorStop(index / 2, color));
        ctx.beginPath();
        ctx.moveTo(...rig.shoulder);
        ctx.lineTo(...bendIn);
        ctx.quadraticCurveTo(...elbow, ...bendOut);
        ctx.lineTo(...cuff);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = rig.edge;
        ctx.lineWidth = rig.half * 1.86;
        ctx.stroke();
        ctx.strokeStyle = fabric;
        ctx.lineWidth -= 2.1;
        ctx.stroke();
        fist(ctx, wrist, 0, gripping);
      }, 0);
    },
    release: model.release,
  };
}

function sword(ctx, grip, angle, length) {
  ctx.save();
  ctx.translate(...grip);
  ctx.rotate(angle);
  ctx.lineJoin = 'round';
  if (length > 1) {
    const tip = 8 + length;
    const bevel = Math.min(9, length);
    path(ctx, [[8, -4.2], [tip - bevel, -3.1], [tip, 0], [tip - bevel, 3.3], [8, 4.2]]);
    ctx.fillStyle = '#e9ebe0';
    ctx.fill();
    ctx.strokeStyle = '#3d3a36';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    path(ctx, [[8, 0.2], [tip, 0], [tip - bevel, 3.3], [8, 4.2]]);
    ctx.fillStyle = '#81928c';
    ctx.fill();
  }
  ctx.fillStyle = '#49352c';
  ctx.fillRect(-10, -2.8, 17, 5.6);
  ctx.fillStyle = '#c8a052';
  ctx.fillRect(-11, -3.4, 3.2, 6.8);
  for (const x of [-6, -2, 2]) {
    ctx.fillRect(x, -2.9, 1.1, 5.8);
  }
  path(ctx, [[6, -6.5], [9, -7.5], [11, -5], [9, 0], [11, 5], [9, 7.5], [6, 6.5], [6, 2]]);
  ctx.fillStyle = '#c9a258';
  ctx.fill();
  ctx.strokeStyle = '#79653d';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

const DRAW_TIME = 1810;
const CHEER_TIME = 1480;

function drawProclamation(ctx, rig, progress) {
  const reach = timed(progress, 0, 0.27);
  const draw = timed(progress, 0.28, 0.60);
  const turn = timed(progress, 0.61, 0.84);
  const lift = timed(progress, 0.69, 1);
  const startAngle = 1.095;
  const visibleBlade = 78 * draw;
  const grip = [
    (106 - visibleBlade * Math.cos(startAngle)) - (62 * turn + 20 * lift),
    (261 - visibleBlade * Math.sin(startAngle)) - (9 * turn + 72 * lift),
  ];
  const angle = startAngle + 3.34 * turn;
  const wrist = between(rig.wrist, grip, reach);
  const reachedElbow = between(rig.elbow, [42, 251], reach);
  const drawnElbow = between(reachedElbow, [24, 231], draw);
  const elbow = between(drawnElbow, [13, 168], lift);
  sword(ctx, grip, angle, visibleBlade);
  sleeve(ctx, rig, elbow, wrist);
  fist(ctx, wrist, angle, reach > 0.92);
}

function drawCheer(ctx, rig, progress) {
  const gather = timed(progress, 0, 0.20);
  const raise = timed(progress, 0.17, 0.70);
  const rebound = Math.sin(timed(progress, 0.68, 1) * Math.PI) * 4;
  const [shoulderX, shoulderY] = rig.shoulder;
  const side = rig.side;
  // Move along arcs around the shoulder and elbow. The limbs keep their length
  // while a folded forearm opens, instead of collapsing through its pivot.
  const upperStart = Math.atan2((rig.elbow[0] - shoulderX) * side, rig.elbow[1] - shoulderY);
  const lowerStart = Math.atan2((rig.wrist[0] - rig.elbow[0]) * side, rig.wrist[1] - rig.elbow[1]);
  const gatheredUpper = mix(upperStart, 0.62, gather);
  const gatheredLower = mix(lowerStart, lowerStart < -1 ? -1.9 : 0.85, gather);
  const upperAngle = mix(gatheredUpper, 2.12, raise);
  const lowerAngle = mix(gatheredLower, lowerStart < -1 ? 2.88 - 2 * Math.PI : 2.88, raise);
  function joint(from, angle, length) {
    return [from[0] + side * Math.sin(angle) * length, from[1] + Math.cos(angle) * length];
  }
  const upperLength = mix(Math.hypot(rig.elbow[0] - shoulderX, rig.elbow[1] - shoulderY), 44, raise);
  const lowerLength = mix(Math.hypot(rig.wrist[0] - rig.elbow[0], rig.wrist[1] - rig.elbow[1]), 54, raise);
  const elbow = joint(rig.shoulder, upperAngle, upperLength);
  const wrist = joint(elbow, lowerAngle, lowerLength);
  wrist[1] += rebound;
  sleeve(ctx, rig, elbow, wrist);
  fist(ctx, wrist, -1.2 * raise * side, false);
}

export function prepareUprisingGestures(scene, stage, actors) {
  // The closest speaker has the steepest sightline from the front of the crowd.
  const perspective = { yuan: 0.21, lee: 0.16, liu: 0.14, pei: 0.12 };
  const delays = { yuan: 0, lee: 0, liu: 94, pei: 172 };
  const performers = Object.entries(actors).map(([id, actor]) => {
    const model = makeRig(scene, actor, id, { lowAngle: perspective[id] });
    model.activate();
    model.paint(null, 1);
    return { id, start: id === 'yuan' ? 0 : CHEER_TIME + delays[id],
      duration: id === 'yuan' ? DRAW_TIME : 720, model, frame: -1 };
  });
  let cheered = false;
  function sample(elapsed, onCheer) {
    if (!cheered && elapsed >= CHEER_TIME) {
      cheered = true;
      onCheer();
    }
    for (const performer of performers) {
      if (elapsed < performer.start) continue;
      const progress = Math.min(1, (elapsed - performer.start) / performer.duration);
      const frame = progress === 1 ? Infinity : Math.floor(progress * performer.duration * 0.032);
      if (frame === performer.frame) continue;
      performer.frame = frame;
      const drawPose = performer.id === 'yuan' ? drawProclamation : drawCheer;
      performer.model.paint((ctx, rig) => drawPose(ctx, rig, progress), 1 - timed(progress, 0, 0.13));
    }
  }
  let animation;
  stage.once('destroy', () => {
    animation?.stop();
    performers.forEach(performer => performer.model.release());
  });
  return onCheer => {
    sample(0, onCheer);
    const end = CHEER_TIME + 1000;
    animation = scene.tweens.addCounter({
      from: 0, to: end, duration: end,
      onUpdate: tween => sample(tween.getValue(), onCheer),
      onComplete: () => sample(end, onCheer),
    });
  };
}
