import { createDialogueLetter, DIALOGUE_INK } from './dialogueLetter.js';
import { gameText, gameTextStyle } from './gameFont.js';
import { showNextArrow } from './jinyangStory.js';
import { prepareTypewriterRows } from './typewriterRows.js';
import { createBlurredBackdrop } from '../utils/createBlurredBackdrop.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { dialogueProgress } from '../progress.js';

function conversationBubble(scene, figure, offset) {
  const head = figure.y - figure.displayHeight;
  const x = figure.x + offset;
  const y = head - 50;
  const paper = createDialogueLetter(scene, {
    x: x - 42, y: y - 20, width: 84, height: 40,
    tail: { baseX: x, tipX: figure.x, tipY: head - 7, halfWidth: 9 },
  });
  const dots = gameText(scene, x, y, '…', gameTextStyle(25, { color: DIALOGUE_INK, resolution: 3 }))
    .setOrigin(0.5);
  return [paper, dots];
}

export function createConversationMurmurs(scene, placements) {
  const murmurs = scene.add.container(0, 0);
  for (const [actor, offset] of placements) murmurs.add(conversationBubble(scene, actor, offset));
  return murmurs;
}

function drawSpeechFrame(frame, width, height, plaqueWidth) {
  frame.clear();
  frame.fillStyle(0x170e0c, 0.38).fillRoundedRect(1, 5, width, height, 8);
  frame.fillStyle(0x261c1b, 0.94).fillRoundedRect(0, 0, width, height, 8);
  frame.lineStyle(2, 0xcca972).strokeRoundedRect(0, 0, width, height, 8);
  frame.lineStyle(1, 0xa6855b, 0.7).strokeRoundedRect(6, 6, width - 12, height - 12, 4);
  // Short gilded fretwork marks the corners without cutting across the text.
  frame.lineStyle(2, 0xd8b783, 0.9);
  for (const [x, y, dx, dy] of [[11, 11, 1, 1], [width - 11, 11, -1, 1],
    [11, height - 11, 1, -1], [width - 11, height - 11, -1, -1]]) {
    frame.strokePoints([
      { x, y: y + 23 * dy }, { x, y }, { x: x + 15 * dx, y },
      { x: x + 15 * dx, y: y + 8 * dy }, { x: x + 7 * dx, y: y + 8 * dy },
    ]);
    frame.lineBetween(x + 21 * dx, y, x + 39 * dx, y);
  }
  const plaqueX = 40;
  frame.fillStyle(0x281816).fillRoundedRect(plaqueX, -22, plaqueWidth, 46, 4);
  frame.fillStyle(0x733a2f).fillRoundedRect(plaqueX, -25, plaqueWidth, 45, 4);
  frame.lineStyle(2, 0xd8b783).strokeRoundedRect(plaqueX, -25, plaqueWidth, 45, 4);
  frame.lineStyle(1, 0xb98055).strokeRoundedRect(plaqueX + 5, -20, plaqueWidth - 10, 35, 2);
}

function createSpeechPanel(scene, portrait) {
  // Tuck the left edge behind the speaker's robe, keeping the nameplate beside him.
  const left = Math.round(portrait.x + portrait.displayWidth * 0.15);
  const width = scene.scale.width - 64 - left;
  const height = 172;
  const frame = scene.add.graphics();
  const name = gameText(scene, 0, -3, '', gameTextStyle(25, {
    color: '#fff0cf', padding: 3, resolution: 3,
  })).setOrigin(0.5);
  const panel = scene.add.container(left, scene.scale.height - height - 36, [frame, name])
    .setName('residence-speech-panel').setSize(width, height).setDepth(5);
  let plaqueWidth;
  function setSpeaker(label) {
    name.setText(label);
    const nextWidth = Math.max(150, name.width + 32);
    if (nextWidth === plaqueWidth) return;
    plaqueWidth = nextWidth;
    name.x = 40 + plaqueWidth / 2;
    drawSpeechFrame(frame, width, height, plaqueWidth);
  }
  return { panel, setSpeaker };
}

function startSpeech(scene, { pages, speakerNames, createPortrait }, arrow, onFinished, progress) {
  const firstPortrait = createPortrait(scene, pages[0].speaker);
  const speakerLayer = scene.add.container(0, 0, [firstPortrait]).setDepth(6).setAlpha(0);
  const { panel, setSpeaker } = createSpeechPanel(scene, firstPortrait);
  panel.setAlpha(0);
  const style = gameTextStyle(26, {
    color: '#f9edda', lineSpacing: 6, padding: 4, resolution: 3,
  });
  let index = progress.index;
  let visibleSpeaker = pages[0].speaker;
  let rows;
  let finishTyping;

  function showPage(delay = 0) {
    progress.show(index);
    const { speaker, lines } = pages[index];
    setSpeaker(speakerNames[speaker]);
    if (visibleSpeaker !== speaker) {
      speakerLayer.removeAll(true);
      speakerLayer.add(createPortrait(scene, speaker));
      visibleSpeaker = speaker;
    }
    rows = prepareTypewriterRows(scene, lines, style);
    rows.centerAt(panel.width / 2, panel.height / 2);
    panel.add(rows.labels);
    finishTyping = typeAdviceLine(scene, lines.join('\n'), rows.reveal, () => {
      if (!onFinished && index === pages.length - 1) arrow?.disableInteractive().setVisible(false);
    }, delay);
  }

  const delay = 170;
  const duration = 470;
  scene.tweens.add({ targets: [speakerLayer, panel], alpha: 1, delay, duration, ease: 'Sine.easeOut' });
  showPage(delay + duration);
  return function advanceSpeech() {
    if (!finishTyping || finishTyping()) return;
    if (index + 1 === pages.length) {
      if (onFinished) {
        finishTyping = null;
        arrow?.disableInteractive().setVisible(false);
        onFinished(speakerLayer, panel);
      }
      return;
    }
    finishTyping = null;
    scene.tweens.add({
      targets: rows.labels, alpha: 0, duration: 180,
      onComplete: () => {
        rows.labels.forEach(label => label.destroy());
        index++;
        showPage();
      },
    });
  };
}

export function beginPortraitConversation(scene, options) {
  const { stage, murmurs } = options;
  const progress = dialogueProgress(scene, options.pages.length);
  let advanceSpeech;
  let arrow;
  function advance() {
    if (advanceSpeech) {
      advanceSpeech();
      return;
    }
    murmurs?.setVisible(false);
    const { width, height } = scene.scale;
    // Exclude the live button from the snapshot that becomes the blurred backdrop.
    arrow?.setVisible(false);
    const backdrop = createBlurredBackdrop(scene, width, height).setDepth(1).setAlpha(0);
    arrow?.setVisible(true);
    if (murmurs) {
      murmurs.setVisible(true);
      scene.tweens.add({ targets: murmurs, alpha: 0, duration: 200 });
    }
    const shade = scene.add.rectangle(0, 0, width, height, 0x21191c)
      .setOrigin(0).setDepth(2).setAlpha(0);
    scene.tweens.add({ targets: shade, alpha: 0.27, duration: 680, ease: 'Sine.easeInOut' });
    scene.tweens.add({
      targets: backdrop, alpha: 1, duration: 680, ease: 'Sine.easeInOut',
      onUpdate: () => {
        if (backdrop.blurEffect) backdrop.blurEffect.strength = backdrop.alpha;
      },
      onComplete: () => stage.setVisible(false),
    });
    function returnToStage(speakerLayer, panel) {
      const overlays = [speakerLayer, panel, shade, backdrop];
      scene.tweens.killTweensOf(overlays);
      stage.setVisible(true);
      scene.tweens.add({
        targets: overlays, alpha: 0, duration: 420, ease: 'Sine.easeInOut',
        onComplete: () => {
          overlays.forEach(object => object.destroy());
          arrow?.destroy();
          options.onReturnToStage();
        },
      });
    }
    advanceSpeech = startSpeech(scene, options, arrow,
      options.onReturnToStage ? returnToStage : options.onFinished, progress);
  }
  if (options.navigation) options.navigation.advance = advance;
  else arrow = showNextArrow(scene, advance, { persistent: true });
  if (options.startImmediately || progress.resuming) advance();
}
