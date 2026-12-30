import Phaser from 'phaser';
import { checkpoint, resumePoint } from '../progress.js';
import { huoyiCommanders } from './HuoyiFormation.js';
import { map, mapSign, markPalace, travel } from './JingyangMarch.js';
import { addMarchCommander } from '../characters/marchCommander.js';
import { narrateMap } from './hedongNarration.js';
import { preloadParchment } from '../ui/parchment.js';
import { playJinyangDialogue, showNextArrow } from '../ui/jinyangStory.js';

const reunion = [
  '李淵、李建成攻破河東，',
  '前往長安會師發起總攻。',
  '李淵非常欣賞屈突通，並把他歸於麾下。',
];

// Map coordinates refer to the base of each standard, just as at Jingyang.
const fromHedong = [1180, 293];
const fromYongfeng = [1024, 230];
const southGate = [834, 426];
const eastGate = [1048, 393];

export default class ChanganAssault extends Phaser.Scene {
  constructor() {
    super('ChanganAssault');
  }

  preload() {
    preloadParchment(this);
    for (const { key, url } of [map, huoyiCommanders.lee, huoyiCommanders.jiancheng, huoyiCommanders.yuan]) {
      if (!this.textures.exists(key)) this.load.image(key, url);
    }
  }

  create() {
    const background = this.add.image(640, 360, map.key);
    background.setScale(this.scale.width / background.width);
    const palace = markPalace(this);
    mapSign(this, '河東', 1190, 321);
    const lee = addMarchCommander(this, 'lee', huoyiCommanders.lee, 1206).setPosition(486, 242);
    const jiancheng = addMarchCommander(this, 'jiancheng', huoyiCommanders.jiancheng, 1210)
      .setPosition(...fromYongfeng);
    const yuan = addMarchCommander(this, 'yuan', huoyiCommanders.yuan, 1210).setPosition(...fromHedong);

    this.cameras.main.fadeIn(480);
    const { step } = resumePoint(this);
    if (step === 'challenge' || step === 'captured') {
      palace.forEach(item => item.destroy());
      if (step === 'captured') {
        [lee, jiancheng, yuan].forEach(item => item.destroy());
        return this.afterCapture();
      }
      return this.challenge(lee, jiancheng.setPosition(...southGate), yuan.setPosition(...eastGate));
    }
    narrateMap(this, [{
      lines: reunion,
      animate: done => {
        // Jiancheng follows the road to the southeast corner. Yuan stays further east.
        const south = new Phaser.Curves.CubicBezier([...fromYongfeng, 1010, 322, 920, 251, ...southGate]);
        const east = new Phaser.Curves.CubicBezier([...fromHedong, 1174, 366, 1114, 393, ...eastGate]);
        travel(this, yuan, east, 1900);
        travel(this, jiancheng, south, 2220, done);
      },
    }], narration => {
      // Clear the area above the city sign for Chang'an's reply.
      this.tweens.add({
        targets: [...narration, ...palace], alpha: 0, duration: 230,
        onComplete: () => this.challenge(lee, jiancheng, yuan),
      });
    }, [358, 542, 564, 156]);
  }

  challenge(lee, jiancheng, yuan) {
    checkpoint(this, { step: 'challenge' });
    const city = this.add.zone(735, 206, 12, 52);
    playJinyangDialogue(this, [
      [yuan, ['我們是為匡扶社稷，', '輔佐陛下平定天下。']],
      [city, ['…（冷暴力ing）']],
      [yuan, ['發起總攻，不可摧毀隋皇帝七廟，', '不要驚犯代王與皇帝宗室。']],
    ], () => {
      const bubble = this.children.getByName('jinyang-dialogue');
      this.tweens.killTweensOf(bubble);
      this.tweens.add({
        targets: bubble, alpha: 0, duration: 220,
        onComplete: () => {
          bubble.destroy();
          let remaining = 3;
          const entered = () => {
            if (--remaining === 0) this.afterCapture();
          };
          this.enterCity(lee, [510, 303, 564, 294, 627, 296], 0, entered);
          this.enterCity(jiancheng, [764, 414, 691, 383, 709, 315], 140, entered);
          this.enterCity(yuan, [947, 388, 920, 289, 832, 298], 310, entered);
        },
      });
    }, { fontSize: 23, paddingX: 24, paddingY: 17 });
  }

  afterCapture() {
    checkpoint(this, { step: 'captured' });
    showNextArrow(this, () => {
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('ImperialEdict'));
      this.cameras.main.fadeOut(480);
    });
  }

  enterCity(commander, route, delay, onEntered) {
    const path = new Phaser.Curves.CubicBezier([commander.x, commander.y, ...route]);
    this.time.delayedCall(delay, () => {
      travel(this, commander, path, 1470, () => {
        this.tweens.add({
          targets: commander, alpha: 0, duration: 370, ease: 'Sine.easeIn',
          onComplete: () => {
            commander.destroy();
            onEntered();
          },
        });
      });
      this.tweens.add({ targets: commander, scale: 0.68, duration: 1470, ease: 'Sine.easeInOut' });
    });
  }
}
