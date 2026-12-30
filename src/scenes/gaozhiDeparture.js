import Phaser from 'phaser';
import { createGaozhiWalker, showTurn, stepGaozhiWalker } from '../characters/gaozhiWalk.js';
import { createCurtain } from './gaozhiCurtain.js';
import { dissolveToScene } from '../utils/dissolveToScene.js';

function pivot(scene, person, onStep) {
  const { id, actor, height } = person;
  scene.tweens.killTweensOf(actor);
  actor.setAngle(0);
  showTurn(scene, actor, id, 0, height);
  scene.time.delayedCall(150, () => showTurn(scene, actor, id, 1, height));
  scene.time.delayedCall(300, () => {
    actor.destroy();
    onStep();
  });
}

function walkOut(scene, person, curtain, done) {
  const { id, x, feet, height, shadow } = person;
  const actor = createGaozhiWalker(scene, id, x, feet, height).setTint(0xffedd6);
  const via = id === 'liu' ? [948, 513] : [827, 562, 932, 514];
  const path = new Phaser.Curves.Spline([x, feet, ...via, 991, 480, 1060, 450, 1175, 432]);
  const length = path.getLength();
  const strideTime = length / 0.177;
  const originScale = actor.scaleX;
  scene.tweens.addCounter({
    from: 0, to: 1, duration: strideTime,
    onUpdate: tween => {
      const t = tween.getValue();
      const point = path.getPointAt(t);
      const distance = t * length;
      // Both figures reach the same apparent height at the threshold.
      const scale = Phaser.Math.Linear(228, height, (point.y - 480) / (feet - 480)) / height;
      actor.setPosition(point.x, point.y).setScale(originScale * scale);
      stepGaozhiWalker(actor, distance);
      shadow.setPosition(point.x, point.y - 2).setScale(scale)
        .setAlpha(Phaser.Math.SmoothStep(point.y, 476, 505));
      if (point.x >= 979 && !actor.mask) actor.setMask(curtain.mask);
    },
    onComplete: () => {
      actor.clearMask();
      actor.destroy();
      shadow.destroy();
      done();
    },
  });
}

export function leaveGaozhiTent(scene, tent, officers) {
  const curtain = createCurtain(scene, tent);
  let remaining = officers.length;
  const passed = () => {
    if (--remaining === 0) {
      curtain.close(() => scene.time.delayedCall(350, () => dissolveToScene(scene, 'GaozhiDiscussion', 960)));
    }
  };
  officers.forEach((person, i) => {
    scene.time.delayedCall(330 + i * 570, () => {
      pivot(scene, person, () => {
        if (i === 0) curtain.open();
        walkOut(scene, person, curtain, passed);
      });
    });
  });
}
