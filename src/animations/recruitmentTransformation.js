import Phaser from 'phaser';

const SPARK_TEXTURE = 'recruitment-gold-spark';

function ensureSparkTexture(scene) {
  if (scene.textures.exists(SPARK_TEXTURE)) return;

  const graphics = scene.make.graphics({ x: 0, y: 0, add: false });
  graphics.fillStyle(0xffd77e, 1);
  graphics.fillCircle(7, 7, 7);
  graphics.fillStyle(0xfff5d5, 0.95);
  graphics.fillCircle(7, 7, 2.4);
  graphics.generateTexture(SPARK_TEXTURE, 14, 14);
  graphics.destroy();
}

function addFallingRibbon(scene, character, {
  startOffsetX,
  targetOffsetX,
  startY,
  targetY,
  color,
  delay,
  rotation,
}) {
  const ribbon = scene.add.graphics()
    .setPosition(character.x + startOffsetX, startY)
    .setDepth(4)
    .setAlpha(0);
  const path = [
    [-12, -66], [3, -46], [-8, -24], [12, -2], [-6, 20], [11, 43], [-2, 66],
  ];

  ribbon.lineStyle(9, color, 0.64);
  ribbon.beginPath();
  ribbon.moveTo(path[0][0], path[0][1]);
  path.slice(1).forEach(([x, y]) => ribbon.lineTo(x, y));
  ribbon.strokePath();

  ribbon.lineStyle(1.8, 0xffedbd, 0.68);
  ribbon.beginPath();
  ribbon.moveTo(path[0][0], path[0][1]);
  path.slice(1).forEach(([x, y]) => ribbon.lineTo(x, y));
  ribbon.strokePath();

  scene.tweens.add({
    targets: ribbon,
    x: character.x + targetOffsetX,
    y: targetY,
    rotation,
    alpha: 0.92,
    duration: 1780,
    delay,
    ease: 'Sine.easeInOut',
    onComplete: () => scene.tweens.add({
      targets: ribbon,
      alpha: 0,
      duration: 280,
      onComplete: () => ribbon.destroy(),
    }),
  });
}

function addTransformationFlash(scene, character) {
  const x = character.x;
  const y = character.y - 20;
  const flash = scene.add.circle(x, y, 36, 0xfff2c4, 0.72)
    .setDepth(6)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setScale(0.18);
  const ring = scene.add.circle(x, y, 74, 0xffffff, 0)
    .setDepth(6)
    .setStrokeStyle(3, 0xe9c16e, 0.8)
    .setScale(0.22)
    .setAlpha(0.9);

  scene.tweens.add({
    targets: flash,
    scale: 2.4,
    alpha: 0,
    duration: 580,
    ease: 'Sine.easeOut',
    onComplete: () => flash.destroy(),
  });
  scene.tweens.add({
    targets: ring,
    scale: 2.4,
    alpha: 0,
    duration: 660,
    ease: 'Sine.easeOut',
    onComplete: () => ring.destroy(),
  });
}

export function playRecruitmentTransformation(scene, character) {
  character.prepareForRecruitment();
  return playCostumeTransformation(scene, character, duration => character.changeToSoldier(duration));
}

export function playCostumeTransformation(scene, character, changeOutfit, ribbons = [0xb99150, 0x5c9a7c]) {
  ensureSparkTexture(scene);
  const headTop = character.y - character.displaySize * 0.415;

  const lightBeam = scene.add.graphics().setDepth(-1).setAlpha(0);
  lightBeam.fillStyle(0xffe7b0, 0.12);
  lightBeam.fillPoints([
    { x: character.x - 82, y: headTop - 92 },
    { x: character.x + 82, y: headTop - 92 },
    { x: character.x + 46, y: headTop + 18 },
    { x: character.x - 48, y: headTop + 18 },
  ], true);

  const halo = scene.add.ellipse(character.x, headTop - 6, 190, 250, 0xffd779, 0.12)
    .setDepth(-0.5)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setAlpha(0.02)
    .setScale(0.72);

  scene.tweens.add({
    targets: lightBeam,
    alpha: 1,
    duration: 650,
    ease: 'Sine.easeOut',
  });
  scene.tweens.add({
    targets: halo,
    alpha: 0.32,
    scaleX: 1.15,
    scaleY: 1.12,
    duration: 800,
    ease: 'Sine.easeOut',
  });

  const emitter = scene.add.particles(0, 0, SPARK_TEXTURE, {
    emitting: false,
    maxParticles: 38,
    lifespan: { min: 850, max: 1450 },
    speedX: { min: -38, max: 38 },
    speedY: { min: 80, max: 185 },
    gravityY: 24,
    scale: { start: 0.9, end: 0 },
    alpha: { start: 0.92, end: 0 },
    rotate: { min: -90, max: 90 },
    tint: [0xf0c56b, 0xffe6a5],
    blendMode: Phaser.BlendModes.ADD,
  }).setDepth(5);

  for (let index = 0; index < 24; index += 1) {
    scene.time.delayedCall(index * 45, () => {
      emitter.emitParticleAt(
        character.x + Phaser.Math.Between(-52, 52),
        Phaser.Math.Between(headTop - 66, headTop - 22),
      );
    });
  }

  addFallingRibbon(scene, character, {
    startOffsetX: -72,
    targetOffsetX: -58,
    startY: headTop - 56,
    targetY: character.y - 76,
    color: ribbons[0],
    delay: 0,
    rotation: -0.62,
  });
  addFallingRibbon(scene, character, {
    startOffsetX: 72,
    targetOffsetX: 56,
    startY: headTop - 116,
    targetY: character.y - 52,
    color: ribbons[1],
    delay: 160,
    rotation: 0.58,
  });

  return new Promise((resolve) => {
    scene.time.delayedCall(1700, () => {
      addTransformationFlash(scene, character);
      changeOutfit(620);
    });

    scene.time.delayedCall(2320, () => {
      emitter.stop();
      scene.tweens.add({
        targets: [lightBeam, halo],
        alpha: 0,
        duration: 520,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          emitter.destroy();
          lightBeam.destroy();
          halo.destroy();
          resolve();
        },
      });
    });
  });
}
