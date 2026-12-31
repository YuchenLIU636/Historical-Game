import Phaser from 'phaser';
import { DIALOGUE_INK } from '../ui/dialogueLetter.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { showNextArrow } from '../ui/jinyangStory.js';
import { preloadParchment } from '../ui/parchment.js';
import { createGateHearing, preloadGateHearing } from './jinyangGateHearing.js';
import { checkpoint, resumePoint } from '../progress.js';

const gateKey = 'jinyang-city-gate';
const gateUrl = new URL('../../assets/2/LeeWall2.webp', import.meta.url).href;
const nextGateKey = 'jinyang-city-gate-next';
const nextGateUrl = new URL('../../assets/2/LeeWall3-unguarded.webp', import.meta.url).href;

// Positions mark the soles on the road in the 1280 × 720 gate illustration.
const people = [
  { name: 'WeiRight', url: new URL('../../assets/2/WangWei/WeiRight-cutout.png', import.meta.url).href, x: 364, feet: 503, height: 154 },
  { name: 'GaoRight', url: new URL('../../assets/2/GaoJunYa/GaoRight-cutout.png', import.meta.url).href, x: 419, feet: 524, height: 169 },
  { name: 'JingLeft', url: new URL('../../assets/2/LiuWenJing/JingLeft-cutout.png', import.meta.url).href, x: 579, feet: 487, height: 149 },
  { name: 'YuanLeft', url: new URL('../../assets/2/LeeYuan/YuanLeft-cutout.png', import.meta.url).href, x: 524, feet: 516, height: 160 },
  { name: 'PeiLeft', url: new URL('../../assets/2/Peiji/PeiLeft-cutout.png', import.meta.url).href, x: 652, feet: 535, height: 168 },
];

function showGate(scene, key) {
  // Both 2048 × 1152 illustrations have an imprint below this 16:9 view.
  const texture = scene.textures.get(key);
  if (!texture.has('gate-view')) texture.add('gate-view', 0, 64, 0, 1920, 1080);
  const { width, height } = scene.scale;
  return scene.add.image(width / 2, height / 2, key, 'gate-view').setScale(width / 1920);
}

function createLeeThought(scene) {
  const label = gameText(scene, 0, 0, '在這裡以防萬一吧', gameTextStyle(24, {
    color: DIALOGUE_INK, padding: 3, resolution: 3,
  })).setOrigin(0.5);
  const paper = (x, y, w, h) => scene.add.ellipse(x, y, w, h, 0xf6e7c6)
    .setStrokeStyle(2, 0x72573e);
  // The small circles lead to Li Shimin's topknot in the foreground of LeeWall2.
  return scene.add.container(194, 209, [
    paper(0, 0, label.width + 62, 64), paper(-27, 44, 15, 11), paper(-38, 60, 9, 7), label,
  ]).setName('city-lee-thought');
}

export default class JinyangCityConversation extends Phaser.Scene {
  constructor() {
    super('JinyangCityConversation');
  }

  preload() {
    preloadParchment(this);
    preloadGateHearing(this);
    if (!this.textures.exists(gateKey)) this.load.image(gateKey, gateUrl);
    if (!this.textures.exists(nextGateKey)) this.load.image(nextGateKey, nextGateUrl);
    for (const { name, url } of people) {
      if (!this.textures.exists(name)) this.load.image(name, url);
    }
  }

  create() {
    const createHearing = () => {
      const gate = showGate(this, nextGateKey).setName('city-gate-next');
      gate.setScale(gate.scaleX * 1.1);
      return createGateHearing(this, gate);
    };
    if (resumePoint(this).step === 'hearing') {
      createHearing().begin();
      this.cameras.main.fadeIn(320);
      return;
    }
    const firstShot = this.add.layer();
    firstShot.add(showGate(this, gateKey).setName('city-gate'));
    for (const { name, x, feet, height: figureHeight } of people) {
      const actor = this.add.image(x, feet, name).setName(name).setOrigin(0.5, 1).setDepth(feet);
      actor.setScale(figureHeight / actor.height);
      const shadow = this.add.ellipse(x, feet - 2, actor.displayWidth * 0.76, 8, 0x503b26, 0.24).setDepth(1);
      firstShot.add([shadow, actor]);
    }
    firstShot.add(createLeeThought(this).setDepth(this.scale.height));
    const arrow = showNextArrow(this, () => {
      arrow.destroy();
      checkpoint(this, { step: 'hearing' });
      const hearing = createHearing();
      hearing.layer.setAlpha(0);
      this.tweens.add({
        targets: hearing.layer, alpha: 1, duration: 320, ease: 'Sine.easeInOut',
        onComplete: () => {
          firstShot.destroy();
          hearing.begin();
        },
      });
    });
    this.cameras.main.fadeIn(520);
  }
}
