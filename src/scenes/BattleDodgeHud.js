import { keycap, label } from './battleHudElements.js';
import { createParchmentPanel, PARCHMENT_INK } from '../ui/parchment.js';

const HINT = '躲避敵軍攻擊｜00:';
const MAX_HP = 3;

export function createBattleDodgeHud(scene) {
  const hud = scene.add.container(scene.scale.width / 2, 16)
    .setName('battle-hud').setDepth(1100).setScrollFactor(0);
  const movementKey = keycap(scene, 'W/S');
  const timer = label(scene, 0, 24, HINT + '10', '22px')
    .setColor(PARCHMENT_INK).setName('battle-timer');
  const rowWidth = movementKey.width + 9 + timer.width;
  movementKey.setPosition((movementKey.width - rowWidth) / 2, 24);
  timer.x = (rowWidth - timer.width) / 2;

  const width = Math.ceil(rowWidth) + 48;
  const plate = createParchmentPanel(scene, -width / 2, 0, width, 68);
  hud.add([plate, movementKey, timer]);

  const gap = 3;
  const segmentWidth = (width - 56 - gap * (MAX_HP - 1)) / MAX_HP;
  const segments = Array.from({ length: MAX_HP }, (_, i) => {
    const x = -width / 2 + 28 + i * (segmentWidth + gap);
    const segment = scene.add.rectangle(x, 48, segmentWidth, 10, 0xc35343)
      .setOrigin(0, 0).setStrokeStyle(1, 0xd4ab79, 0.85);
    hud.add(segment);
    return segment;
  });

  hud.setData({ seconds: 10, hp: MAX_HP });
  return {
    update(seconds, hp) {
      if (seconds !== hud.getData('seconds')) {
        timer.setText(HINT + String(seconds).padStart(2, '0'));
        hud.setData('seconds', seconds);
      }
      if (hp !== hud.getData('hp')) {
        segments.forEach((segment, i) => segment.setFillStyle(i < hp ? 0xc35343 : 0x332822));
        hud.setData('hp', hp);
      }
    },
    destroy() {
      hud.destroy();
    },
  };
}
