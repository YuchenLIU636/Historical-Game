import Phaser from 'phaser';

// Leave the outgoing scene opaque while the incoming camera fades up over it.
export function dissolveToScene(scene, target, duration = 1200) {
  const next = scene.scene.get(target);
  scene.scene.transition({
    target, moveAbove: true, duration,
    onUpdate: progress => next.cameras.main.setAlpha(Phaser.Math.Easing.Sine.InOut(progress)),
  });
}
