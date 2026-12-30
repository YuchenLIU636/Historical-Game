import Phaser from 'phaser';
import { checkpoint, resumePoint } from '../progress.js';
import { useYanmenNavigation } from './YanmenNavigation.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { createParchmentPanel, OPENING_PARCHMENT_ALPHA, PARCHMENT_INK, preloadParchment, setParchmentHover } from '../ui/parchment.js';

const WIDTH = 1280;
const HEIGHT = 720;
const STORY_LINES = [
  '大業十一年，隋煬帝楊廣在巡幸北塞時，突厥始畢可汗',
  '率十萬大軍密謀襲擊聖駕。此時十萬大軍圍城於雁門。',
];
const STORY_LINE_CHARACTERS = STORY_LINES.map((line) => Array.from(line));
const STORY = STORY_LINES.join('');
const PUNCTUATION = new Set(['，', '。', '；', '！', '？', '、']);

export default class OpeningWar extends Phaser.Scene {
  constructor() {
    super('OpeningWar');
    this.storyCharacters = Array.from(STORY);
    this.characterIndex = 0;
    this.visibleLineCharacterCounts = STORY_LINES.map(() => 0);
    this.isTyping = true;
    this.typingEvent = null;
    this.enteringLevel = false;
  }

  preload() {
    preloadParchment(this);
    const backgroundUrl = new URL('../../assets/backgrounds/opening-war.jpg', import.meta.url).href;
    this.load.image('opening-war', backgroundUrl);
  }

  create() {
    this.characterIndex = 0;
    this.visibleLineCharacterCounts = STORY_LINES.map(() => 0);
    this.isTyping = true;
    this.typingEvent = null;
    this.enteringLevel = false;

    this.cameras.main.setBackgroundColor('#080a0e');

    this.createBackground();
    this.createStoryPanel();
    this.createEnterButton();
    const navigation = useYanmenNavigation(this);
    navigation.advance = () => {
      if (this.isTyping) return this.showCompleteStory();
      navigation.advance = null;
      this.enterLevel();
    };

    this.cameras.main.fadeIn(1250, 0, 0, 0);
    if (resumePoint(this).step === 'enter') {
      this.storyPanel.setAlpha(1);
      this.showCompleteStory();
      return;
    }
    this.time.delayedCall(450, () => {
      this.tweens.add({
        targets: this.storyPanel,
        alpha: 1,
        duration: 900,
        ease: 'Sine.easeOut',
      });
      this.time.delayedCall(520, () => this.typeNextCharacter());
    });

    this.input.off('pointerdown', this.handleScenePointerDown, this);
    this.input.on('pointerdown', this.handleScenePointerDown, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.off('pointerdown', this.handleScenePointerDown, this);
    });
  }

  createBackground() {
    const background = this.add.image(WIDTH / 2, HEIGHT / 2, 'opening-war');
    const coverScale = Math.max(WIDTH / background.width, HEIGHT / background.height);
    background
      .setDisplaySize(background.width * coverScale, background.height * coverScale)
      .setDepth(-10);

    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x05070b, 0.34).setDepth(-9);

  }

  handleScenePointerDown() {
    if (this.isTyping) this.showCompleteStory();
  }

  createStoryPanel() {
    const panel = this.add.container(WIDTH / 2, 352).setAlpha(0).setDepth(1);
    const frame = createParchmentPanel(this, -510, -132, 1020, 264).setAlpha(OPENING_PARCHMENT_ALPHA);

    const storyStyle = gameTextStyle(34, {
      color: PARCHMENT_INK,
      align: 'left',
    });
    this.storyTextLines = STORY_LINES.map((line, index) => {
      const measure = gameText(this, 0, 0, line, storyStyle).setVisible(false);
      const lineWidth = measure.width;
      measure.destroy();

      const y = (index - (STORY_LINES.length - 1) / 2) * 49;
      return gameText(this, -lineWidth / 2, y, '', storyStyle)
        .setOrigin(0, 0.5)
        .setVisible(false);
    });

    panel.add([frame, ...this.storyTextLines]);
    this.storyPanel = panel;
  }

  createEnterButton() {
    const button = this.add.container(WIDTH / 2, 632).setAlpha(0).setDepth(2);
    const buttonBackground = createParchmentPanel(this, -165, -36, 330, 72);

    const buttonLabel = gameText(this, 0, 0, '點擊進入關卡', gameTextStyle(25, {
      color: PARCHMENT_INK,
      letterSpacing: 2,
    })).setOrigin(0.5);

    button.add([buttonBackground, buttonLabel]);
    const hitArea = this.add.zone(WIDTH / 2, 632, 330, 72).setDepth(3);

    hitArea.on('pointerover', () => {
      setParchmentHover(buttonBackground, true);
      this.tweens.add({ targets: button, scale: 1.035, duration: 140, ease: 'Sine.easeOut' });
    });

    hitArea.on('pointerout', () => {
      setParchmentHover(buttonBackground, false);
      this.tweens.add({ targets: button, scale: 1, duration: 140, ease: 'Sine.easeOut' });
    });

    hitArea.on('pointerdown', () => {
      this.tweens.add({ targets: button, scale: 0.98, duration: 80, ease: 'Sine.easeOut' });
    });
    hitArea.on('pointerup', () => this.enterLevel());
    this.enterButton = button;
    this.enterButtonHitArea = hitArea;
  }

  typeNextCharacter() {
    if (!this.isTyping) return;
    if (this.characterIndex >= this.storyCharacters.length) {
      this.finishTyping();
      return;
    }

    this.characterIndex += 1;
    this.updateStoryPrefix();
    const currentCharacter = this.storyCharacters[this.characterIndex - 1];
    const finishedFirstLine = this.characterIndex === STORY_LINE_CHARACTERS[0].length;
    const pause = finishedFirstLine
      ? 650
      : PUNCTUATION.has(currentCharacter) ? 320 : 95;
    this.typingEvent = this.time.delayedCall(pause, () => this.typeNextCharacter());
  }

  showCompleteStory() {
    if (!this.isTyping) return;

    if (this.typingEvent) {
      this.typingEvent.remove(false);
      this.typingEvent = null;
    }
    this.characterIndex = this.storyCharacters.length;
    this.updateStoryPrefix();
    this.finishTyping();
  }

  updateStoryPrefix() {
    let charactersRemaining = this.characterIndex;

    STORY_LINE_CHARACTERS.forEach((lineCharacters, lineIndex) => {
      const visibleCount = Math.min(charactersRemaining, lineCharacters.length);
      if (visibleCount !== this.visibleLineCharacterCounts[lineIndex]) {
        this.storyTextLines[lineIndex].setText(lineCharacters.slice(0, visibleCount).join(''));
        this.visibleLineCharacterCounts[lineIndex] = visibleCount;
      }
      this.storyTextLines[lineIndex].setVisible(visibleCount > 0);
      charactersRemaining -= lineCharacters.length;
    });
  }

  finishTyping() {
    if (!this.isTyping) return;
    checkpoint(this, { step: 'enter' });
    this.isTyping = false;
    this.typingEvent = null;
    this.tweens.add({
      targets: this.enterButton,
      alpha: 1,
      duration: 750,
      ease: 'Sine.easeOut',
      onComplete: () => {
        if (!this.enteringLevel) {
          this.enterButtonHitArea.setInteractive({ useHandCursor: true });
        }
      },
    });
  }

  enterLevel() {
    if (this.enteringLevel || this.isTyping) return;
    this.enteringLevel = true;
    this.enterButtonHitArea.disableInteractive();
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Level1'));
    this.cameras.main.fadeOut(700, 0, 0, 0);
  }
}
