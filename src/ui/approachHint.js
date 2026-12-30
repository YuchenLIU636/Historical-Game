import { gameText, gameTextStyle } from './gameFont.js';
import { createParchmentPanel, PARCHMENT_INK } from './parchment.js';

export function createApproachHint(scene, lines) {
  const width = 264;
  const height = 88;
  const paper = createParchmentPanel(scene, 0, 0, width, height);
  const text = gameText(scene, width / 2, height / 2, lines.join('\n'), gameTextStyle(18, {
    color: PARCHMENT_INK, align: 'center', lineSpacing: 2,
    padding: { top: 2, bottom: 2 }, resolution: 3,
  })).setOrigin(0.5);
  return scene.add.container(16, scene.scale.height - height - 16, [paper, text])
    .setScrollFactor(0).setDepth(0.5);
}
