import { createParchmentPanel } from '../ui/parchment.js';
import { titleChoice } from '../ui/titleArt.js';
import { controlLegend } from '../ui/titleInfo.js';
import { label } from './battleHudElements.js';

const vertical = [['W', '向上'], ['S', '向下']];
const guides = {
  dodge: {
    title: '躲避敵軍攻擊',
    rows: [vertical],
  },
  counter: {
    title: '調整站位，放箭追擊',
    rows: [vertical, [['SPACE', '長按蓄力，鬆開放箭']]],
  },
  sortie: {
    title: '配合援軍追擊敵軍',
    rows: [
      [...vertical, ['A', '向左'], ['D', '向右']],
      [['J', '防守'], ['K', '揮砍'], ['L', '直刺']],
    ],
  },
};

export function createBattleInstructions(scene, stage, onAccept) {
  const { title, rows } = guides[stage];
  const width = stage === 'sortie' ? 666 : 566;
  const height = 288 + (rows.length - 1) * 62;
  const panel = scene.add.container(scene.scale.width / 2, scene.scale.height / 2)
    .setName('battle-instructions-' + stage).setDepth(1110).setScrollFactor(0);
  panel.add(createParchmentPanel(scene, -width / 2, -height / 2, width, height));
  const { ink, key, label: action } = controlLegend(scene, panel);
  const top = 63 - height / 2;
  const heading = label(scene, 0, top, title, '31px').setColor('#882f1d');
  panel.add(heading);
  for (const side of [-1, 1]) {
    const start = side * (heading.width / 2 + 20);
    ink.fillStyle(0x9b5226, 0.85).fillPoints([
      { x: start - 5, y: top }, { x: start, y: top - 5 },
      { x: start + 5, y: top }, { x: start, y: top + 5 },
    ], true);
    ink.fillTriangle(start, top - 1, start, top + 1, side * (width / 2 - 54), top);
  }

  rows.forEach((bindings, row) => {
    const y = top + 73 + row * 62;
    const spacing = bindings.length === 4 ? 139 : 178;
    bindings.forEach(([letter, description], i) => {
      const space = letter === 'SPACE';
      const x = (i - (bindings.length - 1) / 2) * spacing - (space ? 116 : 31);
      key(x, y, letter);
      action(x + (space ? 61 : 34), y, description);
    });
  });

  // A deliberate click is required. Space and the story arrow must not dismiss it.
  const { button, highlight } = titleChoice(scene, 'battle-understood', '我明白了', height / 2 - 68);
  button.setName('battle-understood').setX(0).setScale(0.77)
    .on('pointerover', () => highlight(true))
    .on('pointerout', () => highlight(false))
    .once('pointerdown', () => {
      button.disableInteractive();
      onAccept();
    });
  panel.add(button);
  return panel;
}
