import Phaser from 'phaser';
import { checkpoint, resumePoint } from '../progress.js';
import { huoyiCommanders } from './HuoyiFormation.js';
import { createImperialScroll } from './imperialScroll.js';
import { preloadParchment } from '../ui/parchment.js';
import { showNextArrow, showSpeech } from '../ui/jinyangStory.js';
import { addJinyangNameplate, preloadJinyangNameplate } from './jinyangNameplate.js';

const hall = { key: 'imperial-hall', url: new URL('../../assets/4/bg.4.15.png', import.meta.url).href };
const herald = { key: 'imperial-herald', url: new URL('../../assets/4/ImperialHerald.png', import.meta.url).href };
const yangYou = {
  key: 'imperial-yang-you', url: new URL('../../assets/4/YangYouSeated.png', import.meta.url).href,
  bounds: [258, 112, 508, 1324],
};

export function placeFigure(scene, stage, figure, x, feet, height) {
  const texture = scene.textures.get(figure.key);
  if (figure.bounds && !texture.has('figure')) texture.add('figure', 0, ...figure.bounds);
  const actor = scene.add.image(x, feet, figure.key, figure.bounds ? 'figure' : undefined)
    .setOrigin(0.5, 1).setName(figure.key).setTint(0xfff6e8);
  actor.setScale(height / actor.height);
  const shadow = scene.add.ellipse(x, feet - 2, actor.displayWidth * 0.95, height * 0.045, 0x371609, 0.3);
  stage.add([shadow, actor]);
  return actor;
}

export default class ImperialEdict extends Phaser.Scene {
  constructor() {
    super('ImperialEdict');
  }

  preload() {
    preloadParchment(this);
    preloadJinyangNameplate(this);
    const { yuan, lee, jiancheng } = huoyiCommanders;
    for (const { key, url } of [hall, herald, yangYou, yuan, lee, jiancheng]) {
      if (!this.textures.exists(key)) this.load.image(key, url);
    }
  }

  create() {
    const room = this.add.image(0, 0, hall.key).setOrigin(0);
    room.setScale(this.scale.width / room.width);
    const stage = this.add.container(0, 0, [room]).setName('imperial-audience');
    // The cushion is at y=342 and the footrest at y=362 in the painted hall.
    stage.add(this.add.ellipse(640, 343, 74, 8, 0x461a0a, 0.34));
    const prince = placeFigure(this, stage, yangYou, 640, 365, 163);
    // The top landing ends at y=400. The Li family receives the decree below the steps.
    const reader = placeFigure(this, stage, herald, 466, 397, 190);
    const yuan = placeFigure(this, stage, huoyiCommanders.yuan, 640, 613, 238);
    const elder = placeFigure(this, stage, huoyiCommanders.jiancheng, 446, 647, 248);
    const lee = placeFigure(this, stage, huoyiCommanders.lee, 834, 647, 277);
    // Keep the plaques in the audience layer, behind the unrolling decree.
    stage.add([
      addJinyangNameplate(this, prince, '代王楊侑', { x: 55, y: 32 }).setScale(0.92),
      addJinyangNameplate(this, elder, '李建成', { x: 64, y: 57 }),
      addJinyangNameplate(this, yuan, '李淵', { x: 65, y: 60 }),
      addJinyangNameplate(this, lee, '李世民', { x: 75, y: 78 }),
    ]);
    const scroll = createImperialScroll(this);
    let advance;
    const arrow = showNextArrow(this, () => advance?.(), { persistent: true });

    const familyReply = () => {
      checkpoint(this, { step: 'reply' });
      const family = [elder, yuan, lee];
      // Keep the throne and the herald visible behind the three replies.
      const offsets = [-94, 109, 91];
      const replies = family.map((speaker, i) => showSpeech(this, speaker, ['謝恩領旨！'], family,
        { fontSize: 21, paddingX: 16, paddingY: 13, offsetX: offsets[i] }));
      advance = () => {
        // Finish all three in the same keypress, even if the first one was still typing.
        const skipped = replies.map(reply => reply.finishTyping());
        if (skipped.includes(true)) return;
        advance = null;
        arrow.disableInteractive().setVisible(false);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('JiangduCoup'));
        this.cameras.main.fadeOut(480);
      };
    };

    // Frame the herald and throne above the scroll, then return to the full audience.
    const focus = (reading, done) => {
      advance = null;
      arrow.setVisible(false);
      const duration = reading ? 1250 : 880;
      this.tweens.addCounter({
        from: reading ? 0 : 1, to: reading ? 1 : 0, duration, ease: 'Sine.easeInOut',
        onUpdate: tween => {
          const t = tween.getValue();
          stage.setScale(1 + 0.31 * t).setPosition(-640 * 0.31 * t, -194 * t);
          const hands = reader.getWorldTransformMatrix().transformPoint(0, -reader.height * 0.5);
          scroll.unroll(t, hands);
        },
        onComplete: () => {
          arrow.setVisible(true);
          done();
        },
      });
    };

    const open = () => {
      hold.remove(false);
      checkpoint(this, { step: 'reading' });
      focus(true, () => {
        const finish = scroll.read();
        advance = () => {
          if (!finish()) focus(false, familyReply);
        };
      });
    };
    this.cameras.main.fadeIn(580);
    const { step } = resumePoint(this);
    if (step === 'reply') return familyReply();
    const hold = this.time.delayedCall(step === 'reading' ? 0 : 2450, open);
    advance = open;
  }
}
