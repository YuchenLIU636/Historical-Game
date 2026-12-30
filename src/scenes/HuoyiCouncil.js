import Phaser from 'phaser';
import { showSpeech } from '../ui/jinyangStory.js';
import { createBlurredBackdrop } from '../utils/createBlurredBackdrop.js';
import { createBattleButton } from './battleHudElements.js';
import { beginPortraitConversation, createConversationMurmurs } from '../ui/portraitConversation.js';
import { residenceSpeakerNames } from './liyuanResidenceSpeech.js';
import { huoyiCommanders, prepareChaiShao } from './HuoyiFormation.js';
import { useHuoyiNavigation } from './HuoyiNavigation.js';
import { checkpoint, resumePoint } from '../progress.js';

const field = 'huoyi-council';
const speakerNames = { ...residenceSpeakerNames, chaishao: '柴紹', jiancheng: '李建成' };

const councilSpeech = [
  { speaker: 'chaishao', lines: [
    '唐公，霍邑城城池堅固，且敵我雙方兵力相當，',
    '強攻霍邑恐怕會損失慘重。',
  ] },
  { speaker: 'yuan', lines: [
    '嗯，霍邑不宜強攻，但若宋老生閉城堅守，',
    '為關中拖延時間讓其得以組織完備防禦，',
    '後面攻入長安會更為困難，得想辦法快速智取才行。',
  ] },
  { speaker: 'lee', lines: [
    '宋老生性格剛直，有勇無謀，因捕小盜出名。',
    '今受命駐守，肯定想立功，',
    '如果我們派少許兵力引誘讓其出城應戰，',
  ] },
  { speaker: 'jiancheng', lines: [
    '若他仍選擇固守，我們可放出他通敵的流言',
    '瓦解城中人心，城便可破也。',
  ] },
  { speaker: 'yuan', lines: [
    '此計尚好！軍隊該如何作戰部署呢？',
  ] },
];

const positions = [
  { id: 'lee', x: 515, feet: 632, height: 280, offset: -15 },
  { id: 'jiancheng', x: 765, feet: 632, height: 268, offset: 15 },
  { id: 'chaishao', x: 890, feet: 632, height: 272, offset: 15 },
  { id: 'yuan', x: 640, feet: 652, height: 290, offset: -12 },
];

function createCouncilPortrait(scene, speaker) {
  const figure = huoyiCommanders[speaker];
  const feet = scene.scale.height;
  const height = feet * 0.60;
  return scene.add.image(249, feet, figure.key, 'figure').setOrigin(0.5, 1)
    .setScale(height / figure.bounds[3]).setName('huoyi-' + speaker + '-portrait');
}

function showBattlePrompt(scene, bubble, plan) {
  checkpoint(scene, { step: 'battle-prompt' });
  const { width, height } = scene.scale;
  // Keep the fading speech out of the blurred capture.
  bubble?.setVisible(false);
  const backdrop = createBlurredBackdrop(scene, width, height)
    .setName('huoyi-battle-backdrop').setDepth(5).setAlpha(0);
  if (bubble) {
    bubble.setVisible(true);
    scene.tweens.add({
      targets: bubble, alpha: 0, duration: 200, onComplete: () => bubble.destroy(),
    });
  }
  scene.tweens.add({
    targets: backdrop, alpha: 1, duration: 650, ease: 'Sine.easeInOut',
    onUpdate: () => {
      if (backdrop.blurEffect) backdrop.blurEffect.strength = backdrop.alpha;
    },
  });

  scene.time.delayedCall(120, () => {
    const button = createBattleButton(scene, 'huoyi-start-battle', '點擊／空格開始戰鬥', control => {
      scene.tweens.add({
        targets: control, scale: 0.95, duration: 100, yoyo: true, ease: 'Sine.easeInOut',
        onComplete: () => {
          const camera = scene.cameras.main;
          camera.once('camerafadeoutcomplete', () => scene.scene.start('HuoyiChallenge', plan));
          camera.fadeOut(430);
        },
      });
    }).setPosition(width / 2, height / 2).setAlpha(0);
    scene.tweens.add({ targets: button, alpha: 1, duration: 340, ease: 'Sine.easeInOut' });
  });
}

export default class HuoyiCouncil extends Phaser.Scene {
  constructor() {
    super('HuoyiCouncil');
  }

  preload() {
    if (!this.textures.exists(field)) {
      this.load.image(field, new URL('../../assets/3/bg3.5.png', import.meta.url).href);
    }
    for (const { key, url } of Object.values(huoyiCommanders)) {
      if (!this.textures.exists(key)) this.load.image(key, url);
    }
  }

  create(data) {
    prepareChaiShao(this);
    const navigation = useHuoyiNavigation(this);
    const stage = this.add.container(0, 0);
    const texture = this.textures.get(field);
    if (!texture.has('view')) texture.add('view', 0, 64, 0, 1920, 1080);
    stage.add(this.add.image(0, 0, field, 'view').setOrigin(0).setScale(this.scale.width / 1920));

    const speakers = [];
    for (const { id, x, feet, height, offset } of positions) {
      const { key, bounds } = huoyiCommanders[id];
      const portrait = this.textures.get(key);
      if (!portrait.has('figure')) portrait.add('figure', 0, ...bounds);
      const shadow = this.add.ellipse(x, feet - 2, height * 0.31, 12, 0x412817, 0.34);
      const actor = this.add.image(x, feet, key, 'figure').setName('huoyi-standing-' + id)
        .setOrigin(0.5, 1).setScale(height / bounds[3]).setTint(0xfff5e9);
      stage.add([shadow, actor]);
      speakers.push([actor, offset]);
    }

    if (data?.deployment) {
      // The return visit uses the same stage without replaying the planning discussion.
      const yuan = stage.getByName('huoyi-standing-yuan');
      this.cameras.main.once('camerafadeincomplete', () => {
        if (resumePoint(this).step === 'battle-prompt') return showBattlePrompt(this, null, data);
        const { finishTyping } = showSpeech(this, yuan, ['好，就按這個部署作戰！'],
          speakers.map(([actor]) => actor), {
            onComplete: bubble => {
              navigation.advance = null;
              this.time.delayedCall(1000, () => showBattlePrompt(this, bubble, data));
            },
          });
        navigation.advance = finishTyping;
      });
      this.cameras.main.fadeIn(520);
      return;
    }

    const murmurs = createConversationMurmurs(this, speakers);
    stage.add(murmurs);
    this.cameras.main.once('camerafadeincomplete', () => {
      beginPortraitConversation(this, {
        stage, murmurs, navigation, pages: councilSpeech,
        speakerNames, createPortrait: createCouncilPortrait,
        onFinished: () => {
          navigation.advance = null;
          const camera = this.cameras.main;
          camera.once('camerafadeoutcomplete', () => this.scene.start('HuoyiMap'));
          camera.fadeOut(450);
        },
      });
    });
    this.cameras.main.fadeIn(520);
  }
}
