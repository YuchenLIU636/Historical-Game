import Phaser from 'phaser';
import { resumePoint } from '../progress.js';

export const LEE_ROOM = {
  key: 'jinyang-lee-room',
  url: new URL('../../assets/2/LeeRoom-clean.webp', import.meta.url).href,
};
const LEE = 'jinyang-lee-2';
const ESCORT_STAND = 'jinyang-soldier-stand';
export const ESCORT_WALK = 'jinyang-soldier-walk';
export const WALK_FRAMES = 14;
const ROOM_ZOOM = 1.21;
const ACTOR_ZOOM = 1.10;
const FIGURE_SCALE = 0.5 * ACTOR_ZOOM; // Figures are prepared at twice their game size.

export function preloadJinyangRoom(scene) {
  const images = [
    [LEE_ROOM.key, LEE_ROOM.url],
    [LEE, new URL('../../assets/2/Lee2/Lee2.png', import.meta.url).href],
    [ESCORT_STAND, new URL('../../assets/2/Soldier-stand.png', import.meta.url).href],
  ];
  for (const [key, url] of images) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
  preloadEscortWalk(scene);
}

export function preloadEscortWalk(scene) {
  if (!scene.textures.exists(ESCORT_WALK)) {
    scene.load.spritesheet(ESCORT_WALK, new URL('../../assets/2/Soldier-walk.png', import.meta.url).href,
      { frameWidth: 256, frameHeight: 400 });
  }
}

// The supplied Lee illustration has large transparent margins.
function addFigure(scene, sourceKey, crop, height, x, y, name) {
  const key = name + '-figure';
  if (!scene.textures.exists(key)) {
    const [left, top, w, h] = crop;
    const texture = scene.textures.createCanvas(key, Math.round(w / h * height * 2), height * 2);
    const ctx = texture.getContext();
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(scene.textures.get(sourceKey).getSourceImage(), left, top, w, h,
      0, 0, texture.width, texture.height);
    texture.refresh();
  }
  return scene.add.image(x, y, key).setName(name).setOrigin(0.5, 1).setScale(FIGURE_SCALE).setDepth(2);
}

// Short acceleration and braking ramps, with an even walking pace between them.
export function escortWalkProgress(t) {
  const ramp = 0.12;
  if (t < ramp) return t * t / (2 * ramp * (1 - ramp));
  if (t > 1 - ramp) return 1 - (1 - t) ** 2 / (2 * ramp * (1 - ramp));
  return (t - ramp / 2) / (1 - ramp);
}

export function createJinyangRoom(scene) {
  const { width, height } = scene.scale;
  const room = scene.add.image(width / 2, height / 2, LEE_ROOM.key).setName('jinyang-room');
  room.setScale(Math.max(width / room.width, height / room.height));

  // The right brazier stands at (930, 565). Leave its flame visible over Lee's shoulder.
  const leeShadow = scene.add.ellipse(858, 649, 65, 12, 0x241b19, 0.28).setScale(ACTOR_ZOOM).setDepth(1);
  const lee = addFigure(scene, LEE, [777, 274, 609, 1552], 216, 862, 650, 'jinyang-lee');
  const start = { x: -52, y: 674 };
  const stop = { x: 524, y: 629 };
  const shadow = scene.add.ellipse(start.x, start.y - 1, 61, 11, 0x241b19, 0.27).setDepth(1);
  // Begin and end with the boots close to each other, ready to stand and report.
  const passingFrame = 10;
  const escort = scene.add.image(start.x, start.y, ESCORT_WALK, passingFrame)
    .setName('jinyang-escort').setOrigin(0.5, 1).setScale(FIGURE_SCALE * 1.07).setDepth(2);
  // Frame slightly below centre to leave floor beneath the larger figures.
  // Speech follows world bounds while lettering and the arrow stay at screen scale.
  scene.add.container(width / 2 * (1 - ROOM_ZOOM), height * 0.65 * (1 - ROOM_ZOOM),
    [room, leeShadow, shadow, lee, escort]).setName('jinyang-room-stage').setScale(ROOM_ZOOM);

  function enter(onArrived) {
    if (Number.isInteger(resumePoint(scene).dialogue)) {
      escort.setTexture(ESCORT_STAND).setPosition(stop.x, stop.y).setScale(FIGURE_SCALE);
      shadow.setPosition(stop.x, stop.y - 1).setScale(ACTOR_ZOOM);
      onArrived();
      return;
    }
    scene.tweens.addCounter({
      from: 0, to: 1, duration: 4050, ease: 'Linear',
      onUpdate: tween => {
        const p = escortWalkProgress(tween.getValue());
        const x = Phaser.Math.Linear(start.x, stop.x, p);
        const floor = Phaser.Math.Linear(start.y, stop.y, p);
        const size = Phaser.Math.Linear(1.07, 1, p);
        // Four full strides cover the approach. Driving the pose by distance
        // makes the steps slow with the character as he comes to a halt.
        const frame = (passingFrame + Math.round(p * 4 * WALK_FRAMES)) % WALK_FRAMES;
        escort.setFrame(frame).setPosition(x, floor).setScale(FIGURE_SCALE * size);
        shadow.setPosition(x, floor - 1).setScale(ACTOR_ZOOM * size);
      },
      onComplete: () => {
        escort.setTexture(ESCORT_STAND).setPosition(stop.x, stop.y).setScale(FIGURE_SCALE);
        onArrived();
      },
    });
  }

  return { lee, escort, enter };
}
