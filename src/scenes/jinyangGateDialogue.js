import Phaser from 'phaser';
import { createDialogueLetter, DIALOGUE_INK } from '../ui/dialogueLetter.js';
import { gameTextStyle } from '../ui/gameFont.js';
import { showNextArrow } from '../ui/jinyangStory.js';
import { prepareTypewriterRows } from '../ui/typewriterRows.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { dialogueProgress } from '../progress.js';

// Newlines wrap a single speech. Each entry gets its own turn at the gate.
const turns = [
  { speaker: 'liu', text: '啟稟唐公！\n劉司馬剛剛截獲一封緊急密牒' },
  { speaker: 'liu', text: '說城中有人意欲謀反' },
  { speaker: 'liu', cue: 'present', text: '事關社稷安危，請唐公過目。' },
  { speaker: 'yuan', cue: 'receive', text: '竟有此事！速交與我看。' },
  { speaker: 'liu', cue: 'read', text: '前幾日兵敗突厥、邊境馬邑失守\n正是因為王威高君雅暗中勾結突厥，\n請唐公明鑒。' },
  { speaker: 'wei', cue: 'panic', text: '他這是誣告！唐公這不可信啊！' },
  { speaker: 'yuan', cue: 'rebuke', text: '密信中說爾等勾結外敵意圖謀反' },
  { speaker: 'yuan', text: '現人證物證俱在，你還在狡辯！' },
  { speaker: 'gao', cue: 'angry', text: '這簡直是一派胡言！' },
  { speaker: 'gao', text: '唐公，這信是想借機殺我二人，\n欲加之罪不可信啊！' },
  { speaker: 'liu', cue: 'arrest', text: '來人！將這兩叛賊緝拿' },
  { speaker: 'liu', text: '押入監獄嚴加看管！' },
];

const ink = gameTextStyle(23, { color: DIALOGUE_INK, padding: 3, lineSpacing: 2, resolution: 3 });
const FADE_IN = 300;
const FADE_OUT = 250;

function makeBubble(scene, actors, turn) {
  const rows = prepareTypewriterRows(scene, turn.text.split('\n'), ink);
  const width = rows.width + 62;
  const height = rows.height + 30;
  const head = actors[turn.speaker].getBounds();
  const x = Phaser.Math.Clamp(Math.round(head.centerX), width / 2 + 15, scene.scale.width - width / 2 - 15);
  let bottom = head.top - 34;
  for (const actor of Object.values(actors)) {
    const other = actor.getBounds();
    if (other.right > x - width / 2 && other.left < x + width / 2) {
      bottom = Math.min(bottom, other.top - 12);
    }
  }
  bottom = Math.round(bottom);
  const tipX = Math.round(head.centerX - x);
  const leftGroup = turn.speaker === 'gao' || turn.speaker === 'wei';
  const paper = createDialogueLetter(scene, {
    x: -width / 2, y: -height, width, height,
    tail: { baseX: tipX + (leftGroup ? 17 : -17), tipX, tipY: Math.round(head.top - bottom - 6), halfWidth: 12 },
  });
  rows.centerAt(0, -height / 2);
  const bubble = scene.add.container(x, bottom, [paper, ...rows.labels])
    .setName('city-gate-dialogue').setDepth(10).setAlpha(0);
  // The speaker can still be recoiling, leaning or finishing a step.
  const follow = () => {
    const bounds = actors[turn.speaker].getBounds();
    bubble.setPosition(x + bounds.centerX - head.centerX, bottom + bounds.top - head.top);
  };
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, follow);
  bubble.once('destroy', () => scene.events.off(Phaser.Scenes.Events.POST_UPDATE, follow));
  scene.tweens.add({ targets: bubble, alpha: 1, duration: FADE_IN, ease: 'Sine.easeOut' });
  return { bubble, reveal: rows.reveal };
}

export function playGateDialogue(scene, actors, onCue, onFinished) {
  const progress = dialogueProgress(scene, turns.length);
  let index = progress.index;
  // Restore the letter handoff and earlier reactions without replaying each gesture.
  for (const turn of turns.slice(0, index)) if (turn.cue) onCue(turn.cue, true);
  let current;
  let finishTyping;
  const arrow = showNextArrow(scene, () => {
    if (!finishTyping) return;
    if (finishTyping()) {
      scene.tweens.killTweensOf(current);
      current.setAlpha(1);
      return;
    }
    advanceTurn();
  }, { persistent: true });

  function advanceTurn() {
    const last = index === turns.length - 1;
    finishTyping = null;
    if (last) arrow.disableInteractive().setVisible(false);
    scene.tweens.killTweensOf(current);
    scene.tweens.add({
      targets: current, alpha: 0, duration: FADE_OUT, ease: 'Sine.easeIn',
      onComplete: () => {
        current.destroy();
        if (last) {
          onFinished();
          return;
        }
        index++;
        startTurn();
      },
    });
  }

  function startTurn() {
    progress.show(index);
    const turn = turns[index];
    const waitForActor = turn.cue ? onCue(turn.cue) : 0;
    function speak() {
      const { bubble, reveal } = makeBubble(scene, actors, turn);
      current = bubble;
      finishTyping = typeAdviceLine(scene, turn.text, reveal, undefined, FADE_IN);
    }
    if (waitForActor > 0) scene.time.delayedCall(waitForActor, speak);
    else speak();
  }
  startTurn();
}
