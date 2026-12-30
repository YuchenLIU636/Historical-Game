import Phaser from 'phaser';
import { createPrisonPortrait, createPrisonStage, preloadPrisonStage } from './jinyangPrisonStage.js';
import { preloadPrisonReflection } from './JinyangPrisonReflection.js';
import { beginPortraitConversation, createConversationMurmurs } from '../ui/portraitConversation.js';
import { preloadParchment } from '../ui/parchment.js';
import { createApproachHint } from '../ui/approachHint.js';
import { resumePoint, trackPosition } from '../progress.js';

const LIU_NAMEPLATE = 'liu-wenjing-sandalwood';

export class JinyangPrisonEntrance extends Phaser.Scene {
  constructor() {
    super('JinyangNextScene');
  }

  preload() {
    preloadPrisonStage(this);
    preloadParchment(this);
    if (!this.textures.exists(LIU_NAMEPLATE)) {
      this.load.image(LIU_NAMEPLATE, new URL('../../assets/ui/liu-wenjing-sandalwood.png', import.meta.url).href);
    }
  }

  create() {
    const { liu, approach } = createPrisonStage(this);
    const camera = this.cameras.main;
    camera.fadeIn(650);
    const bounds = liu.getBounds();
    const nameplate = this.add.image(bounds.right + 6, bounds.top + 16, LIU_NAMEPLATE)
      .setName('prison-liu-name').setOrigin(0, 0).setDepth(10);
    nameplate.setScale(54 / nameplate.width);
    const hint = createApproachHint(this, ['提示：按 D 走進牢房', '到劉文靜面前交談'])
      .setName('prison-d-hint');

    const keyboard = this.input.keyboard;
    const saved = resumePoint(this).walk;
    let elapsed = Number.isFinite(saved) ? Phaser.Math.Clamp(saved, 0, 1) : 0;
    const distance = t => {
      const ramp = 0.14;
      if (t < ramp) return t * t / (2 * ramp * (1 - ramp));
      if (t > 1 - ramp) return 1 - (1 - t) ** 2 / (2 * ramp * (1 - ramp));
      return (t - ramp / 2) / (1 - ramp);
    };
    const walkIn = () => {
      hint.setVisible(false);
      approach(distance(elapsed));
      trackPosition(this, () => ({ walk: elapsed }));
      this.tweens.addCounter({
        // Brief takeoff and braking ramps keep the middle of the walk unhurried.
        from: elapsed, to: 1, duration: Math.max(1, 3300 * (1 - elapsed)),
        onUpdate: tween => {
          elapsed = tween.getValue();
          approach(distance(elapsed));
        },
        onComplete: () => {
          approach(1);
          camera.once('camerafadeoutcomplete', () => this.scene.start('JinyangPrisonTalk'));
          camera.fadeOut(550);
        },
      });
    };
    if (elapsed > 0) return walkIn();
    keyboard?.once('keydown-D', walkIn);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => keyboard?.off('keydown-D', walkIn));
  }
}

export class JinyangPrisonTalk extends Phaser.Scene {
  constructor(enterPreview) {
    super('JinyangPrisonTalk');
    this.enterPreview = enterPreview;
  }

  preload() {
    preloadPrisonStage(this, true);
    preloadPrisonReflection(this);
  }

  create() {
    const { stage, lee, liu } = createPrisonStage(this, true);
    if (import.meta.env.DEV && this.enterPreview) {
      const enter = this.enterPreview;
      this.enterPreview = null;
      enter(this);
      return;
    }
    const pages = [
      { speaker: 'liu', lines: ['今天下大亂，若無商湯、周武那樣的才能，是無法平定的。'] },
      { speaker: 'lee', lines: [
        '你怎麼確定當今天下沒有這樣的人物？只是常人認不出來罷了。',
        '今日我來此見你，是來與你共商起兵大事。',
        '時局如此，你替我分析分析',
      ] },
      { speaker: 'liu', lines: [
        '今皇上流落江南，群賊李密長圍洛陽，想奪天下之賊無數，',
        '惟等真主取之。若真主能順天應人，舉義旗而呼天下，',
        '則四海不足定也！如今汾、晉一帶百姓避盜賊者，皆入此城。',
      ] },
      { speaker: 'liu', lines: [
        '文靜為令數年，知其豪傑，聚集即可得十萬，',
        '尊公所領之兵數萬，君言出口，誰敢不從？',
        '若現乘虛入關，號令天下，則王業成矣。',
      ] },
      { speaker: 'lee', lines: ['君言正合我意。'] },
    ];
    const murmurs = createConversationMurmurs(this, [[lee, 18], [liu, -18]]).setName('prison-murmurs');
    stage.add(murmurs);
    this.cameras.main.fadeIn(650);
    beginPortraitConversation(this, {
      stage, murmurs, pages, speakerNames: { liu: '劉文靜', lee: '李世民' },
      createPortrait: createPrisonPortrait,
      onFinished: () => this.time.delayedCall(1000, () => this.startReflection()),
    });
  }

  startReflection() {
    // Keep the cell visible until the room and narration have faded in over it.
    this.scene.launch('JinyangPrisonReflection', { from: this.scene.key });
  }
}
