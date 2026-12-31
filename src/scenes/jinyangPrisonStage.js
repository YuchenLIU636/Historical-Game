import Phaser from 'phaser';
import { createCivilianWalk, preloadCivilianWalk } from '../characters/civilianWalk.js';

const ENTRY = 'jinyang-prison-1';
const CELL = 'jinyang-prison-2';
const LEE = 'prison-lee-right';
const LIU = 'prison-liu-seated-left';
const PORTRAIT_LEE = 'jinyang-lee-2';
const PORTRAIT_LIU = 'prison-liu-seated-front';
const ENTRANCE_LEE_HEIGHT = 320;
const ARRIVAL_LEE_HEIGHT = 280;

export function preloadPrisonStage(scene, closeup = false) {
  const background = closeup
    ? [CELL, new URL('../../assets/2/Prison2-clean.webp', import.meta.url).href]
    : [ENTRY, new URL('../../assets/2/Prison1-clean.webp', import.meta.url).href];
  const images = [
    background,
    [LEE, new URL('../../assets/2/Lee2/Lee2Right-cutout.png', import.meta.url).href],
    [LIU, new URL('../../assets/2/LiuWenJing/LWJPrisonLeft-cutout.png', import.meta.url).href],
  ];
  if (closeup) {
    images.push(
      [PORTRAIT_LEE, new URL('../../assets/2/Lee2/Lee2.png', import.meta.url).href],
      [PORTRAIT_LIU, new URL('../../assets/2/LiuWenJing/LWJPrisonSeat-cutout.png', import.meta.url).href],
    );
  } else {
    preloadCivilianWalk(scene, 'lee');
  }
  for (const [key, url] of images) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

function figure(scene, key, name, x, y, height, frame) {
  const image = scene.add.image(x, y, key, frame).setOrigin(0.5, 1).setName(name).setDepth(2);
  return image.setScale(height / image.height);
}

export function createPrisonPortrait(scene, speaker) {
  const { height } = scene.scale;
  if (speaker === 'liu') {
    // Leave a little reading space between the crossed knee and long lines of text.
    return figure(scene, PORTRAIT_LIU, 'prison-liu-portrait', 249, height, height * 0.60)
      .setOrigin(0.55, 1);
  }
  // Use the same tight alpha bounds as Lee2's portrait in the residence.
  const texture = scene.textures.get(PORTRAIT_LEE);
  if (!texture.has('figure')) texture.add('figure', 0, 777, 274, 609, 1552);
  return figure(scene, PORTRAIT_LEE, 'prison-lee-portrait', 249, height, height * 0.65, 'figure');
}

export function createPrisonStage(scene, closeup = false) {
  const { width, height } = scene.scale;
  const background = scene.add.image(width / 2, height / 2, closeup ? CELL : ENTRY).setName('jinyang-prison');
  background.setScale(Math.min(width / background.width, height / background.height));

  // The straw pallet lies to the right of the bundled hay in both illustrations.
  const liu = figure(scene, LIU, 'prison-liu', closeup ? 960 : 1095, closeup ? 583 : 578,
    closeup ? 265 : 220);
  const liuShadow = scene.add.ellipse(liu.x + 4, liu.y - 2, liu.displayWidth * 0.9, 10, 0x241d16, 0.26).setDepth(1);
  const lee = closeup ? figure(scene, LEE, 'prison-lee', 642, 607, 350)
    : scene.add.sprite(450, 648, LEE).setName('prison-lee').setDepth(2).setOrigin(0.5, 1);
  if (!closeup) lee.setScale(ENTRANCE_LEE_HEIGHT / lee.height);
  const shadow = scene.add.ellipse(lee.x, lee.y - 2, lee.displayHeight * 0.21, 9, 0x221c17, 0.27).setDepth(1);

  if (closeup) {
    const stage = scene.add.container(0, 0, [background, liuShadow, shadow, liu, lee])
      .setName('prison-talk-stage');
    return { stage, lee, liu };
  }

  // Follow the existing path around the gate and across the sill.
  const route = p => ({
    x: Phaser.Math.Interpolation.CubicBezier(p, 450, 645, 813, 980),
    y: Phaser.Math.Interpolation.CubicBezier(p, 648, 663, 598, 580),
    height: Phaser.Math.Linear(ENTRANCE_LEE_HEIGHT, ARRIVAL_LEE_HEIGHT, p),
  });
  const walk = createCivilianWalk(scene, lee, 'lee', route);
  function approach(progress) {
    walk(progress, progress > 0 && progress < 1 ? 1 : 0);
    shadow.setPosition(lee.x, lee.y - 2).setDisplaySize(route(progress).height * 0.21, 9);
  }

  return { lee, liu, approach };
}
