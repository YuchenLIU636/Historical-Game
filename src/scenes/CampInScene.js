import Phaser from 'phaser';
import { checkpoint, resumePoint, trackPosition } from '../progress.js';
import { createDialogueLetter, DIALOGUE_INK } from '../ui/dialogueLetter.js';
import { createApproachHint } from '../ui/approachHint.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { preloadParchment, createParchmentPanel, PARCHMENT_INK } from '../ui/parchment.js';
import { createBlurredBackdrop } from '../utils/createBlurredBackdrop.js';
import CampLee, { preloadCampLeeAssets } from '../characters/CampLee.js';
import { inspectCharacterImage } from '../characters/campCharacterTextures.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { label } from './battleHudElements.js';
import { advanceAfter, useYanmenNavigation } from './YanmenNavigation.js';

const WIDTH = 1280;
const HEIGHT = 720;
// Coordinates refer to the original 1024 x 576 tent illustration.
const LEE_FEET = { x: 225, y: 485 };
const GENERAL_FEET = { x: 750, y: 485 };
const INTERIOR_CHARACTER_SCALE = 1.5;
const GENERAL_VISIBLE_HEIGHT = 220 * INTERIOR_CHARACTER_SCALE;
const HINT_LINES = ['提示：請走到雲定興', '將軍面前進行交談'];
const ADVICE_PROMPT = '點擊／空格給將軍獻策';

export default class CampInScene extends Phaser.Scene {
  constructor() {
    super('CampInScene');
  }

  preload() {
    preloadParchment(this);
    preloadCampLeeAssets(this);
    if (!this.textures.exists('camp-interior-general-yun')) {
      this.load.image(
        'camp-interior-general-yun',
        new URL('../../assets/YunSoldier/YunDingxing/GeneralYun.png', import.meta.url).href,
      );
    }
    if (!this.textures.exists('yun-camp-interior')) {
      this.load.image(
        'yun-camp-interior',
        new URL('../../assets/backgrounds/YunCampIn.jpg', import.meta.url).href,
      );
    }
  }

  create() {
    this.campPhase = 'exploring';
    this.advicePrompt = null;
    this.adviceBackdrop = null;
    this.cameras.main.setBackgroundColor('#080a0e').setZoom(1).setScroll(0, 0);
    const source = this.textures.get('yun-camp-interior').getSourceImage();
    const scale = Math.min(WIDTH / source.width, HEIGHT / source.height);
    this.add.image(WIDTH / 2, HEIGHT / 2, 'yun-camp-interior').setScale(scale);
    const sourcePoint = (x, y) => ({
      x: (WIDTH - source.width * scale) / 2 + x * scale,
      y: (HEIGHT - source.height * scale) / 2 + y * scale,
    });

    const generalSource = this.textures.get('camp-interior-general-yun').getSourceImage();
    const generalMetrics = inspectCharacterImage(generalSource);
    const generalFeet = sourcePoint(GENERAL_FEET.x, GENERAL_FEET.y);
    this.generalSprite = this.add.image(generalFeet.x, generalFeet.y, 'camp-interior-general-yun')
      .setOrigin(
        (generalMetrics.bounds.left + generalMetrics.bounds.right) / 2 / generalMetrics.width,
        generalMetrics.bounds.bottom / generalMetrics.height,
      )
      .setScale(GENERAL_VISIBLE_HEIGHT / generalMetrics.visibleHeight)
      .setDepth(1 + generalFeet.y / HEIGHT);

    const leeFeet = sourcePoint(LEE_FEET.x, LEE_FEET.y);
    const floorLeftTop = sourcePoint(180, 390);
    const floorRightBottom = sourcePoint(820, 554);
    const tableLeftTop = sourcePoint(350, 265);
    const tableRightBottom = sourcePoint(740, 465);
    this.player = new CampLee(this, {
      ...leeFeet,
      facing: 'right',
      sizeMultiplier: INTERIOR_CHARACTER_SCALE,
      lightingReferenceKey: 'camp-interior-general-yun',
      bounds: {
        minX: floorLeftTop.x, maxX: floorRightBottom.x,
        minY: floorLeftTop.y, maxY: floorRightBottom.y,
      },
      // A foot-level footprint keeps the player in front of the map table.
      obstacles: [{
        left: tableLeftTop.x, right: tableRightBottom.x,
        top: tableLeftTop.y, bottom: tableRightBottom.y,
      }],
    });
    const { step, x, y, facing } = resumePoint(this);
    const { minX, minY, maxY } = this.player.bounds;
    if (Number.isFinite(x) && x >= minX && x <= WIDTH / 2 &&
        Number.isFinite(y) && y >= minY && y <= maxY && this.player.canStandAt(x, y) &&
        typeof facing === 'string' && Object.hasOwn(this.player.appearances, facing)) {
      this.player.sprite.setPosition(x, y);
      this.player.facing = facing;
      this.player.applyAppearance(this.player.appearances[facing]);
    }
    // The advice overlay must wake this same, fully populated tent on return.
    if (step === 'presenting_advice') {
      this.cameras.main.setAlpha(0);
      return this.launchAdvice();
    }
    if (step === 'general_approval') return this.showGeneralApproval();

    this.navigation = useYanmenNavigation(this);
    this.conversationHint = createApproachHint(this, HINT_LINES);
    if (step === 'advice_prompt') return this.showAdvicePrompt();
    trackPosition(this, () => this.campPhase === 'exploring' ? this.tentPoint() : null);
    this.cameras.main.fadeIn(600, 0, 0, 0);
  }

  tentPoint() {
    const { x, y } = this.player.sprite;
    return { step: this.campPhase, x, y, facing: this.player.facing };
  }

  showAdvicePrompt() {
    if (this.campPhase !== 'exploring') return;
    this.campPhase = 'advice_prompt';
    checkpoint(this, this.tentPoint());
    this.player.stopWalking();
    this.conversationHint.setVisible(false);

    this.adviceBackdrop = createBlurredBackdrop(this, WIDTH, HEIGHT)
      .setDepth(5).setAlpha(0);

    this.adviceShade = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x080a0e)
      .setDepth(6).setAlpha(0);
    this.advicePrompt = this.add.container(WIDTH / 2, HEIGHT / 2)
      .setDepth(7).setAlpha(0);
    const frame = createParchmentPanel(this, -250, -52, 500, 104);
    const text = gameText(this, 0, 0, ADVICE_PROMPT, gameTextStyle(28, {
      color: PARCHMENT_INK,
      align: 'center',
      padding: { top: 4, bottom: 4 },
    })).setResolution(this.game.renderer.type === Phaser.WEBGL ? 3 : 2).setOrigin(0.5);
    this.advicePrompt.add([frame, text]);
    this.tweens.add({ targets: this.adviceBackdrop, alpha: 1, duration: 500, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: this.adviceShade, alpha: 0.16, duration: 500, ease: 'Sine.easeInOut' });
    this.tweens.add({
      targets: this.advicePrompt, alpha: 1, duration: 350, delay: 200, ease: 'Sine.easeOut',
      onStart: () => {
        this.navigation.advance = () => this.beginAdvice();
        this.advicePrompt.setSize(500, 104).setInteractive({ useHandCursor: true });
        this.advicePrompt.once('pointerdown', this.beginAdvice, this);
        this.input.keyboard.on('keydown-SPACE', this.beginAdvice, this);
      },
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard.off('keydown-SPACE', this.beginAdvice, this);
    });
  }

  beginAdvice(event) {
    if (event?.repeat || this.campPhase !== 'advice_prompt') return;
    this.campPhase = 'presenting_advice';
    this.navigation.advance = null;
    this.advicePrompt.disableInteractive();
    this.input.keyboard.off('keydown-SPACE', this.beginAdvice, this);
    const camera = this.cameras.main;
    camera.once('camerafadeoutcomplete', () => {
      for (const layer of [this.advicePrompt, this.adviceShade, this.adviceBackdrop]) {
        this.tweens.killTweensOf(layer);
        layer.destroy();
      }
      this.launchAdvice();
    });
    camera.fadeOut(320);
  }

  launchAdvice() {
    this.campPhase = 'presenting_advice';
    if (resumePoint(this).step !== this.campPhase) checkpoint(this, this.tentPoint());
    this.events.once(Phaser.Scenes.Events.WAKE, this.showGeneralApproval, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.WAKE, this.showGeneralApproval, this);
    });
    this.scene.launch('AdviceScene');
    this.scene.sleep();
  }

  showGeneralApproval() {
    this.navigation = useYanmenNavigation(this);
    this.campPhase = 'general_approval';
    checkpoint(this, this.tentPoint());
    const camera = this.cameras.main.setAlpha(1);
    camera.once('camerafadeincomplete', () => {
      const reply = '此計甚好！';
      const text = label(this, 0, 0, reply, '26px').setName('general-approval-text').setColor(DIALOGUE_INK);
      const halfWidth = text.width / 2 + 20;
      text.setOrigin(0, 0.5).setX(-text.width / 2).setText('');
      const frame = createDialogueLetter(this, {
        x: -halfWidth, y: -27, width: halfWidth * 2, height: 54,
        tail: { tipX: 0, tipY: 42, halfWidth: 11.5, lean: 1 },
      });
      const headY = this.generalSprite.y - GENERAL_VISIBLE_HEIGHT;
      this.add.container(this.generalSprite.x, headY - 49, [frame, text]).setDepth(7);
      this.navigation.advance = typeAdviceLine(this, reply, visible => text.setText(visible), () => {
        advanceAfter(this, this.navigation, 1000, () => {
          camera.once('camerafadeoutcomplete', () => this.scene.start('NightCampCutscene'));
          camera.fadeOut(650);
        });
      });
    });
    camera.fadeIn(400);
  }

  update(_time, delta) {
    if (this.campPhase !== 'exploring') return;
    this.player?.update(delta);
    if (this.player?.sprite.x >= WIDTH / 2) {
      this.player.sprite.x = WIDTH / 2;
      this.showAdvicePrompt();
    }
  }
}
