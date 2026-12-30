import Phaser from 'phaser';
import { imperialRoll } from './imperialScroll.js';

// Roll up the whole palace, figures and white feather included. The mask takes
// the scenery out of view behind the rods without squashing it horizontally.
export function rollPalace(scene, palace, hand, onArrival) {
  const aperture = scene.make.graphics({ add: false });
  const mask = aperture.createGeometryMask();
  palace.setMask(mask);
  const left = imperialRoll(scene);
  const right = imperialRoll(scene);
  const binding = scene.add.graphics().setAlpha(0);
  binding.fillStyle(0x6c2515).fillRoundedRect(-38, -14, 76, 28, 3);
  binding.fillStyle(0xb3371d).fillRoundedRect(-37, -12, 74, 22, 3);
  binding.lineStyle(2, 0xf0ba67).strokeCircle(0, 0, 10);
  const rolls = scene.add.container(640, 360, [left, right, binding])
    .setName('jiangdu-scroll').setDepth(5);

  function wind(t) {
    const scale = 1 - 0.455 * t;
    const half = (1 - t) * 684 + t * 17;
    palace.setScale(scale).setPosition(640 * (1 - scale), 360 * (1 - scale));
    aperture.clear().fillStyle(0xffffff).fillRect(640 - half, 360 * (1 - scale), 2 * half, 720 * scale);
    const length = 720 * scale / 392;
    const diameter = 0.54 + t * 0.33;
    left.setX(-half).setScale(diameter / 2, length / 2);
    right.setX(half).setScale(diameter / 2, length / 2);
    binding.setAlpha(Phaser.Math.SmoothStep(t, 0.94, 1));
  }

  function fly() {
    palace.clearMask();
    mask.destroy();
    aperture.destroy();
    palace.destroy();
    // The same accelerating spin as the captives at the Jinyang gate,
    // landing horizontally in the palm after a short second bounce.
    scene.tweens.addCounter({
      from: 0, to: 1, duration: 1370, delay: 130,
      onUpdate: tween => {
        const t = tween.getValue();
        const travel = t * (0.55 + 0.45 * t);
        const landing = Math.min(1, travel / 0.8);
        const bounce = Math.sin(Math.PI * Math.max(0, travel - 0.8) * 5);
        const x = Phaser.Math.Linear(640, hand.x, travel);
        const y = Phaser.Math.Linear(360, hand.y, landing) - 202 * Math.sin(Math.PI * landing) - 27 * bounce;
        rolls.setPosition(x, y).setRotation(-3.5 * Math.PI * travel)
          .setScale(1 - 0.86 * Phaser.Math.SmoothStep(t, 0, 0.95));
      },
      onComplete: () => {
        scene.tweens.add({ targets: rolls, alpha: 0, duration: 180, onComplete: () => rolls.destroy() });
        onArrival();
      },
    });
  }
  wind(0);
  scene.tweens.addCounter({
    from: 0, to: 1, duration: 1680, ease: 'Sine.easeInOut',
    onUpdate: tween => wind(tween.getValue()), onComplete: fly,
  });
}
