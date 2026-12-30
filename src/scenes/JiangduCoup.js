import Phaser from 'phaser';
import { checkpoint, resumePoint } from '../progress.js';
import { npc } from './Level4.js';
import { placeFigure } from './ImperialEdict.js';
import { placeResidenceFigure, placeResidenceRoom, preloadResidenceRoom, residenceFigures } from './yuanResidenceStage.js';
import { imperialFigure, preloadImperialFigures } from '../characters/imperialFigures.js';
import { createAdviceVignette } from '../effects/adviceVignette.js';
import { showNextArrow, showSpeech } from '../ui/jinyangStory.js';
import { prepareLetter } from './jiangduLetter.js';
import { rollPalace } from './jiangduScroll.js';
import { addJinyangNameplate, preloadJinyangNameplate } from './jinyangNameplate.js';

const room = { key: 'jiangdu-room', url: new URL('../../assets/4/bg.4.16.png', import.meta.url).href };
const sui = {
  key: 'jiangdu-sui', url: new URL('../../assets/4/SuiSeated.png', import.meta.url).href,
  bounds: [234, 10, 787, 1240],
};
const lament = [
  '我李氏世代受陛下厚恩，',
  '臣本想蕩平亂賊、迎駕西歸，',
  '怎知宇文化及這等逆賊竟敢犯上弒君…',
  '臣該如何是好啊嗚嗚嗚',
];
const delight = ['嘿嘿嘿，先帝駕崩，', '我的機會來咯'];

export default class JiangduCoup extends Phaser.Scene {
  constructor(enterPreview) {
    super('JiangduCoup');
    this.enterPreview = enterPreview;
  }

  preload() {
    preloadResidenceRoom(this);
    preloadJinyangNameplate(this);
    preloadImperialFigures(this, ['cry', 'smile']);
    for (const { key, url } of [room, sui, npc, residenceFigures.yuan]) {
      if (!this.textures.exists(key)) this.load.image(key, url);
    }
  }

  create() {
    // The residence is revealed at the sides as the palace painting rolls up.
    placeResidenceRoom(this);
    const yuan = placeResidenceFigure(this, 'yuan', 384, 668, 345).setName('yuan-reading');
    const shadow = this.add.ellipse(384, 666, 112, 13, 0x241910, 0.32);
    const nameplate = addJinyangNameplate(this, yuan, '李淵', { x: -87, y: 81 });
    this.reception = this.add.container(0, 0, [shadow, yuan, nameplate]).setName('yuan-reception');
    this.dispatch = prepareLetter(this, yuan);
    this.cameras.main.fadeIn(500);
    if (import.meta.env.DEV && this.enterPreview) {
      this.enterPreview(this);
      this.enterPreview = null;
      return;
    }
    const { step } = resumePoint(this);
    if (step === 'letter') return this.receiveLetter();
    if (step === 'lament' || step === 'delight') {
      this.reception.setAlpha(0);
      this.add.rectangle(640, 360, 1280, 720, 0x130b18, 0.44).setDepth(1);
      return this.react(step === 'delight');
    }

    const backdrop = this.add.image(0, 0, room.key).setOrigin(0);
    backdrop.setScale(this.scale.width / backdrop.width);
    const palace = this.add.container(0, 0, [backdrop]).setDepth(1).setName('jiangdu-palace');
    const emperor = placeFigure(this, palace, sui, 640, 343, 227);
    palace.add(addJinyangNameplate(this, emperor, '隋煬帝', { x: 91, y: 63 }));
    // The inner pair stands on the upper landing; the outer pair is below the last step.
    for (const side of [-1, 1]) {
      placeFigure(this, palace, npc, 640 + side * 205, 369, 244).setFlipX(side > 0);
      placeFigure(this, palace, npc, 640 + side * 342, 530, 285).setFlipX(side > 0);
    }
    palace.add(createAdviceVignette(this, { clearRadius: 0.60, edgeAlpha: 0.55, lineAlpha: 0 }));
    this.tweens.addCounter({
      delay: 1750, duration: 1050, from: 0, to: 1, ease: 'Sine.easeInOut',
      onUpdate: tween => {
        const level = Math.round(255 - 198 * tween.getValue());
        emperor.setTint(Phaser.Display.Color.GetColor(level, level, level));
      },
      onComplete: () => this.time.delayedCall(620, () => {
        rollPalace(this, palace, this.dispatch.hand, () => this.receiveLetter());
      }),
    });
  }

  receiveLetter() {
    checkpoint(this, { step: 'letter' });
    this.dispatch.open((paper, finishReading) => {
      const arrow = showNextArrow(this, () => {
        if (finishReading()) return;
        arrow.disableInteractive().setVisible(false);
        const shade = this.add.rectangle(640, 360, 1280, 720, 0x130b18).setAlpha(0).setDepth(1);
        this.tweens.add({ targets: shade, alpha: 0.44, duration: 480 });
        this.tweens.add({
          targets: [paper, this.reception, this.dispatch.letter],
          alpha: 0, duration: 350, onComplete: () => this.react(),
        });
      }, { persistent: true });
    });
  }

  react(thinking = false) {
    const cry = imperialFigure(this, 'cry', 367, 720, 431).setDepth(3).setAlpha(0);
    const nameplate = addJinyangNameplate(this, cry, '李淵', { x: -137, y: 115 })
      .setDepth(cry.depth).setScale(1.2).setAlpha(0);
    // The inner self peels out from behind the grieving figure on the same baseline.
    const smile = imperialFigure(this, 'smile', cry.x, cry.y, 430).setDepth(cry.depth - 1).setAlpha(0);
    let advance;
    const arrow = showNextArrow(this, () => advance?.(), { persistent: true }).setVisible(false);
    const leave = () => {
      arrow.disableInteractive().setVisible(false);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('TangCoronation'));
      this.cameras.main.fadeOut(600);
    };
    const think = () => {
      checkpoint(this, { step: 'delight' });
      const thought = showSpeech(this, smile, delight, [smile], { thought: true });
      arrow.setVisible(true);
      advance = () => {
        if (!thought.finishTyping()) leave();
      };
    };
    if (thinking) {
      cry.setAlpha(1);
      nameplate.setAlpha(1);
      smile.setX(565).setAlpha(0.70);
      return think();
    }
    checkpoint(this, { step: 'lament' });
    this.tweens.add({
      targets: [cry, nameplate], alpha: 1, duration: 420, ease: 'Sine.easeOut',
      onComplete: () => {
        const speech = showSpeech(this, cry, lament, [cry], {
          paddingY: 28,
          fallbackFont: '"Kaiti TC", STKaiti, KaiTi, "Songti TC", serif',
        });
        arrow.setVisible(true);
        advance = () => {
          if (speech.finishTyping()) return;
          advance = null;
          arrow.setVisible(false);
          this.tweens.add({ targets: speech.bubble, alpha: 0, duration: 240, onComplete: () => speech.bubble.destroy() });
          this.tweens.add({
            targets: smile, duration: 780,
            x: { value: 565, ease: 'Sine.easeInOut' },
            alpha: { value: 0.70, ease: 'Sine.easeOut' },
            onComplete: think,
          });
        };
      },
    });
  }
}
