import Phaser from 'phaser';
import { warmNext } from '../preloadNext.js';
import { checkpoint, resumePoint } from '../progress.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import LeeCharacter from '../characters/LeeCharacter.js';
import { playRecruitmentTransformation } from '../animations/recruitmentTransformation.js';
import { fadeToResults } from './ResultsScene.js';
import { advanceAfter, useYanmenNavigation } from './YanmenNavigation.js';
import { createParchmentPanel, PARCHMENT_INK, preloadParchment, setParchmentHover } from '../ui/parchment.js';

const WIDTH = 1280;
const HEIGHT = 720;
const LEE_DISPLAY_SIZE = 493;
const LEE_FEET_Y = 683;
const LEE_FOOT_ANCHOR_RATIO = 0.411;
const FIRST_LINE = '大業十一年，朝廷大量募兵';
const SECOND_LINE = '是否選擇參軍？';
const PUNCTUATION = new Set(['，', '。', '；', '！', '？', '、']);

export default class RecruitmentScene extends Phaser.Scene {
  constructor() {
    super('RecruitmentScene');
    this.lines = [Array.from(FIRST_LINE), Array.from(SECOND_LINE)];
    this.visibleCharacterCounts = [0, 0];
    this.activeLineIndex = 0;
    this.typingEvent = null;
    this.isTransforming = false;
    this.isLeaving = false;
  }

  preload() {
    preloadParchment(this);
    const backgroundUrl = new URL('../../assets/backgrounds/changan-street.jpeg', import.meta.url).href;
    this.load.image('changan-street', backgroundUrl);
    this.load.image('lee-peasant', new URL('../../assets/Lee/LeePeasant.png', import.meta.url).href);
    this.load.image('lee-soldier', new URL('../../assets/Lee/LeeSoldier2.png', import.meta.url).href);
  }

  create() {
    this.visibleCharacterCounts = [0, 0];
    this.activeLineIndex = 0;
    this.typingEvent = null;
    this.isTransforming = false;
    this.isLeaving = false;

    this.cameras.main.setBackgroundColor('#18140f');
    this.createBackground();
    this.createPlayerCharacter();
    this.createStoryPanel();
    this.createChoiceButtons();
    this.navigation = useYanmenNavigation(this);
    this.navigation.advance = () => this.advanceRecruitment();

    this.cameras.main.fadeIn(800, 0, 0, 0);
    const { step } = resumePoint(this);
    if (step === 'choice' || step === 'enlist') {
      this.playerCharacter.setAlpha(1);
      this.storyPanel.setAlpha(1);
      this.lines.forEach((line, i) => {
        this.visibleCharacterCounts[i] = line.length;
        this.storyLines[i].setText(line.join('')).setVisible(true);
      });
      this.activeLineIndex = 1;
      this.navigation.advance = null;
      if (step === 'enlist') this.beginRecruitmentTransformation();
      else this.showChoiceButtons();
      return;
    }
    this.tweens.add({
      targets: this.playerCharacter,
      alpha: 1,
      duration: 800,
      delay: 120,
      ease: 'Sine.easeOut',
    });
    this.tweens.add({
      targets: this.storyPanel,
      alpha: 1,
      duration: 700,
      delay: 250,
      ease: 'Sine.easeOut',
      onComplete: () => {
        if (!this.visibleCharacterCounts[0]) this.typeNextCharacter();
      },
    });
  }

  createPlayerCharacter() {
    const playerCenterY = LEE_FEET_Y - LEE_DISPLAY_SIZE * LEE_FOOT_ANCHOR_RATIO;
    this.playerCharacter = new LeeCharacter(this, 165, playerCenterY, LEE_DISPLAY_SIZE)
      .setDepth(0)
      .setAlpha(0);
  }

  createBackground() {
    const source = this.textures.get('changan-street').getSourceImage();
    const containScale = Math.min(WIDTH / source.width, HEIGHT / source.height);
    const coverScale = Math.max(WIDTH / source.width, HEIGHT / source.height);

    // A dimmed copy fills the narrow letterbox edges; the full, undistorted
    // foreground image remains visible above it, including the recruitment notice.
    this.add.image(WIDTH / 2, HEIGHT / 2, 'changan-street')
      .setDisplaySize(source.width * coverScale, source.height * coverScale)
      .setTint(0x71685b)
      .setAlpha(0.42)
      .setDepth(-10);

    this.add.image(WIDTH / 2, HEIGHT / 2, 'changan-street')
      .setDisplaySize(source.width * containScale, source.height * containScale)
      .setDepth(-9);

    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x15110d, 0.12)
      .setDepth(-8);
  }

  createStoryPanel() {
    const panel = this.add.container(615, 352).setAlpha(0).setDepth(2);
    const frame = createParchmentPanel(this, -255, -75, 510, 150);

    const textStyle = gameTextStyle(34, {
      color: PARCHMENT_INK,
      align: 'left',
    });

    this.storyLines = this.lines.map((characters, index) => {
      const completeLine = characters.join('');
      const measure = gameText(this, 0, 0, completeLine, textStyle).setVisible(false);
      const lineWidth = measure.width;
      measure.destroy();

      const y = (index - 0.5) * 48;
      return gameText(this, -lineWidth / 2, y, '', textStyle)
        .setOrigin(0, 0.5)
        .setVisible(false);
    });

    panel.add([frame, ...this.storyLines]);
    this.storyPanel = panel;
  }

  createChoiceButtons() {
    this.choiceButtons = [
      this.createChoiceButton(554, 486, '是', () => this.beginRecruitmentTransformation()),
      this.createChoiceButton(676, 486, '否', () => {
        this.isLeaving = true;
        this.choiceButtons.forEach(button => button.disableInteractive());
        fadeToResults(this, 'unrest');
      }),
    ];
  }

  createChoiceButton(x, y, label, onSelect) {
    const button = this.add.container(x, y).setSize(104, 60).setAlpha(0).setDepth(3);
    const background = createParchmentPanel(this, -52, -30, 104, 60);

    const text = gameText(this, 0, 0, label, gameTextStyle(27, {
      color: PARCHMENT_INK,
    })).setOrigin(0.5);
    button.add([background, text]);
    button.setInteractive({ useHandCursor: true }).disableInteractive();

    button.on('pointerover', () => {
      setParchmentHover(background, true);
      this.tweens.add({ targets: button, scale: 1.045, duration: 130, ease: 'Sine.easeOut' });
    });
    button.on('pointerout', () => {
      setParchmentHover(background, false);
      this.tweens.add({ targets: button, scale: 1, duration: 130, ease: 'Sine.easeOut' });
    });
    button.on('pointerdown', () => {
      this.tweens.add({ targets: button, scale: 0.96, duration: 70, ease: 'Sine.easeOut' });
    });
    button.on('pointerup', () => {
      this.tweens.add({ targets: button, scale: 1.045, duration: 90, ease: 'Sine.easeOut' });
      if (!this.isTransforming && !this.isLeaving) onSelect();
    });

    return button;
  }

  advanceRecruitment() {
    this.typingEvent?.remove(false);
    const line = this.activeLineIndex;
    const characters = this.lines[line];
    if (this.visibleCharacterCounts[line] < characters.length) {
      this.visibleCharacterCounts[line] = characters.length;
      this.storyLines[line].setText(characters.join('')).setVisible(true);
      this.typeNextCharacter();
    } else if (line === 0) {
      this.activeLineIndex = 1;
      this.typeNextCharacter();
    } else {
      this.showChoiceButtons();
    }
  }

  typeNextCharacter() {
    const characters = this.lines[this.activeLineIndex];
    const visibleCount = this.visibleCharacterCounts[this.activeLineIndex];

    if (visibleCount >= characters.length) {
      if (this.activeLineIndex === 0) {
        this.typingEvent = this.time.delayedCall(1000, () => {
          this.activeLineIndex = 1;
          this.typeNextCharacter();
        });
      } else {
        this.typingEvent = this.time.delayedCall(500, () => this.showChoiceButtons());
      }
      return;
    }

    this.visibleCharacterCounts[this.activeLineIndex] += 1;
    this.storyLines[this.activeLineIndex]
      .setText(characters.slice(0, this.visibleCharacterCounts[this.activeLineIndex]).join(''))
      .setVisible(true);

    const currentCharacter = characters[this.visibleCharacterCounts[this.activeLineIndex] - 1];
    const delay = PUNCTUATION.has(currentCharacter) ? 300 : 110;
    this.typingEvent = this.time.delayedCall(delay, () => this.typeNextCharacter());
  }

  showChoiceButtons() {
    checkpoint(this, { step: 'choice' });
    this.navigation.advance = null;
    this.choiceButtons.forEach((button, index) => {
      this.tweens.add({
        targets: button,
        alpha: 1,
        duration: 350,
        delay: index * 70,
        ease: 'Sine.easeOut',
        onComplete: () => button.setInteractive({ useHandCursor: true }),
      });
    });
  }

  beginRecruitmentTransformation() {
    if (this.isTransforming || this.isLeaving) return;
    this.isTransforming = true;
    warmNext(this, 'OpeningWar');
    checkpoint(this, { step: 'enlist' });
    this.choiceButtons.forEach((button) => button.disableInteractive());

    this.tweens.add({
      targets: this.choiceButtons,
      alpha: 0,
      duration: 280,
      ease: 'Sine.easeInOut',
      onComplete: async () => {
        await playRecruitmentTransformation(this, this.playerCharacter);
        advanceAfter(this, this.navigation, 3000, () => this.fadeIntoOpeningWar());
      },
    });
  }

  fadeIntoOpeningWar() {
    if (this.isLeaving) return;
    this.isLeaving = true;
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('OpeningWar'));
    this.cameras.main.fadeOut(900, 0, 0, 0);
  }
}
