import Phaser from 'phaser';
import { createDialogueLetter, DIALOGUE_INK } from '../ui/dialogueLetter.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { preloadParchment } from '../ui/parchment.js';
import { createUprisingCrowd, preloadUprisingCrowd } from './jinyangUprisingCrowd.js';
import { prepareUprisingGestures } from './jinyangUprisingGestures.js';
import { beginUprisingSpeech } from './jinyangUprisingSpeech.js';
import { preloadHuoyiApproach } from './YanmenMap.js';
import { dissolveToScene } from '../utils/dissolveToScene.js';
import { createResidencePortrait, placeResidenceFigure, preloadResidenceFigures } from './yuanResidenceStage.js';

const key = 'jinyang-uprising';
const url = new URL('../../assets/2/uprising.jpg', import.meta.url).href;

// Seen from the front row, Li Yuan is nearest the lip of the platform.
// Draw back to front and let the ledge obscure the lower part of the nearest robes.
const cast = [
  ['pei', 907, 584, 250], ['liu', 777, 592, 281],
  ['lee', 455, 598, 291], ['yuan', 599, 617, 386],
];

function placeCast(scene, stage) {
  const actors = {};
  for (const [id, x, feet, height] of cast) {
    const actor = placeResidenceFigure(scene, id, x, feet, height);
    const shadow = scene.add.ellipse(x, feet - 1, actor.displayWidth * 0.76, 6, 0x3d2a1c, 0.25);
    actors[id] = actor.setName('uprising-' + id);
    stage.add([shadow, actor]);
  }
  return actors;
}

function placePlatformFront(scene, stage, background) {
  // Reuse the front edge of the painted stone and the spectator whose topknot
  // breaks its outline. Keep the crowd's moving hands above this layer.
  const key = 'jinyang-uprising-platform-front';
  const top = 580;
  const stone = 609;
  if (!scene.textures.exists(key)) {
    const source = background.texture.getSourceImage();
    const surface = scene.textures.createCanvas(key, source.width, source.height - top);
    const ctx = surface.getContext();
    ctx.translate(0, -top);
    ctx.beginPath();
    ctx.moveTo(0, stone);
    ctx.lineTo(929, stone);
    ctx.bezierCurveTo(925, 595, 935, 582, 948, 585);
    ctx.quadraticCurveTo(955, 587, 960, 586);
    ctx.bezierCurveTo(979, 583, 989, 595, 987, stone);
    ctx.lineTo(source.width, stone);
    ctx.lineTo(source.width, source.height);
    ctx.lineTo(0, source.height);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(source, 0, 0);
    surface.refresh();
  }
  const x = background.x - background.displayWidth / 2;
  const y = background.y - background.displayHeight / 2 + top * background.scaleY;
  stage.add(scene.add.image(x, y, key).setOrigin(0).setScale(background.scaleX, background.scaleY)
    .setName('uprising-platform-front'));
}

function cheerBubble(scene, stage, name, words, x, y, tipX, tipY, delay) {
  const label = gameText(scene, x, y, words, gameTextStyle(23, {
    color: DIALOGUE_INK, padding: 3, resolution: 3,
  })).setOrigin(0.5);
  const width = label.width + 38;
  const height = label.height + 17;
  const paper = createDialogueLetter(scene, {
    x: x - width / 2, y: y - height / 2, width, height,
    tail: { baseX: x + 16, tipX, tipY, halfWidth: 8 },
  });
  const bubble = scene.add.container(0, 0, [paper, label]).setName(name).setAlpha(0);
  stage.add(bubble);
  scene.tweens.add({ targets: bubble, alpha: 1, delay, duration: 210, ease: 'Sine.easeOut' });
}

export default class JinyangUprising extends Phaser.Scene {
  constructor() {
    super('JinyangUprising');
  }

  preload() {
    if (!this.textures.exists(key)) this.load.image(key, url);
    preloadResidenceFigures(this);
    preloadParchment(this);
    preloadUprisingCrowd(this);
    preloadHuoyiApproach(this);
  }

  create() {
    const { width, height } = this.scale;
    const image = this.add.image(width / 2, height / 2, key);
    image.setScale(Math.min(width / image.width, height / image.height));
    const stage = this.add.container(0, 0, [image]).setName('uprising-stage');
    const actors = placeCast(this, stage);
    const proclaim = prepareUprisingGestures(this, stage, actors);
    placePlatformFront(this, stage, image);
    const crowd = createUprisingCrowd(this, stage, image);
    beginUprisingSpeech(this, stage, createResidencePortrait, () => {
      proclaim(() => {
        crowd.cheer();
        const lee = actors.lee;
        const headY = lee.y - lee.displayHeight;
        cheerBubble(this, stage, 'uprising-cheer-followers', '唐公英明！',
          lee.x - 85, headY - 46, lee.x - 11, headY - 8, 0);
        cheerBubble(this, stage, 'uprising-cheer-crowd', '誓死追隨唐公！', 1075, 478, 1038, 533, 200);
        this.time.delayedCall(2500, () => dissolveToScene(this, 'HuoyiApproach', 1000));
      });
    });
    this.cameras.main.fadeIn(400);
  }
}
