import { createGateRope } from './jinyangGateRope.js';

const WRAP_MS = 760;
const HOLD_MS = 270;
const STAGGER_MS = 100;
const flightPaths = [
  { id: 'wei', turns: 1.75, duration: 1280 },
  { id: 'gao', turns: 2, duration: 1360 },
];

export function playGateArrest(scene, layer, actors, shadows, onCleared) {
  let remaining = flightPaths.length;
  flightPaths.forEach(({ id, turns, duration }, index) => {
    const actor = actors[id];
    const shadow = shadows[id];
    const center = actor.getCenter();
    const radius = Math.hypot(actor.displayWidth, actor.displayHeight) / 2 + 16;
    const rope = createGateRope(scene, actor);
    rope.front.setName('gate-rope-front-' + id);
    const captive = scene.add.container(center.x, center.y, [rope.back, actor, rope.front])
      .setName('gate-captive-' + id).setDepth(actor.depth);
    layer.add(captive);
    actor.setOrigin(0.5).setPosition(0, 0);

    scene.tweens.addCounter({
      from: 0, to: 1, duration: WRAP_MS, delay: index * STAGGER_MS, ease: 'Sine.easeInOut',
      onUpdate: tween => rope.reveal(tween.getValue()),
      onComplete: () => rope.reveal(1),
    });

    // Both arc up and left until even the furthest corner is outside the viewport.
    const exitDistance = center.x + radius;
    const groundX = shadow.x;
    const groundAlpha = shadow.alpha;
    scene.tweens.addCounter({
      from: 0, to: 1, duration, delay: WRAP_MS + STAGGER_MS + HOLD_MS + index * STAGGER_MS,
      onUpdate(tween) {
        const progress = tween.getValue();
        const travel = progress * (0.55 + 0.45 * progress);
        const x = center.x - exitDistance * travel;
        const y = center.y - exitDistance * (0.42 * travel + 0.10 * Math.sin(Math.PI * travel));
        captive.setPosition(x, y).setRotation(-turns * Math.PI * 2 * travel)
          .setScale(1 - 0.22 * travel);
        const grounded = Math.max(0, 1 - progress / 0.36);
        shadow.setX(groundX + (x - center.x) * 0.55)
          .setScale(0.45 + 0.55 * grounded).setAlpha(groundAlpha * grounded);
      },
      onComplete() {
        captive.setVisible(false);
        shadow.setVisible(false);
        remaining--;
        if (remaining === 0) scene.time.delayedCall(220, onCleared);
      },
    });
  });
}
