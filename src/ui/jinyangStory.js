import Phaser from 'phaser';
import { createDialogueLetter, DIALOGUE_INK } from './dialogueLetter.js';
import { gameTextStyle } from './gameFont.js';
import { createParchmentPanel, setParchmentHover } from './parchment.js';
import { prepareTypewriterRows } from './typewriterRows.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { dialogueProgress } from '../progress.js';

export function showSpeech(scene, speaker, lines, actors, { fontSize = 25, paddingX = 32, paddingY = 16, fallbackFont, onComplete, thought = false, offsetX } = {}) {
  const style = gameTextStyle(fontSize, { color: DIALOGUE_INK, padding: 3, lineSpacing: 3, resolution: 3 });
  if (fallbackFont) style.fontFamily += ', ' + fallbackFont;
  const rows = prepareTypewriterRows(scene, lines, style);
  const width = rows.width + 2 * paddingX;
  const height = rows.height + 2 * paddingY;
  const head = speaker.getBounds();
  const x = Phaser.Math.Clamp(head.centerX + (offsetX ?? (thought ? 12 : -32)), width / 2 + 20, scene.scale.width - width / 2 - 20);
  let y = head.top - 30;
  for (const actor of actors) {
    if (actor === speaker) continue;
    const other = actor.getBounds();
    if (x - width / 2 < other.right && x + width / 2 > other.left) {
      y = Math.min(y, other.top - 8);
    }
  }
  const bubble = scene.add.container(x, y).setName('jinyang-dialogue').setDepth(10).setAlpha(0);
  // A side-offset bubble keeps its tail on the paper and points back to the speaker.
  const tipX = head.centerX - x + Math.sign(offsetX ?? 0) * 12;
  const baseX = offsetX == null ? tipX - 15 : Phaser.Math.Clamp(tipX, 31 - width / 2, width / 2 - 31);
  const paper = createDialogueLetter(scene, {
    x: -width / 2, y: -height, width, height,
    thought, tail: thought ? null : { baseX, tipX, tipY: head.top - 8 - y, halfWidth: 13 },
  });
  rows.centerAt(0, -height / 2);
  bubble.add([paper, ...rows.labels]);
  const fadeDuration = 200;
  scene.tweens.add({ targets: bubble, alpha: 1, duration: fadeDuration, ease: 'Sine.easeOut' });
  const finishTyping = typeAdviceLine(scene, lines.join('\n'), rows.reveal, () => onComplete?.(bubble), fadeDuration);
  return { bubble, finishTyping };
}

export function playJinyangDialogue(scene, turns, onFinished, padding) {
  const actors = new Set(turns.map(([speaker]) => speaker));
  const progress = dialogueProgress(scene, turns.length);
  let index = progress.index;
  function showCurrentTurn() {
    progress.show(index);
    const [speaker, lines] = turns[index];
    return showSpeech(scene, speaker, lines, actors, padding);
  }
  let current = showCurrentTurn();
  const arrow = showNextArrow(scene, () => {
    if (!current || current.finishTyping()) return;
    const { bubble } = current;
    current = null;
    if (index === turns.length - 1) {
      arrow.disableInteractive().setVisible(false);
      onFinished();
      return;
    }
    scene.tweens.killTweensOf(bubble);
    scene.tweens.add({
      targets: bubble, alpha: 0, duration: 200, ease: 'Sine.easeIn',
      onComplete: () => {
        bubble.destroy();
        index++;
        current = showCurrentTurn();
      },
    });
  }, { persistent: true });
}

// The controls guide shows the same artwork without binding a story action.
export function createNextArrowArt(scene) {
  const panel = createParchmentPanel(scene, -27, -17, 54, 34);
  const arrow = scene.add.graphics();
  arrow.lineStyle(2.5, 0x573519).lineBetween(-10, 0, 9, 0)
    .lineBetween(2, -7, 9, 0).lineBetween(9, 0, 2, 7);
  return [panel, arrow];
}

export function showNextArrow(scene, onAdvance, { persistent = false, instant = false } = {}) {
  const [panel, arrow] = createNextArrowArt(scene);
  const button = scene.add.container(scene.scale.width - 56, scene.scale.height - 40, [panel, arrow])
    .setName('jinyang-next').setDepth(12).setSize(62, 48)
    .setInteractive({ useHandCursor: true });
  if (!instant) {
    button.setAlpha(0);
    scene.tweens.add({ targets: button, alpha: 1, duration: 220, ease: 'Sine.easeOut' });
  }
  button.on('pointerover', () => setParchmentHover(panel, true));
  button.on('pointerout', () => setParchmentHover(panel, false));

  const keyboard = scene.input.keyboard;
  const advance = () => {
    if (!button.input?.enabled) return;
    if (!persistent) button.disableInteractive();
    onAdvance();
  };
  // Phaser can replay queued keydowns when more key events arrive before the next frame.
  const handledPresses = new WeakSet();
  const onRight = event => {
    if (event.repeat || handledPresses.has(event)) return;
    handledPresses.add(event);
    advance();
  };
  button.on('pointerdown', advance);
  keyboard?.on('keydown-RIGHT', onRight);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => keyboard?.off('keydown-RIGHT', onRight));
  return button;
}
