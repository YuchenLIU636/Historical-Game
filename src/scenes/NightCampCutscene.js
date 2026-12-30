import Phaser from 'phaser';
import { checkpoint, resumePoint } from '../progress.js';
import { createDialogueLetter, DIALOGUE_INK } from '../ui/dialogueLetter.js';
import { gameTextStyle } from '../ui/gameFont.js';
import { prepareTypewriterRows } from '../ui/typewriterRows.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { advanceAfter, useYanmenNavigation } from './YanmenNavigation.js';

const WIDTH = 1280;
const HEIGHT = 720;
const NIGHT_SOURCE_SIZE = 1024;
const NIGHT_FINAL_SCALE = 1.2;
const FINAL_CAMERA_Y = NIGHT_SOURCE_SIZE * NIGHT_FINAL_SCALE - HEIGHT;
const DAY_NIGHT_CROSSFADE_DURATION = 4200;
const NIGHT_UPPER_HOLD_DURATION = 3350;
const TYPEWRITER_PUNCTUATION_DELAY = 230;
const DIALOGUE_GAP = 1000;
const DIALOGUE_FADE_DURATION = 250;
const PAUSE_AFTER_FINAL_DIALOGUE = 1600;
const DIALOGUE_STYLE = gameTextStyle(23, {
  color: DIALOGUE_INK,
  lineSpacing: 2,
  wordWrap: { width: 400, useAdvancedWrap: true },
});
const DIALOGUES = [
  '這白天旌旗蔽日，晚上擂鼓隆隆，',
  '難道隋的援兵到了？',
  '敵方大軍都來了，\n我們趕緊撤退吧！',
];
const SPEAKER_POSITIONS = [
  { imageX: 170, imageY: 720, bubbleX: 260, bubbleScreenY: 280 },
  { imageX: 170, imageY: 720, bubbleX: 260, bubbleScreenY: 280 },
  { imageX: 840, imageY: 720, bubbleX: 1000, bubbleScreenY: 280 },
];

export default class NightCampCutscene extends Phaser.Scene {
  constructor() {
    super('NightCampCutscene');
    this.isTransitioning = false;
    this.dialogueIndex = 0;
    this.isShowingDialogues = false;
    this.isCutsceneComplete = false;
  }

  preload() {
    this.load.image('dayflag', new URL('../../assets/backgrounds/dayflag.jpg', import.meta.url).href);
    this.load.image('night-tujue', new URL('../../assets/backgrounds/NightTujue.jpg', import.meta.url).href);
  }

  create() {
    this.isTransitioning = false;
    this.dialogueIndex = 0;
    this.navigation = useYanmenNavigation(this);
    this.isShowingDialogues = false;
    this.isCutsceneComplete = false;
    this.cameras.main.setBackgroundColor('#091019');
    this.cameras.main.setScroll(0, 0);

    const daySource = this.textures.get('dayflag').getSourceImage();
    const dayScale = Math.max(WIDTH / daySource.width, HEIGHT / daySource.height);
    const saved = resumePoint(this);
    this.cameras.main.fadeIn(600, 0, 0, 0);
    if (saved.step === 'night' || saved.step === 'soldiers') {
      this.isTransitioning = true;
      this.nightImage = this.createNightImage(dayScale * daySource.width);
      if (saved.step === 'soldiers') {
        this.nightImage.setScale(NIGHT_FINAL_SCALE);
        this.cameras.main.scrollY = FINAL_CAMERA_Y;
        const line = Number.isInteger(saved.dialogue) && DIALOGUES[saved.dialogue] ? saved.dialogue : 0;
        return this.showDialogue(line);
      }
      return this.holdNightView();
    }
    this.dayImage = this.add.image(WIDTH / 2, HEIGHT / 2, 'dayflag')
      .setDisplaySize(daySource.width * dayScale, daySource.height * dayScale)
      .setDepth(0);

    advanceAfter(this, this.navigation, 3700, () => this.startDayNightCrossfade(daySource, dayScale));
  }

  createNightImage(displayWidth) {
    const image = this.add.image(WIDTH / 2, 0, 'night-tujue').setOrigin(0.5, 0);
    return image.setScale(displayWidth / image.width).setDepth(1);
  }

  startDayNightCrossfade(daySource, dayScale) {
    if (this.isTransitioning) return;
    this.isTransitioning = true;

    this.cameras.main.setScroll(0, 0);
    this.nightImage = this.createNightImage(dayScale * daySource.width).setAlpha(0);

    this.dayNightMix = { value: 0 };

    const blend = this.tweens.add({
      targets: this.dayNightMix,
      value: 1,
      duration: DAY_NIGHT_CROSSFADE_DURATION,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        // NIGHT's rising alpha naturally reduces DAY's visible contribution without fading to black.
        this.nightImage.setAlpha(this.dayNightMix.value);
      },
      onComplete: () => {
        this.nightImage
          .setAlpha(1)
          .setBlendMode(Phaser.BlendModes.NORMAL);
        this.dayImage.destroy();
        this.dayImage = null;
        this.holdNightView();
      },
    });
    this.navigation.advance = () => blend.complete();
  }

  holdNightView() {
    checkpoint(this, { step: 'night' });
    advanceAfter(this, this.navigation, NIGHT_UPPER_HOLD_DURATION, () => this.panDownToSoldiers());
  }

  panDownToSoldiers() {
    if (this.isShowingDialogues) return;

    const scale = this.tweens.add({
      targets: this.nightImage,
      scale: NIGHT_FINAL_SCALE,
      duration: 4300,
      ease: 'Sine.easeInOut',
    });
    const pan = this.tweens.add({
      targets: this.cameras.main,
      scrollY: FINAL_CAMERA_Y,
      duration: 4300,
      ease: 'Sine.easeInOut',
      onComplete: () => this.showDialogue(0),
    });
    this.navigation.advance = () => {
      scale.stop();
      this.nightImage.setScale(NIGHT_FINAL_SCALE);
      this.cameras.main.scrollY = FINAL_CAMERA_Y;
      pan.complete();
    };
  }

  showDialogue(index) {
    if (this.isCutsceneComplete) return;
    checkpoint(this, { step: 'soldiers', dialogue: index });
    this.dialogueIndex = index;
    const speaker = SPEAKER_POSITIONS[index];
    const bubbleScreenY = speaker.bubbleScreenY;
    const bubbleWorldY = bubbleScreenY + FINAL_CAMERA_Y;
    const speakerWorldX = (WIDTH - NIGHT_SOURCE_SIZE * NIGHT_FINAL_SCALE) / 2
      + speaker.imageX * NIGHT_FINAL_SCALE;
    const speakerScreenY = speaker.imageY * NIGHT_FINAL_SCALE - FINAL_CAMERA_Y;
    const bubble = this.add.container(speaker.bubbleX, bubbleWorldY)
      .setAlpha(0)
      .setDepth(5);
    const bubbleWidth = 440;
    const bubbleHeight = 120;
    const tailX = Phaser.Math.Clamp(speakerWorldX - speaker.bubbleX, -150, 150);
    const tailTipY = Phaser.Math.Clamp(speakerScreenY - bubbleScreenY, 78, 155);
    const frame = createDialogueLetter(this, {
      x: -bubbleWidth / 2, y: -bubbleHeight / 2, width: bubbleWidth, height: bubbleHeight,
      tail: { tipX: tailX, tipY: tailTipY, halfWidth: 17, lean: tailX < 0 ? -1 : 1 },
    });

    const rows = prepareTypewriterRows(this, DIALOGUES[index].split('\n'), DIALOGUE_STYLE);
    rows.centerAt(0, -3);
    bubble.add([frame, ...rows.labels]);
    this.activeDialogueBubble = bubble;
    this.isShowingDialogues = true;

    this.tweens.add({
      targets: bubble,
      alpha: 1,
      duration: 350,
      ease: 'Sine.easeOut',
    });
    this.navigation.advance = typeAdviceLine(this, DIALOGUES[index], rows.reveal, () => {
      const last = index === DIALOGUES.length - 1;
      const pause = last ? PAUSE_AFTER_FINAL_DIALOGUE : DIALOGUE_GAP;
      advanceAfter(this, this.navigation, TYPEWRITER_PUNCTUATION_DELAY + pause,
        () => last ? this.onCutsceneComplete() : this.fadeOutDialogueThenShowNext());
    }, 350);
  }

  fadeOutDialogueThenShowNext() {
    const previousBubble = this.activeDialogueBubble;
    if (!previousBubble || this.isCutsceneComplete) return;

    this.tweens.add({
      targets: previousBubble,
      alpha: 0,
      duration: DIALOGUE_FADE_DURATION,
      ease: 'Sine.easeIn',
      onComplete: () => {
        previousBubble.destroy();
        this.activeDialogueBubble = null;
        this.showDialogue(this.dialogueIndex + 1);
      },
    });
  }

  onCutsceneComplete() {
    this.isCutsceneComplete = true;
    this.isShowingDialogues = false;
    this.events.emit('cutscenecomplete');
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Battle1'));
    this.cameras.main.fadeOut(700, 0, 0, 0);
  }
}
