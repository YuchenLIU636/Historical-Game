import Phaser from 'phaser';
import { strokeRope } from './jinyangGateRope.js';

export const guards = {
  key: 'jiangdu-guards', url: new URL('../../assets/4/JiangduGuards.png', import.meta.url).href,
};

// The pair on the landing faces inward in profile. The nearer pair reaches up
// from the foot of the steps, with their backs partly towards the viewer.
function surround(scene, palace, x) {
  const atlas = scene.textures.get(guards.key);
  if (!atlas.has('side')) {
    atlas.add('side', 0, 80, 134, 558, 820);
    atlas.add('back', 0, 844, 134, 548, 820);
  }
  function pair(frame, offset, feet, height) {
    for (const side of [-1, 1]) {
      const guard = scene.add.image(x + offset * side, feet, guards.key, frame)
        .setName('jiangdu-' + frame + '-' + side).setOrigin(0.5, 1)
        .setScale(height / 820).setFlipX(side > 0).setTint(0xfff6e8);
      const shadow = scene.add.ellipse(guard.x + side * 20, feet - 3, height * 0.57, 11, 0x371609, 0.30);
      palace.add([shadow, guard]);
    }
  }
  pair('side', 122, 370, 238);
  pair('back', 102, 486, 260);
}

// Reveal a tapering band of vermilion ink along each diagonal in turn.
function brushStroke(ink, direction, progress) {
  if (progress <= 0) return;
  const left = [], right = [];
  for (let i = 0; i <= 30; i++) {
    const t = progress * i / 30;
    const x = direction * (126 * t - 63 + 4 * Math.sin(Math.PI * t));
    const y = 134 * t - 67;
    const radius = (7.4 + Math.sin(29 * t)) * (1 - t ** 4);
    left.push({ x: x - radius, y: y + direction * radius });
    right.push({ x: x + radius, y: y - direction * radius });
  }
  const band = left.concat(right.reverse());
  ink.lineStyle(2.8, 0x801309, 0.9).strokePoints(band, true);
  ink.fillStyle(0xe52b17).fillPoints(band, true);
  ink.lineStyle(1.6, 0xff8241, 0.9).strokePoints(left.slice(1, 25));
}

// Each strand starts in one guard's hand, passes over the collar, then
// disappears behind the opposite shoulder. The two arcs sit below the beard.
function wrapCords(layer, progress) {
  layer.clear();
  for (const side of [-1, 1]) {
    const y = side * 3.5;
    const lead = new Phaser.Curves.QuadraticBezier([side * 54, -31, side * 43, -5, side * 23, y]);
    const arc = new Phaser.Curves.CubicBezier([
      side * 23, y, side * 7, y + 10, -side * 34, y + 9, -side * 17, y - 4,
    ]);
    const points = [];
    const end = Math.min(1, progress * 1.15 - (side > 0 ? 0.15 : 0));
    for (let i = 0; i <= Math.ceil(end * 48); i++) {
      const t = Math.min(i / 48, end);
      points.push(t <= 0.5 ? lead.getPoint(2 * t) : arc.getPoint(2 * t - 1));
    }
    if (points.length > 1) strokeRope(layer, points, 0.82);
  }
}

export function playJiangduArrest(scene, palace, emperor, onComplete) {
  surround(scene, palace, emperor.x);
  const cross = scene.add.graphics().setName('jiangdu-cross').setPosition(emperor.x, emperor.y - 96);
  const cords = scene.add.graphics().setName('jiangdu-cords').setPosition(emperor.x, emperor.y - 87);
  palace.add([cross, cords]);

  // One scene-clock timeline so pausing the menu freezes every part of the arrest.
  const phase = Phaser.Math.SmoothStep;
  let wrapped = false;
  scene.tweens.addCounter({
    delay: 1450, from: 0, to: 3150, duration: 3150,
    onUpdate(tween) {
      const ms = tween.getValue();
      if (ms < 1350) {
        cross.clear().setAlpha(1 - phase(ms, 1060, 1350));
        brushStroke(cross, 1, phase(ms, 0, 370));
        brushStroke(cross, -1, phase(ms, 450, 820));
        return;
      }
      if (!wrapped) {
        cross.setVisible(false);
        wrapCords(cords, phase(ms, 1350, 2100));
        wrapped = ms >= 2100;
      }
      if (!wrapped) return;
      const fade = phase(ms, 2100, 3150);
      const dim = start => Math.round(Phaser.Math.Linear(start, 57, fade));
      emperor.setTint(Phaser.Display.Color.GetColor(dim(255), dim(246), dim(232)));
      cords.setAlpha(1 - fade * 0.8);
    },
    onComplete: () => scene.time.delayedCall(620, onComplete),
  });
}
