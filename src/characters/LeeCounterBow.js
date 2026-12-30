const MOUNT_TOP = 'lee-counter-mount-top';
const BOW_POSES = 'lee-counter-bow-poses';
const LEE_COUNTER_ARROW = 'lee-counter-arrow';

// Registered in the unscaled 640px riding frame. Each pose already contains
// the held arrow behind the fingers. These are its visible tip and shaft angle.
const DRAW_POSES = [
  { charge: 0, frame: 2, tipX: 472.6, tipY: 279.2, degrees: -7.5 },
  { charge: 0.25, frame: 3, tipX: 452.2, tipY: 279.5, degrees: -2.28 },
  { charge: 0.55, frame: 4, tipX: 445.9, tipY: 268.4, degrees: -5.01 },
  { charge: 0.75, frame: 5, tipX: 445.3, tipY: 270.4, degrees: -0.5 },
  { charge: 0.94, frame: 6, tipX: 442, tipY: 271.1, degrees: 1.1 },
];
const SEAT_Y = [0, 0, 1, 0, 0, 1, 1, -1, 1, 0, -1, 1, -1, 0];
// Timings from the approved release, follow-through, and lowered-bow poses.
const RECOVERY = [
  { until: 40, frame: 7 }, { until: 100, frame: 8 },
  { until: 180, frame: 9 }, { until: 280, frame: 1 }, { until: 420, frame: 0 },
];
const SPLIT_Y = 344;

export function preloadLeeCounterBow(scene) {
  if (!scene.textures.exists(MOUNT_TOP)) {
    scene.load.spritesheet(MOUNT_TOP,
      new URL('../../assets/war/animations/lee-counter-mount-top.png', import.meta.url).href,
      { frameWidth: 272, frameHeight: 106, endFrame: 13 });
  }
  if (!scene.textures.exists(BOW_POSES)) {
    scene.load.spritesheet(BOW_POSES,
      new URL('../../assets/war/animations/lee-counter-bow-poses.png', import.meta.url).href,
      { frameWidth: 224, frameHeight: 216, endFrame: 9 });
  }
  if (!scene.textures.exists(LEE_COUNTER_ARROW)) {
    scene.load.image(LEE_COUNTER_ARROW,
      new URL('../../assets/war/animations/lee-counter-arrow.png', import.meta.url).href);
  }
}

export function leeArrowFlightTexture(scene) {
  const key = 'lee-counter-arrow-in-flight';
  if (scene.textures.exists(key)) return key;

  const source = scene.textures.get(LEE_COUNTER_ARROW).getSourceImage();
  const height = source.height * 2.5;
  const texture = scene.textures.createCanvas(key, source.width, height + 8);
  const ink = texture.getContext();
  // Add ink above and below the silhouette only. Its length and right-hand tip stay registered.
  for (const offset of [-3, 0, 3]) {
    ink.drawImage(source, 0, 5 + offset, source.width, height);
  }
  ink.globalCompositeOperation = 'source-in';
  ink.fillStyle = '#292a28';
  ink.fillRect(0, 0, source.width, texture.height);
  ink.globalCompositeOperation = 'source-over';
  ink.drawImage(source, 0, 5, source.width, height);
  ink.globalCompositeOperation = 'source-atop';
  // Preserve the pale fletching at the left and tint the shaft and head separately.
  const shaftStart = Math.round(source.width * 0.23);
  const headStart = Math.round(source.width * 0.82);
  ink.fillStyle = 'rgba(146, 128, 80, 0.68)';
  ink.fillRect(shaftStart, 0, headStart - shaftStart, texture.height);
  ink.fillStyle = 'rgba(64, 78, 85, 0.82)';
  ink.fillRect(headStart, 0, source.width - headStart, texture.height);
  ink.globalCompositeOperation = 'source-over';
  texture.refresh();
  return key;
}

export function createLeeCounterBow(scene, rider) {
  const mount = scene.add.image(0, 0, MOUNT_TOP).setName('lee-counter-mount-top').setOrigin(0).setVisible(false);
  const torso = scene.add.image(0, 0, BOW_POSES).setName('lee-counter-bow').setOrigin(0).setVisible(false);
  let active = false;
  let disposed = false;
  let carriedBowList;
  let drawn = DRAW_POSES[0];
  let pose = drawn.frame;
  let recoveryMs = null;
  let firedFrom = null;

  function gait() {
    return Number(rider.frame.name);
  }

  function position(layer, x, y, depth) {
    layer.setPosition(rider.x + (x - rider.displayOriginX) * rider.scaleX,
      rider.y + (y - rider.displayOriginY) * rider.scaleY)
      .setScale(rider.scaleX, rider.scaleY).setDepth(rider.depth + depth)
      .setAlpha(rider.alpha).setVisible(rider.visible);
  }

  function sync() {
    if (!active || !rider.scene) return;
    const step = gait();
    if (mount.frame.name !== step) mount.setFrame(step);
    if (torso.frame.name !== pose) torso.setFrame(pose);
    position(mount, 232, 238, 0.01);
    position(torso, 256, 136 + SEAT_Y[step], 0.02);
  }

  function begin() {
    if (active) return;
    active = true;
    // The lower horse and hooves keep the rider's real animation clock.
    rider.setCrop(0, SPLIT_Y, 640, 640 - SPLIT_Y);
    carriedBowList = rider.backBow?.displayList;
    if (carriedBowList) rider.backBow.removeFromDisplayList();
  }

  function stow() {
    if (!active) return;
    active = false;
    recoveryMs = null;
    if (rider.scene) rider.setCrop();
    if (carriedBowList && rider.backBow?.scene) rider.backBow.addToDisplayList(carriedBowList);
    carriedBowList = null;
    if (mount.scene) mount.setVisible(false);
    if (torso.scene) torso.setVisible(false);
  }

  function draw(charge) {
    if (disposed) return;
    begin();
    recoveryMs = null;
    firedFrom = null;
    drawn = DRAW_POSES[0];
    for (const state of DRAW_POSES) {
      if (charge < state.charge) break;
      drawn = state;
    }
    pose = drawn.frame;
    sync();
  }

  function release() {
    if (!active || recoveryMs !== null) return;
    firedFrom = muzzle();
    recoveryMs = 0;
    pose = RECOVERY[0].frame;
    sync();
  }

  function update(delta) {
    if (recoveryMs === null) return;
    recoveryMs += delta;
    const next = RECOVERY.find(state => recoveryMs < state.until);
    if (!next) {
      stow();
      return;
    }
    pose = next.frame;
    sync();
  }

  function muzzle() {
    if (firedFrom) return { ...firedFrom };
    return {
      x: rider.x + (drawn.tipX - rider.displayOriginX) * rider.scaleX,
      y: rider.y + (drawn.tipY + SEAT_Y[gait()] - rider.displayOriginY) * rider.scaleY,
      heldAngle: drawn.degrees * Math.PI / 180,
    };
  }

  function destroy() {
    if (disposed) return;
    disposed = true;
    stow();
    scene.events.off('postupdate', sync);
    rider.off('destroy', destroy);
    mount.destroy();
    torso.destroy();
  }

  scene.events.on('postupdate', sync);
  rider.once('destroy', destroy);
  return { aim: () => draw(0), draw, release, stow, update, muzzle, destroy };
}
