import Phaser from 'phaser';
import { checkpoint, resumePoint, trackPosition } from '../progress.js';
import { playCampReflectionTransition } from '../effects/adviceVignette.js';
import { showCampReflectionVerse } from './campReflectionVerse.js';
import { createDialogueLetter, DIALOGUE_INK } from '../ui/dialogueLetter.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { prepareTypewriterRows } from '../ui/typewriterRows.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { advanceAfter, useYanmenNavigation } from './YanmenNavigation.js';
import { preloadParchment, createParchmentPanel, setParchmentHover, PARCHMENT_INK } from '../ui/parchment.js';
import { inspectCharacterImage } from '../characters/campCharacterTextures.js';
import { preloadCampLeeAssets, prepareCampLee, SOLDIER_DISPLAY_SIZE,
  LEE_MOVE_SPEED, WALK_FRAME_DURATION } from '../characters/CampLee.js';

const WIDTH = 1280;
const HEIGHT = 720;
const YUN_MAP_VISIBLE_HEIGHT = 220;
const YUN_MAP_FOOT = { x: 1215, y: 730 };
const YUN_NAMEPLATE = 'yun-dingxing-sandalwood';
const REFLECTION_PORTRAIT = 'camp-lee-idea-2';
const ONE_CENTIMETER_CSS_PIXELS = 96 / 2.54;
const LEFT_SOLDIER_VISIBLE_RIGHT_RATIO = 654 / 1080;
const RIGHT_SOLDIER_VISIBLE_LEFT_RATIO = 432 / 1080;
const TARGET_REACH_RADIUS = 26;
const TARGET_BLACKOUT_DURATION = 400;
const CLOSEUP_START_ZOOM = 1.08;
const CLOSEUP_TARGET_ZOOM = 1.8;
const CLOSEUP_ZOOM_DURATION = 1200;
const CLOSEUP_FADE_IN_DURATION = 350;
const CLOSEUP_LEE_SCALE = 1.12;
const CLOSEUP_DIALOGUE_START_DELAY = 500;
const CLOSEUP_DIALOGUE_GAP = 1000 + 230; // Includes the final punctuation beat.
const CLOSEUP_DIALOGUE_FADE_DURATION = 250;
const OVERVIEW_FADE_IN_DURATION = 600;
const REFLECTION_PULLBACK_MS = 1100;
const REFLECTION_TRANSITION_MS = 3200;
const TENT_ENTRY_PROMPT_DELAY = 500;
const CLOSEUP_DIALOGUES = [
  { speaker: 'left', text: '聽說了嗎，現在聖上\n正被圍困在雁門城內。' },
  { speaker: 'right', text: '對啊，目前只有我們，\n其他援軍還沒到呢。' },
  { speaker: 'left', text: '哎，也不知道現在將軍\n想到破解之策了沒有。' },
  { speaker: 'left', text: '這次恐怕凶多吉少咯。' },
  { speaker: 'right', text: '嘖，別說這些晦氣話。' },
];


function addWhisperBubble(scene, x, y) {
  const bubble = scene.add.container(x, y).setDepth(5);
  const frame = createDialogueLetter(scene, {
    x: -62, y: -24, width: 124, height: 48,
    tail: { tipX: -10, tipY: 44, halfWidth: 11, lean: -1 },
  });

  const text = gameText(scene, 0, -2, '......', gameTextStyle(22, {
    color: DIALOGUE_INK,
    align: 'center',
  })).setOrigin(0.5);
  bubble.add([frame, text]);
  return bubble;
}

function makeYunTargetPinTexture(scene, sourceKey, outputKey) {
  if (scene.textures.exists(outputKey)) return;

  const source = scene.textures.get(sourceKey).getSourceImage();
  const crop = { x: 180, y: 120, width: 1200, height: 1320 };
  const texture = scene.textures.createCanvas(outputKey, crop.width, crop.height);
  const context = texture.getContext();

  context.save();
  context.beginPath();
  context.moveTo(541, 60);
  context.bezierCurveTo(265, 60, 100, 245, 100, 455);
  context.bezierCurveTo(100, 670, 340, 1040, 541, 1235);
  context.bezierCurveTo(742, 1040, 982, 670, 982, 455);
  context.bezierCurveTo(982, 245, 817, 60, 541, 60);
  context.closePath();
  context.clip();
  context.drawImage(
    source,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    crop.width,
    crop.height,
  );
  context.restore();

  const imageData = context.getImageData(0, 0, crop.width, crop.height);
  const pixels = imageData.data;
  const queue = new Uint32Array(crop.width * crop.height);
  let queueRead = 0;
  let queueWrite = 0;
  const isWhiteBackgroundPixel = (pixelIndex) => {
    const offset = pixelIndex * 4;
    const red = pixels[offset];
    const green = pixels[offset + 1];
    const blue = pixels[offset + 2];
    return pixels[offset + 3] > 0
      && Math.min(red, green, blue) >= 240
      && Math.max(red, green, blue) - Math.min(red, green, blue) <= 24;
  };
  const addWhitePixel = (pixelIndex) => {
    if (!isWhiteBackgroundPixel(pixelIndex)) return;
    pixels[pixelIndex * 4 + 3] = 0;
    queue[queueWrite] = pixelIndex;
    queueWrite += 1;
  };

  for (let y = 1; y < crop.height - 1; y += 1) {
    for (let x = 1; x < crop.width - 1; x += 1) {
      const pixelIndex = y * crop.width + x;
      const offset = pixelIndex * 4;
      if (pixels[offset + 3] === 0 || !isWhiteBackgroundPixel(pixelIndex)) continue;
      if (
        pixels[offset - 4 + 3] === 0
        || pixels[offset + 4 + 3] === 0
        || pixels[offset - crop.width * 4 + 3] === 0
        || pixels[offset + crop.width * 4 + 3] === 0
      ) {
        addWhitePixel(pixelIndex);
      }
    }
  }

  while (queueRead < queueWrite) {
    const pixelIndex = queue[queueRead];
    queueRead += 1;
    const x = pixelIndex % crop.width;
    const y = (pixelIndex / crop.width) | 0;
    if (x > 0) addWhitePixel(pixelIndex - 1);
    if (x < crop.width - 1) addWhitePixel(pixelIndex + 1);
    if (y > 0) addWhitePixel(pixelIndex - crop.width);
    if (y < crop.height - 1) addWhitePixel(pixelIndex + crop.width);
  }

  context.putImageData(imageData, 0, 0);
  texture.refresh();
}

function addTargetMarkerAndPrompt(scene, target, pinTextureKey) {
  const labelWidth = 196;
  const labelHeight = 40;
  const labelX = target.x + 132;
  const labelY = target.y + 5;
  const arrowStart = {
    x: labelX - labelWidth / 2,
    y: labelY,
  };
  const angle = Math.atan2(target.y - arrowStart.y, target.x - arrowStart.x);
  const arrowLength = 9;
  const arrow = scene.add.graphics().setDepth(5.5);
  const promptObjects = [arrow];
  arrow.lineStyle(2, 0xc9574d, 0.95);
  arrow.beginPath();
  arrow.moveTo(arrowStart.x, arrowStart.y);
  arrow.lineTo(target.x, target.y);
  arrow.moveTo(
    target.x - arrowLength * Math.cos(angle - 0.58),
    target.y - arrowLength * Math.sin(angle - 0.58),
  );
  arrow.lineTo(target.x, target.y);
  arrow.lineTo(
    target.x - arrowLength * Math.cos(angle + 0.58),
    target.y - arrowLength * Math.sin(angle + 0.58),
  );
  arrow.strokePath();

  const marker = scene.add.graphics().setDepth(6);
  promptObjects.push(marker);
  marker.lineStyle(2, 0xff766c, 0.95);
  marker.strokeCircle(target.x, target.y, 9);
  marker.fillStyle(0xd84038, 1);
  marker.fillCircle(target.x, target.y, 4);
  marker.lineStyle(2, 0xe85b51, 0.95);
  marker.beginPath();
  marker.moveTo(target.x - 14, target.y);
  marker.lineTo(target.x - 11, target.y);
  marker.moveTo(target.x + 11, target.y);
  marker.lineTo(target.x + 14, target.y);
  marker.moveTo(target.x, target.y - 14);
  marker.lineTo(target.x, target.y - 11);
  marker.moveTo(target.x, target.y + 11);
  marker.lineTo(target.x, target.y + 14);
  marker.strokePath();

  const pin = scene.add.image(target.x, target.y - 12, pinTextureKey)
    .setOrigin(541 / 1200, 1235 / 1320)
    .setDisplaySize(56, 62)
    .setDepth(6.2);
  promptObjects.push(pin);
  scene.tweens.add({
    targets: pin,
    y: target.y - 20,
    duration: 1500,
    ease: 'Sine.easeInOut',
    yoyo: true,
    repeat: -1,
  });

  const label = createParchmentPanel(scene,
    labelX - labelWidth / 2, labelY - labelHeight / 2, labelWidth, labelHeight).setDepth(6);
  promptObjects.push(label);

  const promptText = gameText(scene, labelX, labelY, '請走到目標點位', gameTextStyle(16, {
    color: PARCHMENT_INK,
    align: 'center',
  })).setOrigin(0.5).setDepth(7);
  promptObjects.push(promptText);
  return { pin, promptObjects };
}

export default class CampOutIntro extends Phaser.Scene {
  constructor(enterPreview) {
    super('CampOutIntro');
    this.enterPreview = enterPreview;
  }

  preload() {
    preloadParchment(this);
    if (!this.textures.exists(REFLECTION_PORTRAIT)) {
      this.load.image(REFLECTION_PORTRAIT, new URL('../../assets/Lee/LeeEmoji/LeeIdea2.png', import.meta.url).href);
    }
    if (!this.textures.exists(YUN_NAMEPLATE)) {
      this.load.image(YUN_NAMEPLATE, new URL('../../assets/ui/yun-dingxing-sandalwood.png', import.meta.url).href);
    }
    if (!this.textures.exists('camp-out-intro-background')) {
      this.load.image(
        'camp-out-intro-background',
        new URL('../../assets/backgrounds/YunCampOut.jpg', import.meta.url).href,
      );
    }
    preloadCampLeeAssets(this);
    if (!this.textures.exists('camp-out-intro-yun-target')) {
      this.load.image(
        'camp-out-intro-yun-target',
        new URL('../../assets/YunSoldier/YunTarget.png', import.meta.url).href,
      );
    }
    if (!this.textures.exists('camp-out-intro-yun-map')) {
      this.load.image(
        'camp-out-intro-yun-map',
        new URL('../../assets/YunSoldier/YunDingxing/YunBack-transparent.png', import.meta.url).href,
      );
    }
  }

  create(data) {
    this.navigation = useYanmenNavigation(this);
    this.cameras.main.setBackgroundColor('#080a0e');
    this.cameras.main.setScroll(0, 0);
    this.cameras.main.setZoom(1);

    const background = this.textures.get('camp-out-intro-background').getSourceImage();
    this.backgroundScale = Math.min(WIDTH / background.width, HEIGHT / background.height);
    this.backgroundOffset = {
      x: (WIDTH - background.width * this.backgroundScale) / 2,
      y: (HEIGHT - background.height * this.backgroundScale) / 2,
    };

    this.add.image(WIDTH / 2, HEIGHT / 2, 'camp-out-intro-background')
      .setDisplaySize(background.width * this.backgroundScale, background.height * this.backgroundScale)
      .setDepth(0);

    const leeSetup = prepareCampLee(this);
    this.leeAppearances = leeSetup.appearances;
    this.leeMovementBounds = leeSetup.movementBounds;
    makeYunTargetPinTexture(this, 'camp-out-intro-yun-target', 'camp-out-intro-yun-target-pin');

    // The map tent is on the right. These feet flank the first neighboring blue tent to its left.
    const leftGuardFoot = this.sourcePoint(535, 385);
    const rightGuardGround = this.sourcePoint(860, 385);
    const canvasScale = this.game.canvas.getBoundingClientRect().width / WIDTH;
    const oneCentimeterInGamePixels = ONE_CENTIMETER_CSS_PIXELS / canvasScale;
    const leftSilhouetteRightOffset = (LEFT_SOLDIER_VISIBLE_RIGHT_RATIO - 0.5) * SOLDIER_DISPLAY_SIZE;
    const rightSilhouetteLeftOffset = (RIGHT_SOLDIER_VISIBLE_LEFT_RATIO - 0.5) * SOLDIER_DISPLAY_SIZE;
    const rightGuardFoot = {
      x: leftGuardFoot.x
        + oneCentimeterInGamePixels
        + leftSilhouetteRightOffset
        - rightSilhouetteLeftOffset,
      y: rightGuardGround.y,
    };
    this.guardFeet = { left: leftGuardFoot, right: rightGuardFoot };
    this.add.image(leftGuardFoot.x, leftGuardFoot.y, 'camp-out-intro-yun-left-cutout')
      .setOrigin(0.5, 0.90)
      .setDisplaySize(SOLDIER_DISPLAY_SIZE, SOLDIER_DISPLAY_SIZE)
      .setDepth(this.depthForFoot(leftGuardFoot.y));
    this.add.image(rightGuardFoot.x, rightGuardFoot.y, 'camp-out-intro-yun-right-cutout')
      .setOrigin(0.5, 0.90)
      .setDisplaySize(SOLDIER_DISPLAY_SIZE, SOLDIER_DISPLAY_SIZE)
      .setDepth(this.depthForFoot(rightGuardFoot.y));

    // Stand at the map table's front-right corner. YunBack faces left and
    // slightly away from the viewer, towards the visible map on his left.
    // This cutout already has night lighting and a face matched to LeeNight.
    // Whole-image normalization would brighten the side-face again.
    const yunMapMetrics = inspectCharacterImage(
      this.textures.get('camp-out-intro-yun-map').getSourceImage(),
    );
    const yunMapFoot = this.sourcePoint(YUN_MAP_FOOT.x, YUN_MAP_FOOT.y);
    const yunMapScale = YUN_MAP_VISIBLE_HEIGHT / yunMapMetrics.visibleHeight;
    this.yunMapSprite = this.add.image(yunMapFoot.x, yunMapFoot.y, 'camp-out-intro-yun-map')
      .setOrigin(
        (yunMapMetrics.bounds.left + yunMapMetrics.bounds.right) / 2 / yunMapMetrics.width,
        yunMapMetrics.bounds.bottom / yunMapMetrics.height,
      )
      .setScale(yunMapScale)
      .setDepth(this.depthForFoot(yunMapFoot.y));

    const guardsHeadTopY = Math.min(leftGuardFoot.y, rightGuardFoot.y)
      - SOLDIER_DISPLAY_SIZE * 0.90
      + SOLDIER_DISPLAY_SIZE * 0.04;
    this.whisperBubble = addWhisperBubble(
      this,
      (leftGuardFoot.x + rightGuardFoot.x) / 2,
      guardsHeadTopY - 52,
    );
    const targetPosition = {
      x: (leftGuardFoot.x + rightGuardFoot.x) / 2,
      y: (leftGuardFoot.y + rightGuardFoot.y) / 2 + oneCentimeterInGamePixels * 0.5 - 20,
    };
    this.targetPosition = targetPosition;
    const targetPrompt = addTargetMarkerAndPrompt(
      this,
      targetPosition,
      'camp-out-intro-yun-target-pin',
    );
    this.targetPin = targetPrompt.pin;
    this.targetPromptObjects = targetPrompt.promptObjects;

    const leeFoot = this.sourcePoint(250, 720);
    // Keep the old illustration's visible center and ground contact while
    // changing from its padded-canvas anchor to a consistent feet anchor.
    leeFoot.x += 390 * (this.leeAppearances.down.originX - 0.5);
    leeFoot.y += 390 * (this.leeAppearances.down.originY - 0.94);
    this.leeSprite = this.add.image(leeFoot.x, leeFoot.y, this.leeAppearances.down.textureKey)
      .setOrigin(this.leeAppearances.down.originX, this.leeAppearances.down.originY)
      .setDisplaySize(this.leeAppearances.down.displayWidth, this.leeAppearances.down.displayHeight)
      .setDepth(this.depthForFoot(leeFoot.y));
    this.leeFacing = 'down';
    this.leeIsWalking = false;
    this.leeWalkElapsed = 0;
    this.leeWalkFrameIndex = 0;
    this.isMovementLocked = false;
    this.closeupDialogueIndex = 0;
    this.activeCloseupDialogue = null;
    this.campPhase = 'exploring';
    this.leeOverviewState = null;
    this.yunThoughtBubble = null;
    this.tentEntryButton = null;
    this.input.keyboard.enabled = true;
    this.moveKeys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    });
    this.input.keyboard.addCapture(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.input.keyboard.on('keydown-SPACE', this.handleTentSpace, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard.off('keydown-SPACE', this.handleTentSpace, this);
      this.input.keyboard.removeCapture(Phaser.Input.Keyboard.KeyCodes.SPACE);
    });

    if (import.meta.env.DEV && this.enterPreview) {
      const enter = this.enterPreview;
      this.enterPreview = null;
      enter(this);
      return;
    }
    const { step, x, y, facing, dialogue } = resumePoint(this);
    const { minX, maxX, minY, maxY } = this.leeMovementBounds;
    if (Number.isFinite(x) && x >= minX && x <= maxX &&
        Number.isFinite(y) && y >= minY && y <= maxY &&
        typeof facing === 'string' && Object.hasOwn(this.leeAppearances, facing)) {
      this.leeSprite.setPosition(x, y).setDepth(this.depthForFoot(y));
      this.setLeeFacing(facing);
      if (step === 'closeup') {
        const line = Number.isInteger(dialogue) && CLOSEUP_DIALOGUES[dialogue] ? dialogue : 0;
        return this.fadeToBlackAtTarget(line);
      }
      if (step === 'reflection') return this.showCampReflection({ x, y, facing });
      if (step === 'overview') return this.showGeneralOverview({ x, y, facing });
    }
    trackPosition(this, () => this.isMovementLocked ? null : {
      step: 'exploring', x: this.leeSprite.x, y: this.leeSprite.y, facing: this.leeFacing,
    });
    this.cameras.main.fadeIn(data?.fadeInMs ?? 600, 0, 0, 0);
  }

  update(_time, delta) {
    if (this.isMovementLocked || !this.leeSprite) return;

    let moveX = Number(this.moveKeys.right.isDown) - Number(this.moveKeys.left.isDown);
    let moveY = Number(this.moveKeys.down.isDown) - Number(this.moveKeys.up.isDown);
    const requestedDirection = this.moveKeys.up.isDown
      ? 'up'
      : this.moveKeys.down.isDown
        ? 'down'
        : this.moveKeys.left.isDown
          ? 'left'
          : this.moveKeys.right.isDown
            ? 'right'
            : null;
    if (requestedDirection) this.setLeeFacing(requestedDirection);
    if (moveX === 0 && moveY === 0) {
      this.stopLeeWalking();
      return;
    }

    this.advanceLeeWalking(delta);

    const vectorLength = Math.hypot(moveX, moveY);
    const step = LEE_MOVE_SPEED * Math.min(delta, 100) / 1000 / vectorLength;
    moveX *= step;
    moveY *= step;

    const { minX, maxX, minY, maxY } = this.leeMovementBounds;
    this.leeSprite.x = Phaser.Math.Clamp(this.leeSprite.x + moveX, minX, maxX);
    this.leeSprite.y = Phaser.Math.Clamp(this.leeSprite.y + moveY, minY, maxY);
    this.leeSprite.setDepth(this.depthForFoot(this.leeSprite.y));

    const distanceToTarget = Phaser.Math.Distance.Between(
      this.leeSprite.x,
      this.leeSprite.y,
      this.targetPosition.x,
      this.targetPosition.y,
    );
    if (distanceToTarget <= TARGET_REACH_RADIUS) this.fadeToBlackAtTarget();
  }

  setLeeFacing(direction) {
    if (direction === this.leeFacing) return;
    this.leeFacing = direction;
    this.leeWalkElapsed = 0;
    this.leeWalkFrameIndex = 0;
    this.applyLeeAppearance(this.leeIsWalking
      ? this.leeAppearances[direction].walkFrames[0]
      : this.leeAppearances[direction]);
  }

  applyLeeAppearance(appearance) {
    this.leeSprite
      .setTexture(appearance.textureKey, appearance.frame)
      .setOrigin(appearance.originX, appearance.originY)
      .setDisplaySize(appearance.displayWidth, appearance.displayHeight)
      .setDepth(this.depthForFoot(this.leeSprite.y));
  }

  advanceLeeWalking(delta) {
    const appearance = this.leeAppearances[this.leeFacing];
    if (!this.leeIsWalking) {
      this.leeIsWalking = true;
      this.leeWalkElapsed = 0;
      this.leeWalkFrameIndex = 0;
      this.applyLeeAppearance(appearance.walkFrames[0]);
      return;
    }

    this.leeWalkElapsed += delta;
    while (this.leeWalkElapsed >= WALK_FRAME_DURATION) {
      this.leeWalkElapsed -= WALK_FRAME_DURATION;
      this.leeWalkFrameIndex = (this.leeWalkFrameIndex + 1) % appearance.walkFrames.length;
      this.applyLeeAppearance(appearance.walkFrames[this.leeWalkFrameIndex]);
    }
  }

  stopLeeWalking() {
    if (!this.leeIsWalking) return;
    this.leeIsWalking = false;
    this.leeWalkElapsed = 0;
    this.leeWalkFrameIndex = 0;
    this.applyLeeAppearance(this.leeAppearances[this.leeFacing]);
  }

  fadeToBlackAtTarget(firstLine = 0) {
    if (this.isMovementLocked) return;
    this.leeOverviewState = {
      x: this.leeSprite.x,
      y: this.leeSprite.y,
      facing: this.leeFacing,
    };
    this.campPhase = 'closeup';
    checkpoint(this, { step: 'closeup', ...this.leeOverviewState, dialogue: firstLine });
    this.isMovementLocked = true;
    this.input.keyboard.enabled = false;
    this.tweens.killTweensOf(this.targetPin);

    const camera = this.cameras.main;
    camera.once('camerafadeoutcomplete', () => {
      this.whisperBubble.setVisible(false);
      this.targetPromptObjects.forEach((object) => object.setVisible(false));

      // Center on the guards' tent, then reveal it as the camera eases closer.
      const closeupFocus = this.sourcePoint(620, 315);
      this.closeupFocus = closeupFocus;
      camera.setZoom(CLOSEUP_START_ZOOM).centerOn(closeupFocus.x, closeupFocus.y);

      const leeAppearance = this.leeAppearances.down;
      const closeupLeeSize = SOLDIER_DISPLAY_SIZE * CLOSEUP_LEE_SCALE;
      const leeScreenX = 42 + (closeupLeeSize * CLOSEUP_TARGET_ZOOM) / 2;
      const leeScreenY = HEIGHT - 38;
      this.leeSprite
        .setTexture(leeAppearance.textureKey)
        // The dialogue close-up retains its original framing and anchor.
        .setOrigin(0.5, 0.94)
        .setDisplaySize(closeupLeeSize, closeupLeeSize)
        .setPosition(
          closeupFocus.x + (leeScreenX - WIDTH / 2) / CLOSEUP_TARGET_ZOOM,
          closeupFocus.y + (leeScreenY - HEIGHT / 2) / CLOSEUP_TARGET_ZOOM,
        )
        .setDepth(this.depthForFoot(this.leeSprite.y))
        .setVisible(true);

      camera.fadeIn(CLOSEUP_FADE_IN_DURATION, 0, 0, 0);
      this.tweens.add({
        targets: camera,
        zoom: CLOSEUP_TARGET_ZOOM,
        duration: CLOSEUP_ZOOM_DURATION,
        ease: 'Sine.easeInOut',
        onComplete: () => advanceAfter(this, this.navigation,
          CLOSEUP_DIALOGUE_START_DELAY,
          () => this.showCloseupDialogue(firstLine),
        ),
      });
    });
    // Continue has already faded the title to black; don't flash the old target.
    camera.fadeOut(resumePoint(this).step === 'closeup' ? 1 : TARGET_BLACKOUT_DURATION, 0, 0, 0);
  }

  showCloseupDialogue(index) {
    const dialogue = CLOSEUP_DIALOGUES[index];
    if (!dialogue) return;

    this.closeupDialogueIndex = index;
    checkpoint(this, { step: 'closeup', ...this.leeOverviewState, dialogue: index });
    const speakerFoot = this.guardFeet[dialogue.speaker];
    const zoom = CLOSEUP_TARGET_ZOOM;
    const speakerScreenX = WIDTH / 2 + (speakerFoot.x - this.closeupFocus.x) * zoom;
    const speakerHeadWorldY = speakerFoot.y - SOLDIER_DISPLAY_SIZE * 0.86;
    const speakerScreenY = HEIGHT / 2 + (speakerHeadWorldY - this.closeupFocus.y) * zoom;
    const bubbleScreenX = dialogue.speaker === 'left' ? 420 : 840;
    const bubbleScreenY = 65;
    const bubbleX = this.closeupFocus.x + (bubbleScreenX - WIDTH / 2) / zoom;
    const bubbleY = this.closeupFocus.y + (bubbleScreenY - HEIGHT / 2) / zoom;
    const bubbleWidth = 230;
    const bubbleHeight = 60;
    const tailX = Phaser.Math.Clamp(
      (speakerScreenX - bubbleScreenX) / zoom,
      -bubbleWidth / 2 + 20,
      bubbleWidth / 2 - 20,
    );
    const tailTipY = Phaser.Math.Clamp(
      (speakerScreenY - bubbleScreenY) / zoom,
      bubbleHeight / 2 + 4,
      70,
    );
    const bubble = this.add.container(bubbleX, bubbleY)
      .setAlpha(0)
      .setDepth(10);
    const frame = createDialogueLetter(this, {
      x: -bubbleWidth / 2, y: -bubbleHeight / 2, width: bubbleWidth, height: bubbleHeight,
      tail: { tipX: tailX, tipY: tailTipY, halfWidth: 13, lean: tailX < 0 ? -1 : 1 },
    });

    const rows = prepareTypewriterRows(this, dialogue.text.split('\n'), gameTextStyle(14, {
      color: DIALOGUE_INK,
      lineSpacing: 1,
      resolution: 3,
      wordWrap: { width: 202, useAdvancedWrap: true },
    }));
    rows.centerAt(0, -1);
    bubble.add([frame, ...rows.labels]);
    this.activeCloseupDialogue = bubble;

    const fadeMs = 300;
    this.tweens.add({ targets: bubble, alpha: 1, duration: fadeMs, ease: 'Sine.easeOut' });
    this.navigation.advance = typeAdviceLine(this, dialogue.text, rows.reveal, () => {
      advanceAfter(this, this.navigation, CLOSEUP_DIALOGUE_GAP, () => {
        this.tweens.killTweensOf(bubble);
        if (index < CLOSEUP_DIALOGUES.length - 1) this.fadeOutCloseupDialogueThenShowNext();
        else this.returnToCampOverview();
      });
    }, fadeMs);
  }

  fadeOutCloseupDialogueThenShowNext() {
    const previousBubble = this.activeCloseupDialogue;
    if (!previousBubble) return;

    this.tweens.add({
      targets: previousBubble,
      alpha: 0,
      duration: CLOSEUP_DIALOGUE_FADE_DURATION,
      ease: 'Sine.easeIn',
      onComplete: () => {
        previousBubble.destroy();
        this.activeCloseupDialogue = null;
        this.showCloseupDialogue(this.closeupDialogueIndex + 1);
      },
    });
  }

  returnToCampOverview() {
    if (this.campPhase !== 'closeup') return;
    this.showCampReflection(this.leeOverviewState);
  }

  // With no prior walk in a direct preview, Lee has approached the guards from below.
  restoreCampOverview({ x, y, facing } = {
    x: this.targetPosition.x, y: this.targetPosition.y + TARGET_REACH_RADIUS, facing: 'up',
  }) {
    this.isMovementLocked = true;
    this.input.keyboard.enabled = false;
    this.tweens.killTweensOf(this.targetPin);
    this.whisperBubble.setVisible(false);
    this.targetPromptObjects.forEach((object) => object.setVisible(false));
    const camera = this.cameras.main;
    camera.setZoom(1).setScroll(0, 0);

    this.leeFacing = facing;
    this.leeIsWalking = false;
    this.leeWalkElapsed = 0;
    this.leeWalkFrameIndex = 0;
    this.leeSprite.setPosition(x, y);
    this.applyLeeAppearance(this.leeAppearances[facing]);
  }

  showCampReflection(leeState) {
    const fromCloseup = this.campPhase === 'closeup';
    this.campPhase = 'reflection';
    this.yunMapSprite.setVisible(false);

    if (fromCloseup) {
      this.tweens.add({
        targets: this.cameras.main, zoom: 1, scrollX: 0, scrollY: 0,
        duration: REFLECTION_PULLBACK_MS, ease: 'Sine.easeInOut',
      });
      this.tweens.add({
        targets: [this.activeCloseupDialogue, this.leeSprite],
        alpha: 0, duration: REFLECTION_PULLBACK_MS, ease: 'Sine.easeInOut',
        onComplete: () => {
          this.activeCloseupDialogue.destroy();
          this.activeCloseupDialogue = null;
          this.restoreCampOverview(leeState);
          this.tweens.add({
            targets: this.leeSprite, alpha: 1, duration: 450, ease: 'Sine.easeInOut',
          });
        },
      });
    } else {
      this.restoreCampOverview(leeState);
    }
    if (resumePoint(this).step !== 'reflection') {
      const position = leeState ?? { x: this.leeSprite.x, y: this.leeSprite.y, facing: this.leeFacing };
      checkpoint(this, { step: 'reflection', ...position });
    }
    playCampReflectionTransition(this, REFLECTION_TRANSITION_MS,
      overlay => this.showReflectionPortrait(leeState, overlay)).setDepth(10);
  }

  showReflectionPortrait(leeState, overlay) {
    // Anchor the visible artwork inside the supplied 2000px transparent canvas.
    const portrait = this.add.image(50, HEIGHT - 31, REFLECTION_PORTRAIT).setDepth(20).setAlpha(0);
    portrait.setOrigin(350 / portrait.width, 1759 / portrait.height).setScale(248 / 1428);
    this.tweens.add({
      targets: portrait, alpha: 1, duration: 450, ease: 'Sine.easeOut',
      onComplete: () => showCampReflectionVerse(this, verse =>
        this.finishCampReflection(leeState, [overlay, portrait, ...verse])),
    });
  }

  finishCampReflection(leeState, layers) {
    const camera = this.cameras.main;
    camera.once('camerafadeoutcomplete', () => {
      layers.forEach(layer => layer.destroy());
      this.showGeneralOverview(leeState);
    });
    camera.fadeOut(TARGET_BLACKOUT_DURATION, 0, 0, 0);
  }

  showGeneralOverview(leeState) {
    this.restoreCampOverview(leeState);
    checkpoint(this, { step: 'overview', x: this.leeSprite.x, y: this.leeSprite.y, facing: this.leeFacing });
    this.yunMapSprite.setVisible(true);
    this.showYunThoughtBubble();
    const nameplate = this.add.image(this.yunMapSprite.x + 52, this.yunMapSprite.y - YUN_MAP_VISIBLE_HEIGHT + 16, YUN_NAMEPLATE);
    nameplate.setOrigin(0, 0).setScale(54 / nameplate.width).setDepth(10);

    const camera = this.cameras.main;
    camera.once('camerafadeincomplete', () => {
      this.campPhase = 'overview';
      advanceAfter(this, this.navigation, TENT_ENTRY_PROMPT_DELAY, () => this.showTentEntryButton());
    });
    camera.fadeIn(OVERVIEW_FADE_IN_DURATION, 0, 0, 0);
  }

  showYunThoughtBubble() {
    const headY = this.yunMapSprite.y - YUN_MAP_VISIBLE_HEIGHT;
    const marks = this.add.container(this.yunMapSprite.x, headY - 31).setDepth(10);
    // The central wash of the dialogue paper, now used directly as the ink.
    const paperColor = '#f5e5bd';
    const style = gameTextStyle(40, { color: paperColor, stroke: paperColor, strokeThickness: 3.5 });
    for (const side of [-1, 0, 1]) {
      const mark = gameText(this, side * 34, Math.abs(side) * 7, '？', style)
        .setOrigin(0.5).setFontStyle('bold').setResolution(3)
        .setAngle(side * 10).setShadow(0, 2, 'rgba(45,28,17,0.65)', 3, true, false);
      marks.add(mark);
    }
    this.yunThoughtBubble = marks;
  }

  showTentEntryButton() {
    if (this.campPhase !== 'overview') return;
    const text = gameText(this, 0, 0, '點擊／按空格進帳向雲將軍獻策', gameTextStyle(30, {
      color: PARCHMENT_INK,
      align: 'center',
    })).setResolution(3).setOrigin(0.5);
    const width = Math.ceil(text.width) + 80;
    const height = 82;
    const button = this.add.container(this.scale.width / 2, this.scale.height - height / 2 - 24)
      .setDepth(10).setSize(width, height).setAlpha(0);
    const frame = createParchmentPanel(this, -width / 2, -height / 2, width, height);
    const drawFrame = (hovered) => {
      setParchmentHover(frame, hovered);
    };
    drawFrame(false);
    button.add([frame, text]).setInteractive({ useHandCursor: true });
    button.on('pointerover', () => drawFrame(true));
    button.on('pointerout', () => { drawFrame(false); button.setScale(1); });
    button.on('pointerdown', () => button.setScale(0.97));
    button.on('pointerup', () => this.enterTent());
    this.tentEntryButton = button;
    this.tweens.add({ targets: button, alpha: 1, duration: 350, ease: 'Sine.easeInOut' });
    this.campPhase = 'waiting_for_entry';
    this.navigation.advance = () => this.enterTent();
    // Only the entry action is enabled; walking and the old target stay locked.
    this.input.keyboard.enabled = true;
  }

  handleTentSpace(event) {
    if (!event.repeat) this.enterTent();
  }

  enterTent() {
    if (this.campPhase !== 'waiting_for_entry') return;
    this.campPhase = 'entering';
    this.navigation.advance = null;
    this.input.keyboard.enabled = false;
    this.tentEntryButton.disableInteractive();
    const camera = this.cameras.main;
    camera.once('camerafadeoutcomplete', () => this.scene.start('CampInScene'));
    camera.fadeOut(TARGET_BLACKOUT_DURATION, 0, 0, 0);
  }

  sourcePoint(sourceX, sourceY) {
    return {
      x: this.backgroundOffset.x + sourceX * this.backgroundScale,
      y: this.backgroundOffset.y + sourceY * this.backgroundScale,
    };
  }

  depthForFoot(y) {
    return 1 + y / HEIGHT;
  }
}
