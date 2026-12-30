import { WALK_FRAME_COUNT, WALK_FRAME_DURATION } from './CampLee.js';

// Both sheets are painted in the chapter-two costume and registered at the soles.
const FRAME_HEIGHT = 400;
const VISIBLE_HEIGHT = 384;
const FOOT_BASELINE = 392;
const sheets = {
  lee: { key: 'jinyang-lee-stroll', url: new URL('../../assets/2/Lee2/Lee2Right-stroll.png', import.meta.url).href },
  liuFront: { key: 'jinyang-liu-front-walk', url: new URL('../../assets/2/LiuWenJing/JingFront-walk.png', import.meta.url).href },
};

export function preloadCivilianWalk(scene, character) {
  const { key, url } = sheets[character];
  if (!scene.textures.exists(key)) {
    scene.load.spritesheet(key, url, { frameWidth: 256, frameHeight: FRAME_HEIGHT });
  }
}

export function createCivilianWalk(scene, actor, character, route = point => point) {
  const { key } = sheets[character];
  const standing = actor.texture.key;
  const standingFrame = actor.frame.name;
  const standingHeight = actor.height;
  actor.anims.create({
    key,
    frames: scene.anims.generateFrameNumbers(key, { start: 0, end: WALK_FRAME_COUNT - 1 }),
    frameRate: 1000 / WALK_FRAME_DURATION,
    repeat: -1,
  });

  let lastDirection = 0;
  return function placeActor(progress, direction) {
    if (direction !== lastDirection) {
      if (direction === 0) {
        actor.anims.stop();
        actor.setTexture(standing, standingFrame).setOrigin(0.5, 1);
      } else {
        // A passing pose makes the first step out of standing small.
        // Reversing the cycle lets Liu step back while still facing Li Yuan.
        if (direction < 0) actor.anims.playReverse(key);
        else actor.anims.play({ key, startFrame: 2 });
        actor.setOrigin(0.5, FOOT_BASELINE / FRAME_HEIGHT);
      }
      lastDirection = direction;
    }
    const { x, y, height } = route(progress);
    actor.setPosition(x, y).setScale(height / (direction === 0 ? standingHeight : VISIBLE_HEIGHT));
  };
}
