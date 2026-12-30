import Phaser from 'phaser';
import { createFrontArmPose } from './jinyangUprisingGestures.js';
import { createParchmentPanel, PARCHMENT_INK } from '../ui/parchment.js';
import { gameTextStyle } from '../ui/gameFont.js';
import { prepareTypewriterRows } from '../ui/typewriterRows.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';

// The folded flap opens behind the emerging sheet. The thumb stays on top.
function envelope(scene) {
  const back = scene.add.graphics();
  const front = scene.add.graphics();
  const letter = scene.add.container(0, 0, [back, front]).setName('jiangdu-envelope');
  function draw(t) {
    const fold = Math.cos(Math.PI * t);
    const paper = (layer, points, color) => {
      const corners = points.map(([x, y]) => ({ x, y }));
      layer.fillStyle(color).fillPoints(corners, true).lineStyle(1.3, 0x704222).strokePoints(corners, true);
    };
    back.clear().fillStyle(0xd5ab71).fillRect(-36, -21, 72, 42);
    front.clear();
    paper(front, [[-36, -21], [0, 3], [36, -21], [36, 21], [-36, 21]], 0xf4d49a);
    paper(front, [[-36, 21], [0, -2], [36, 21]], 0xf1c787);
    const flap = fold > 0 ? front : back;
    paper(flap, [[-36, -21], [36, -21], [0, -21 + 28 * fold]], 0xffe5b1);
    if (fold > 0) flap.fillStyle(0xa32a19).fillEllipse(0, -21 + 27 * fold, 12, 12 * fold);
    front.fillStyle(0x864838).fillEllipse(34, 15, 10, 7).fillStyle(0xf9cbb1).fillEllipse(34, 14, 9, 6);
  }
  draw(0);
  return { letter, draw };
}

export function prepareLetter(scene, yuan) {
  const height = yuan.displayHeight;
  const scale = height / 400;
  const shoulderX = yuan.x - yuan.displayWidth / 2;
  const arm = createFrontArmPose(scene, yuan, 'yuan');
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, arm.release);
  const hand = { x: shoulderX + 23 * scale - 34, y: yuan.y - 115 * scale - 15 };
  const { letter, draw } = envelope(scene);
  letter.setPosition(hand.x, hand.y).setAlpha(0);

  function open(onReady) {
    scene.tweens.add({ targets: letter, alpha: 1, duration: 180 });
    scene.tweens.addCounter({
      from: 0, to: 1, duration: 1150, delay: 150,
      onUpdate: tween => {
        const t = tween.getValue();
        const raise = Phaser.Math.SmoothStep(t, 0, 0.62);
        const wrist = [23 + 38 * raise, 285 - 35 * raise];
        arm.paint(height, [31 - 10 * raise, 238 + 5 * raise], wrist, true);
        letter.setPosition(shoulderX + wrist[0] * scale - 34, yuan.y + (wrist[1] - 400) * scale - 15);
        draw(Phaser.Math.SmoothStep(t, 0.52, 1));
      },
      onComplete: () => presentLetter(scene, letter, onReady),
    });
  }
  return { hand, open, letter };
}

function presentLetter(scene, envelope, onReady) {
  const lines = ['江都宮變，', '宇文化及弒君作亂，', '太上皇楊廣身死。'];
  const style = gameTextStyle(32, { padding: 4, lineSpacing: 14, color: PARCHMENT_INK, resolution: 3 });
  style.fontFamily += ', "Kaiti TC", STKaiti, KaiTi, "Songti TC", serif';
  const rows = prepareTypewriterRows(scene, lines, style);
  rows.centerAt(0, 0);
  const sheet = createParchmentPanel(scene, -260, -140, 520, 280);
  const stamp = scene.add.graphics().setPosition(184, 78).setAngle(-5);
  stamp.lineStyle(2, 0x982910, 0.85).strokeRect(-17, -17, 34, 34)
    .strokeRect(-13, -13, 26, 26).strokeRect(-9, -9, 6, 18).strokeRect(2, -9, 7, 8)
    .lineBetween(2, 5, 9, 5).lineBetween(6, 2, 6, 10);
  const paper = scene.add.container(envelope.x, envelope.y - 6, [sheet, stamp, ...rows.labels])
    .setScale(0.1).setDepth(6).setName('jiangdu-letter');
  scene.tweens.addCounter({
    from: 0, to: 1, duration: 920, ease: 'Sine.easeInOut',
    onUpdate: tween => {
      const t = tween.getValue();
      const spread = Phaser.Math.SmoothStep(t, 0.12, 1);
      paper.setScale(0.1 + 0.9 * spread)
        .setPosition(Phaser.Math.Linear(envelope.x, 799, spread), Phaser.Math.Linear(envelope.y - 6, 286, t) - 51 * Math.sin(t * Math.PI));
    },
    onComplete: () => onReady(paper, typeAdviceLine(scene, lines.join('\n'), rows.reveal)),
  });
}
