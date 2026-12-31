import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { createDialogueLetter, DIALOGUE_INK } from '../ui/dialogueLetter.js';
import { createBattleButton } from './battleHudElements.js';
import { showBattlePausePrompt } from './battlePausePrompt.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { advanceAfter } from './YanmenNavigation.js';
import { checkpoint, resumePoint } from '../progress.js';

const DIALOGUE_LINES = ['他們在撤退！', '我們趕緊追擊！'];

export function showPursuitDialogue(scene, riderHeight, onStart) {
  if (resumePoint(scene).step === 'prompt') return waitForBattleStart(scene, null, onStart);
  const rider = scene.leeRider;
  // Offset the panel past the rear horse while the tail still points to Lee's crest.
  const offsetX = 60;
  const bubble = scene.add.container(rider.x + offsetX, rider.y - riderHeight - 52).setDepth(1000);
  const lines = DIALOGUE_LINES.map((line, index) => gameText(scene, 0, 0, line, gameTextStyle(23, {
    color: DIALOGUE_INK, padding: { y: 4 },
  })).setName(`pursuit-dialogue-line-${index + 1}`).setOrigin(0));
  const width = Math.max(...lines.map((text) => text.width)) + 40;
  const first = lines[0];
  const lineHeight = first.height - first.padding.top - first.padding.bottom;
  const height = first.height + lineHeight * (lines.length - 1) + 16;
  const top = 27 - height;
  // Center each complete line, then reveal it from that fixed left edge.
  lines.forEach((text, index) => {
    text.setPosition(-text.width / 2, top + 8 + index * lineHeight).setText('');
  });
  const frame = createDialogueLetter(scene, {
    x: -width / 2, y: top, width, height,
    tail: { tipX: -offsetX - 5, tipY: 43, halfWidth: 10, lean: -1 },
  });
  bubble.add([frame, ...lines]);

  scene.navigation.advance = typeAdviceLine(scene, DIALOGUE_LINES.join('\n'), prefix => {
    prefix.split('\n').forEach((text, i) => lines[i].setText(text));
  }, () => {
    advanceAfter(scene, scene.navigation, 1000, () => waitForBattleStart(scene, bubble, onStart));
  });
}

function waitForBattleStart(scene, bubble, onStart) {
  checkpoint(scene, { step: 'prompt' });
  bubble?.setVisible(false);
  showBattlePausePrompt(scene, 'pursuit-backdrop', 'dodge', onStart, (confirm) => {
    if (bubble) {
      bubble.setVisible(true).setDepth(1001);
      scene.tweens.add({
        targets: bubble, alpha: 0, duration: 220, ease: 'Sine.easeInOut',
        onComplete: () => bubble.destroy(),
      });
    }
    const start = createBattleButton(scene, 'start-battle-button', '點擊／空格開始戰鬥', confirm)
      .setPosition(scene.scale.width / 2, scene.scale.height / 2);
    return [start];
  });
}
