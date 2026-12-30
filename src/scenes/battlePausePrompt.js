import { createBlurredBackdrop } from '../utils/createBlurredBackdrop.js';

// Keep the scene clock running for the UI while the battlefield holds one frame.
export function showBattlePausePrompt(scene, backdropName, createControls, onResume) {
  const riders = [scene.leeRider, ...scene.allies, ...scene.cavalry];
  scene.scrollingBackground.pause();
  riders.forEach((rider) => rider.anims.pause());

  const { width, height } = scene.scale;
  const backdrop = createBlurredBackdrop(scene, width, height)
    .setName(backdropName).setDepth(1000).setAlpha(0);
  const syncBlur = () => {
    if (backdrop.blurEffect) backdrop.blurEffect.strength = backdrop.alpha;
  };
  syncBlur();
  scene.tweens.add({
    targets: backdrop, alpha: 1, duration: 650, ease: 'Sine.easeInOut', onUpdate: syncBlur,
  });

  // Take the snapshot before creating the prompt so its lettering stays sharp.
  let closing = false;
  const controls = createControls(confirm);
  scene.navigation.advance = confirm;
  controls.forEach((control) => control.setAlpha(0));
  scene.tweens.add({
    targets: controls, alpha: 1, delay: 120, duration: 340, ease: 'Sine.easeInOut',
  });

  function confirm() {
    if (closing) return;
    scene.navigation.advance = null;
    closing = true;
    scene.tweens.killTweensOf([...controls, backdrop]);
    // A quick confirmation reverses from the current blur instead of flashing to full strength.
    const duration = Math.max(160, 420 * backdrop.alpha);
    scene.tweens.add({ targets: controls, alpha: 0, duration: 150, ease: 'Sine.easeOut' });
    scene.tweens.add({
      targets: backdrop, alpha: 0, duration, ease: 'Sine.easeInOut', onUpdate: syncBlur,
      onComplete: () => {
        controls.forEach((control) => control.destroy());
        backdrop.destroy();
        riders.forEach((rider) => rider.anims.resume());
        scene.scrollingBackground.resume();
        onResume();
      },
    });
  }
}
