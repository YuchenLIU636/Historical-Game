import slash from '../../prototype-previews/lee-mounted-right/sword-actions/slash/manifest.json';
import thrust from '../../prototype-previews/lee-mounted-right/sword-actions/thrust/manifest.json';
import guard from '../../prototype-previews/lee-mounted-right/sword-actions/guard/manifest.json';

// Blade endpoints are measured in the original 640px cells, from guard to tip.
const ACTIONS = {
  slash: {
    art: slash,
    url: new URL('../../prototype-previews/lee-mounted-right/sword-actions/slash/spritesheet.png', import.meta.url).href,
    activeFrom: 6, activeTo: 9,
    blades: [[342, 215, 392, 138], [369, 261, 480, 248],
      [385, 325, 461, 341], [382, 340, 472, 399]],
  },
  thrust: {
    art: thrust,
    url: new URL('../../prototype-previews/lee-mounted-right/sword-actions/thrust/spritesheet.png', import.meta.url).href,
    activeFrom: 6, activeTo: 8,
    blades: [[400, 292, 510, 285], [406, 292, 530, 289], [425, 285, 545, 285]],
  },
  guard: {
    art: guard,
    url: new URL('../../prototype-previews/lee-mounted-right/sword-actions/guard/spritesheet.png', import.meta.url).href,
    activeFrom: 5, activeTo: 9,
  },
};

export function preloadLeeMountedSword(scene) {
  for (const { art, url } of Object.values(ACTIONS)) {
    const texture = `lee-mounted-${art.action}`;
    if (!scene.textures.exists(texture)) {
      scene.load.spritesheet(texture, url, {
        frameWidth: art.frameWidth, frameHeight: art.frameHeight, endFrame: art.frameCount - 1,
      });
    }
  }
}

export function createLeeMountedSword(scene, rider) {
  const rideKey = rider.anims.currentAnim.key;
  const equipment = [rider.waistDao, rider.backBow];
  let current = null;
  let frame = 0;
  let frameElapsed = 0;
  let blade = null;
  let sustainedGuard = false;

  function start(name) {
    if (current || !Object.hasOwn(ACTIONS, name)) return false;
    current = ACTIONS[name];
    frame = 0;
    frameElapsed = 0;
    blade = null;
    sustainedGuard = false;
    // These reviewed poses already include the horse, scabbard and carried bow.
    for (const item of equipment) item.removeFromDisplayList();
    rider.anims.stop();
    rider.setTexture(`lee-mounted-${name}`, 0);
    return true;
  }

  function stow() {
    if (!current) return;
    current = null;
    if (rider.scene && rider.anims) rider.play(rideKey);
    for (const item of equipment) {
      if (item.scene) item.addToDisplayList();
    }
  }

  function update(delta, guardHeld = false) {
    blade = null;
    if (!current && guardHeld) start('guard');
    if (!current) return null;
    const { art, activeFrom, activeTo, blades } = current;
    const firstFrame = frame;
    const holding = guardHeld && art.action === 'guard';
    if (holding && frame > activeTo) {
      // Raising the guard again during recovery takes effect on this combat step.
      frame = activeFrom;
      frameElapsed = 0;
    } else if (!holding && sustainedGuard) {
      frame = activeTo + 1;
      frameElapsed = 0;
      sustainedGuard = false;
    }
    frameElapsed += delta;
    while (frame < art.frameCount && frameElapsed >= art.frameDurationsMs[frame]) {
      frameElapsed -= art.frameDurationsMs[frame];
      frame++;
      // These frames keep the sword raised while the horse continues its stride.
      if (holding && frame > activeTo) frame = activeFrom;
    }
    const effective = frame >= activeFrom && frame <= activeTo;
    if (holding && effective) sustainedGuard = true;
    if (effective && blades) blade = blades[frame - activeFrom];
    if (frame === art.frameCount) stow();
    else if (frame !== firstFrame) rider.setFrame(frame);
    return holding || effective ? art.action : null;
  }

  function getBladeLine(out) {
    if (!blade) return null;
    const [x1, y1, x2, y2] = blade;
    const left = rider.x - rider.displayOriginX * rider.scaleX;
    const top = rider.y - rider.displayOriginY * rider.scaleY;
    return out.setTo(left + x1 * rider.scaleX, top + y1 * rider.scaleY,
      left + x2 * rider.scaleX, top + y2 * rider.scaleY);
  }

  function destroy() {
    blade = null;
    stow();
    scene.events.off('shutdown', destroy);
  }

  scene.events.once('shutdown', destroy);
  return {
    start, update, getBladeLine, destroy,
    get action() { return current?.art.action ?? null; },
  };
}
