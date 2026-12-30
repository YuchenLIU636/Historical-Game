import rideData from '../../assets/war/animations/lee-mounted-ride.json';
import { preloadMountedDao, attachMountedDao } from './MountedDao.js';
import { preloadMountedBow, attachMountedBow } from './MountedBow.js';

const TEXTURE_KEY = 'lee-mounted-ride';
const ANIMATION_KEY = 'lee-mounted-ride-gallop';

export function preloadLeeMounted(scene) {
  preloadMountedDao(scene);
  preloadMountedBow(scene);
  if (!scene.textures.exists(TEXTURE_KEY)) {
    scene.load.spritesheet(
      TEXTURE_KEY,
      new URL('../../assets/war/animations/lee-mounted-ride-v5-horseright.png', import.meta.url).href,
      {
        frameWidth: rideData.frameWidth,
        frameHeight: rideData.frameHeight,
        endFrame: rideData.frameCount - 1,
      },
    );
  }
}

export function createLeeMounted(scene, { x, y, height }) {
  if (!scene.anims.exists(ANIMATION_KEY)) {
    scene.anims.create({
      key: ANIMATION_KEY,
      frames: rideData.frameDurationsMs.map((duration, frame) => ({
        key: TEXTURE_KEY,
        frame,
        duration,
      })),
      duration: rideData.frameDurationsMs.reduce((total, duration) => total + duration, 0),
      repeat: -1,
    });
  }

  // Preserve the approved animation's proportions and common foot origin.
  const rider = scene.add.sprite(x, y, TEXTURE_KEY)
    .setName('lee-mounted')
    .setOrigin(...rideData.origin)
    .setScale(height / (rideData.groundBaseline - rideData.headTop))
    .setDepth(y)
    .play(ANIMATION_KEY);

  rider.waistDao = attachMountedDao(scene, rider, rideData.waistAnchor);
  rider.backBow = attachMountedBow(scene, rider, rideData.backAnchor);
  return rider;
}
