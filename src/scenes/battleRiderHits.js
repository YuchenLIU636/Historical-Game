// Helmet-to-boot bounds inside the original 640px cavalry frames.
export function riderHitbox(rider, out) {
  const top = rider.getData('battleId').startsWith('S') ? 130 : 110;
  return out.setTo(
    rider.x + (273 - rider.displayOriginX) * rider.scaleX,
    rider.y + (top - rider.displayOriginY) * rider.scaleY,
    86 * rider.scaleX, (385 - top) * rider.scaleY,
  );
}

export function unhorseRider(scene, target, strength, onComplete) {
  target.setActive(false).setTint(0xffbda0);
  target.anims.stop();
  return scene.tweens.add({
    targets: target,
    angle: { value: -(5 + 3 * strength), duration: 185, ease: 'Sine.easeOut' },
    x: { value: target.x - 104, duration: 620, ease: 'Sine.easeIn' },
    alpha: { value: 0, delay: 150, duration: 470, ease: 'Sine.easeIn' },
    onComplete: () => {
      target.setVisible(false);
      onComplete?.();
    },
  });
}
