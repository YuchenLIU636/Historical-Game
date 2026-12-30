import Phaser from 'phaser';
import { createAdviceVignette } from '../effects/adviceVignette.js';
import { createBlurredBackdrop } from '../utils/createBlurredBackdrop.js';
import { LEE_ROOM } from './jinyangRoomStage.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { DIALOGUE_INK } from '../ui/dialogueLetter.js';
import { showNextArrow } from '../ui/jinyangStory.js';
import { preloadParchment } from '../ui/parchment.js';
import { prepareTypewriterRows } from '../ui/typewriterRows.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { dialogueProgress, resumePoint } from '../progress.js';

const NARRATION = [
  '突厥進犯山西邊境，皇帝派來監視唐國公李淵的高君雅',
  '在抵禦突厥卻戰敗而歸，唐國公李淵因失職被隋煬帝降罪。',
];
const THOUGHTS = [
  ['此時正是絕佳的起兵時期，', '但若想舉兵，還需太原留守、', '唐國公李淵的點頭'],
  ['近期結交的裴寂是父親的故交，', '或許是個不錯的勸說人選。'],
];

export function preloadPrisonReflection(scene) {
  preloadParchment(scene);
  if (!scene.textures.exists(LEE_ROOM.key)) scene.load.image(LEE_ROOM.key, LEE_ROOM.url);
  if (!scene.textures.exists('lee-idea')) {
    scene.load.image('lee-idea', new URL('../../assets/Lee/LeeEmoji/LeeIdea.jpg', import.meta.url).href);
  }
}

export default class JinyangPrisonReflection extends Phaser.Scene {
  constructor() {
    super('JinyangPrisonReflection');
  }

  preload() {
    preloadPrisonReflection(this);
  }

  create({ from } = {}) {
    this.scene.bringToTop();
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
    const { width, height } = this.scale;
    const room = this.add.image(width / 2, height / 2, LEE_ROOM.key);
    room.setScale(Math.max(width / room.width, height / room.height));
    // Capture just the room, before adding narration, the portrait or the feathered edges.
    const blurredRoom = createBlurredBackdrop(this, width, height).setName('prison-reflection-room');
    room.destroy();
    const shade = this.add.rectangle(0, 0, width, height, 0x17120f).setOrigin(0).setAlpha(0.46);
    const background = this.add.container(0, 0, [blurredRoom, shade]).setAlpha(0);
    const feather = createAdviceVignette(this).setDepth(2).setAlpha(0);
    const style = gameTextStyle(29, { color: '#f6e8cb', padding: 4, resolution: 3 });
    const lines = NARRATION.map((line, i) => gameText(this, width / 2, height * 0.36 + (i - 0.5) * 47, line, style)
      .setName('prison-narration').setDepth(5).setOrigin(0.5).setAlpha(0));
    if (Number.isInteger(resumePoint(this).dialogue)) {
      for (const object of [background, feather, ...lines]) object.setAlpha(1);
      this.showThought();
      return;
    }
    this.tweens.add({
      targets: [background, feather, ...lines], alpha: 1, duration: 1650, ease: 'Sine.easeInOut',
      onComplete: () => {
        if (from) this.scene.stop(from);
        this.time.delayedCall(2000, () => this.showThought());
      },
    });
  }

  showThought() {
    const { height } = this.scale;
    const portrait = this.add.image(50, height - 31, 'lee-idea')
      .setName('prison-lee-idea').setDepth(6).setAlpha(0);
    portrait.setOrigin(351 / portrait.width, 1759 / portrait.height).setScale(248 / 1427);
    this.tweens.add({ targets: portrait, alpha: 1, duration: 1000, ease: 'Sine.easeInOut' });

    const style = gameTextStyle(25, { color: DIALOGUE_INK, padding: 3, lineSpacing: 3, resolution: 3 });
    const pages = THOUGHTS.map(lines => prepareTypewriterRows(this, lines, style));
    const width = pages[0].width + 118;
    const cloudHeight = pages[0].height + 62;
    const cloud = this.add.container(252 + width / 2, height - 220)
      .setName('prison-thought').setDepth(7).setAlpha(0);
    const paper = (x, y, w, h) => this.add.ellipse(x, y, w, h, 0xf6e7c6)
      .setStrokeStyle(2, 0x72573e);
    cloud.add([
      paper(0, 0, width, cloudHeight),
      paper(-width / 2 - 1, 23, 15, 11), paper(-width / 2 - 20, 31, 9, 7),
    ]);
    pages.forEach(rows => {
      rows.centerAt(0, 0);
      cloud.add(rows.labels);
    });
    this.time.delayedCall(520, () => {
      const fadeDuration = 420;
      this.tweens.add({ targets: cloud, alpha: 1, duration: fadeDuration, ease: 'Sine.easeOut' });
      const progress = dialogueProgress(this, pages.length);
      let page = progress.index;
      const typePage = (delay = 0) => {
        progress.show(page);
        return typeAdviceLine(this, THOUGHTS[page].join('\n'), pages[page].reveal, undefined, delay);
      };
      let finishTyping = typePage(fadeDuration);
      const arrow = showNextArrow(this, () => {
        if (finishTyping()) return;
        if (page + 1 < pages.length) {
          pages[page].reveal('');
          page++;
          finishTyping = typePage();
          return;
        }
        arrow.disableInteractive();
        const camera = this.cameras.main;
        camera.once('camerafadeoutcomplete', () => this.scene.start('LiyuanResidence'));
        camera.fadeOut(550);
      }, { persistent: true });
    });
  }
}
