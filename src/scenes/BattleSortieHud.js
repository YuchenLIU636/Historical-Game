import { keycap, label } from './battleHudElements.js';
import { createParchmentPanel, PARCHMENT_INK } from '../ui/parchment.js';

const GOLD = 0xc7a264;
const FULL_LIFE = 0xc35343;
const EMPTY_LIFE = 0x332822;

function clock(seconds) {
  return '00:' + String(seconds).padStart(2, '0');
}

function paperLabel(scene, x, y, text, fontSize) {
  return label(scene, x, y, text, fontSize).setColor(PARCHMENT_INK);
}

export function createBattleSortieHud(scene, initialSeconds, maxHp) {
  const timer = paperLabel(scene, 0, 0, clock(initialSeconds), '20px').setName('sortie-timer');
  const row = [
    paperLabel(scene, 0, 0, '隨援軍出擊', '22px'),
    scene.add.rectangle(0, 0, 1, 20, GOLD, 0),
    timer,
    keycap(scene, 'W/A/S/D'), paperLabel(scene, 0, 0, '移動', '18px'),
    keycap(scene, 'K/L/J'), paperLabel(scene, 0, 0, '近身拼殺', '18px'),
  ];
  const gap = 9;
  const contentWidth = row.reduce((sum, item) => sum + item.width, 0) + gap * (row.length - 1);
  let left = -contentWidth / 2;
  for (const item of row) {
    item.setPosition(left + item.width / 2, 24);
    left += item.width + gap;
  }

  const width = contentWidth + 48;
  const plate = createParchmentPanel(scene, -width / 2, 0, width, 68);
  const barWidth = width - 56;
  const segmentGap = 3;
  const segmentWidth = (barWidth - segmentGap * (maxHp - 1)) / maxHp;
  const segments = Array.from({ length: maxHp }, (_, index) => {
    const x = -barWidth / 2 + index * (segmentWidth + segmentGap);
    return scene.add.rectangle(x, 48, segmentWidth, 10, FULL_LIFE)
      .setOrigin(0, 0).setStrokeStyle(1, 0xd4ab79, 0.85);
  });
  const hud = scene.add.container(scene.scale.width / 2, 16, [plate, ...row, ...segments])
    .setName('sortie-hud').setSize(width, 68).setDepth(1100).setScrollFactor(0)
    .setData({ seconds: initialSeconds, hp: maxHp });

  return {
    update(seconds, hp) {
      if (seconds !== hud.getData('seconds')) {
        timer.setText(clock(seconds));
        hud.setData('seconds', seconds);
      }
      if (hp !== hud.getData('hp')) {
        segments.forEach((segment, index) => segment.setFillStyle(index < hp ? FULL_LIFE : EMPTY_LIFE));
        hud.setData('hp', hp);
      }
    },
    destroy() {
      hud.destroy();
    },
  };
}
