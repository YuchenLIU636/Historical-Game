import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { createDialogueLetter, DIALOGUE_INK } from '../ui/dialogueLetter.js';
import { prepareTypewriterRows } from '../ui/typewriterRows.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { advanceAfter } from './YanmenNavigation.js';
import { dialogueProgress } from '../progress.js';

const TITLE = '孫子兵法·軍政篇';
const REFLECTION_DIALOGUE = [
  '三國時期也有一個這樣的典故，樹上開花：',
  '「借局布勢，力小勢大。鴻漸于陸，其羽可用為儀也。」',
  '此計是非常好的策略，或許可以解決這次的困境。',
];
const LINES = [
  '《軍政》曰：「言不相聞，故為金鼓；視不相見，故為之旌旗。」',
  '夫金鼓旗者，所以一人之耳目也。人既專一，',
  '則勇者不得獨進，怯者不得獨退，運此用眾之法也。',
  '故夜戰多火鼓，晝戰多旌旗，所以變人之耳目也。',
];
const TITLE_FADE_MS = 650;
const PASSAGE_REVEAL_MS = 4800;

function playReflectionDialogue(scene, progress, onFinished) {
  const style = gameTextStyle(25, { color: DIALOGUE_INK, padding: 3, resolution: 3 });
  const lines = REFLECTION_DIALOGUE.map(text => prepareTypewriterRows(scene, [text], style));
  const width = Math.max(...lines.map(line => line.width)) + 62;
  const height = Math.max(...lines.map(line => line.height)) + 30;
  const bubble = scene.add.container(286, scene.scale.height - 190)
    .setName('reflection-dialogue').setDepth(22).setAlpha(0);
  bubble.add(createDialogueLetter(scene, {
    x: 0, y: -height, width, height,
    tail: { baseX: 36, tipX: 20, tipY: 9, halfWidth: 15 },
  }));
  for (const line of lines) {
    line.centerAt(width / 2, -height / 2);
    bubble.add(line.labels[0].setVisible(false));
  }

  function speak(index) {
    progress.show(index);
    const line = lines[index];
    const isLastLine = index === lines.length - 1;
    const label = line.labels[0].setVisible(true);
    const fadeMs = 180;
    scene.tweens.add({ targets: bubble, alpha: 1, duration: fadeMs, ease: 'Sine.easeOut' });
    scene.navigation.advance = typeAdviceLine(scene, REFLECTION_DIALOGUE[index], line.reveal, () => {
      advanceAfter(scene, scene.navigation, isLastLine ? 1850 : 850, () => {
        scene.tweens.killTweensOf(bubble);
        scene.tweens.add({
          targets: bubble, alpha: 0, duration: 200, ease: 'Sine.easeIn',
          onComplete: () => {
            label.setVisible(false);
            if (!isLastLine) {
              speak(index + 1);
            } else {
              bubble.destroy();
              onFinished();
            }
          },
        });
      });
    }, fadeMs);
  }
  speak(progress.index);
}

export function showCampReflectionVerse(scene, onFinished) {
  const { width, height } = scene.scale;
  const shadow = { offsetX: 0, offsetY: 2, color: '#201810', blur: 4, fill: true };
  const bodyStyle = gameTextStyle(27, { color: '#fff1d2', padding: 4, shadow, resolution: 3 });
  const titleStyle = gameTextStyle(40, { color: '#f8db9a', padding: 4, shadow, resolution: 3 });
  const title = gameText(scene, width / 2, 0, TITLE, titleStyle)
    .setName('reflection-title').setOrigin(0.5, 0).setDepth(21).setAlpha(0);
  const rows = LINES.map((line, index) => gameText(scene, width / 2, 0, line, bodyStyle)
    .setName('reflection-line-' + (index + 1)).setOrigin(0.5, 0).setDepth(21));

  const titleGap = 16;
  const rowGap = 5;
  const blockHeight = title.height + titleGap + rows.reduce((sum, row) => sum + row.height, 0)
    + (rows.length - 1) * rowGap;
  title.y = (height - blockHeight) / 2 - 28;
  const passageTop = title.y + title.height + titleGap;
  let top = passageTop;
  for (const row of rows) {
    row.setY(top);
    top += row.height + rowGap;
  }
  const progress = dialogueProgress(scene, REFLECTION_DIALOGUE.length);
  const speak = () => playReflectionDialogue(scene, progress, () => onFinished([title, ...rows]));
  if (progress.resuming) {
    title.setAlpha(1);
    return speak();
  }

  scene.tweens.add({ targets: title, alpha: 1, duration: TITLE_FADE_MS, ease: 'Sine.easeInOut' });
  const passageWidth = Math.max(...rows.map(row => row.width));
  const left = (width - passageWidth) / 2;
  const wipe = scene.add.graphics().setName('reflection-passage-reveal')
    .setVisible(false).setPosition(left, passageTop);
  wipe.fillStyle(0xffffff).fillRect(-passageWidth, 0, passageWidth, blockHeight - title.height - titleGap);
  const mask = wipe.createGeometryMask();
  rows.forEach(row => row.setMask(mask));

  function finishPassage() {
    rows.forEach(row => row.clearMask());
    mask.destroy();
    wipe.destroy();
    advanceAfter(scene, scene.navigation, 1000, speak);
  }
  const reveal = scene.tweens.add({
    targets: wipe, x: left + passageWidth, delay: TITLE_FADE_MS,
    duration: PASSAGE_REVEAL_MS, ease: 'Sine.easeInOut',
    onComplete: finishPassage,
  });
  scene.navigation.advance = () => {
    scene.tweens.killTweensOf(title);
    title.setAlpha(1);
    reveal.stop();
    finishPassage();
  };
}
