// Registration in each escort's own 512px gallop. The collar follows the painted
// torso through the gait; the horse, helmet, quiver and legs stay on their frame.
const FIT = {
  'yun-rider-1': {
    neck: [250, 177], scale: 1.24,
    offsets: [[0,0],[0,0],[0,0],[0,0],[0,1],[0,0],[0,0],[9,-6],[0,1],[5,-2],[7,-8],[0,1],[6,-7],[0,0]],
    restingArms: [[226,179],[270,179],[276,203],[279,225],[295,233],[299,244],[293,251],[276,253],[227,253],[222,243]],
    stowedBow: [[176,118],[188,119],[204,156],[205,173],[190,146],[190,184],[181,186]],
  },
  'yun-rider-2': {
    neck: [249, 160], scale: 1.04,
    offsets: [[0,0],[0,0],[0,0],[0,0],[0,-1],[-5,1],[0,-1],[0,0],[0,-1],[0,0],[0,0],[0,0],[0,0],[0,0]],
    restingArms: [[232,161],[264,161],[270,183],[278,191],[290,198],[294,208],[289,216],[276,213],[268,220],[238,226],[229,212]],
    stowedBow: [[174,115],[187,114],[207,128],[219,146],[224,165],[219,176],[207,155],[192,137],[177,130]],
  },
};

// Keep the approved shooting arms, bow, string and belt. The cut across the
// collar follows the fingers as they draw back across the escort's own cheek.
const HAND_EDGE = [
  [[40,134],[73,133]], [[40,134],[73,133]], [[40,134],[73,133]],
  [[40,134],[73,133]], [[50,134],[73,133]], [[46,130],[71,129]],
  [[45,127],[52,123],[63,121],[71,125]],
  [[27,129],[42,124],[50,121],[54,126],[54,131]],
  [[26,131],[39,125],[49,122],[54,127],[54,132]],
  [[29,132],[44,127],[52,126],[57,131]],
];
const DRAW_FRAMES = [0, 1, 2, 3, 4, 5, 6];
const RECOVERY_MS = 340;
const TIP = [186, 135]; // tip of the fully drawn arrow, in the 224 × 216 pose
const NOCK = [[111,182],[129,157],[105,157],[73,145],[68,138],[64,134],[63,134]];
const UPPER_TIP = [[126,115],[126,92],[107,103],[121,72],[115,73],[117,76],[121,73]];
const uniformSheets = new WeakMap();

// The archery sheet supplies matching painted sleeves and hands. Match the
// narrow green piping on its breastplate to the escorts' blue-grey trim.
function escortUniform(source) {
  if (uniformSheets.has(source)) return uniformSheets.get(source);
  const sheet = document.createElement('canvas');
  sheet.width = source.width;
  sheet.height = source.height;
  const ctx = sheet.getContext('2d');
  ctx.drawImage(source, 0, 0);
  for (let frame = 0; frame < 10; frame++) {
    const left = (frame % 4) * 224 + 38;
    const top = Math.floor(frame / 4) * 216 + 131;
    const trim = ctx.getImageData(left, top, 54, 49);
    const data = trim.data;
    for (let i = 0; i < data.length; i += 4) {
      const g = data[i + 1];
      if (g > data[i] * 1.13 && g > data[i + 2] * 1.11) {
        data[i] = g * 0.83;
        data[i + 1] = g;
        data[i + 2] = g * 1.03;
      }
    }
    ctx.putImageData(trim, left, top);
  }
  uniformSheets.set(source, sheet);
  return sheet;
}

function polygon(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
}

export function createYunMountedBow(scene, rider) {
  const fit = FIT[rider.texture.key];
  const key = rider.texture.key + '-shooting';
  const texture = scene.textures.createCanvas(key, 512, 512);
  const ink = texture.getContext();
  const layer = scene.add.image(rider.x, rider.y, key).setOrigin(rider.originX, rider.originY)
    .setName(key).setScale(rider.scaleX, rider.scaleY).setDepth(rider.depth).setVisible(false);
  let pose = -1;
  let angle = 0;
  let recovery = null;
  let previousGait, previousPose, previousAngle;

  function registration() {
    const [dx, dy] = fit.offsets[Number(rider.frame.name)];
    return { x: fit.neck[0] + dx, y: fit.neck[1] + dy };
  }

  function sync() {
    if (pose < 0) return;
    layer.setPosition(rider.x, rider.y).setDepth(rider.depth).setAlpha(rider.alpha);
    const base = rider.frame;
    if (previousGait === base && previousPose === pose && previousAngle === angle) return;
    previousGait = base;
    previousPose = pose;
    previousAngle = angle;
    const [dx, dy] = fit.offsets[Number(base.name)];
    const neck = registration();
    ink.clearRect(0, 0, 512, 512);
    ink.drawImage(base.source.image, base.cutX, base.cutY, 512, 512, 0, 0, 512, 512);
    ink.save();
    ink.translate(dx, dy);
    ink.globalCompositeOperation = 'destination-out';
    for (const shape of [fit.restingArms, fit.stowedBow]) {
      polygon(ink, shape);
      ink.fill();
    }
    // Under the old rein hand, continue the adjacent surfaces from this gait:
    // quiver on the left, horse's neck on the right, saddle below.
    ink.globalCompositeOperation = 'source-over';
    polygon(ink, fit.restingArms);
    ink.clip();
    const seatY = fit.neck[1] + Math.round(60 * fit.scale);
    const left = fit.neck[0] - 32;
    const split = fit.neck[0] + 3;
    const top = fit.neck[1];
    ink.drawImage(base.source.image, base.cutX + left + dx - 13, base.cutY + top + dy,
      split - left, seatY - top, left, top, split - left, seatY - top);
    ink.drawImage(base.source.image, base.cutX + split + dx + 20, base.cutY + top + dy,
      54, seatY - top, split, top, 54, seatY - top);
    ink.drawImage(base.source.image, base.cutX + left + dx, base.cutY + seatY + dy + 1,
      85, 7, left, seatY - 14, 85, 20);
    ink.restore();

    const arms = scene.textures.getFrame('lee-counter-bow-poses', pose);
    ink.save();
    ink.translate(neck.x, neck.y);
    ink.scale(fit.scale, fit.scale);
    ink.rotate(angle);
    ink.translate(-60, -131);
    polygon(ink, [[0,132], ...HAND_EDGE[pose], [75,131],[83,125],[100,123],[100,0],
      [224,0],[224,216],[0,216]]);
    ink.save();
    ink.clip();
    ink.drawImage(escortUniform(arms.source.image), arms.cutX, arms.cutY, 224, 216, 0, 0, 224, 216);
    ink.restore();
    // Continue only the clipped portion of the taut string across the cheek.
    if (pose >= 3 && pose <= 6) {
      const [nx, ny] = NOCK[pose], [tx, ty] = UPPER_TIP[pose];
      ink.beginPath();
      ink.moveTo(nx, ny - 2);
      ink.lineTo(100, ty + (ny - ty) * (tx - 100) / (tx - nx));
      ink.strokeStyle = '#625344';
      ink.lineWidth = 0.9;
      ink.stroke();
    }
    ink.restore();
    texture.refresh();
  }

  function draw(progress, angleRadians = 0) {
    if (pose < 0) {
      rider.setVisible(false);
      layer.setVisible(true);
    }
    recovery = null;
    pose = DRAW_FRAMES[Math.min(6, Math.max(0, Math.floor(progress * 7)))];
    angle = angleRadians;
    sync();
  }

  function muzzle() {
    const neck = registration();
    const x = (TIP[0] - 60) * fit.scale, y = (TIP[1] - 131) * fit.scale;
    return {
      x: rider.x + (neck.x + x * Math.cos(angle) - y * Math.sin(angle) - rider.displayOriginX) * rider.scaleX,
      y: rider.y + (neck.y + x * Math.sin(angle) + y * Math.cos(angle) - rider.displayOriginY) * rider.scaleY,
    };
  }

  function release() {
    if (pose < 0) return;
    recovery = 0;
    pose = 7;
    sync();
  }

  function stow() {
    if (pose < 0) return;
    pose = -1;
    recovery = null;
    rider.setVisible(true);
    layer.setVisible(false);
  }

  function update(ms) {
    if (recovery === null) return;
    recovery += ms;
    if (recovery >= RECOVERY_MS) return stow();
    pose = recovery < 60 ? 7 : recovery < 135 ? 8 : recovery < 230 ? 9 : 0;
    sync();
  }

  function destroy() {
    scene.events.off('postupdate', sync);
    stow();
    layer.destroy();
    scene.textures.remove(key);
  }

  scene.events.on('postupdate', sync);
  return { draw, muzzle, release, update, stow, destroy };
}
