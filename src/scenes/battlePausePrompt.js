import { createBlurredBackdrop } from '../utils/createBlurredBackdrop.js';
import { createBattleInstructions } from './battleInstructions.js';

// Keep the scene clock running for the UI while the battlefield holds one frame.
export function showBattlePausePrompt(scene, backdropName, stage, onResume, createControls) {
  const riders = [scene.leeRider, ...scene.allies, ...scene.cavalry, ...(scene.reinforcements ?? [])];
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
  let instructions;
  const controls = createControls?.(showInstructions);
  if (controls) {
    scene.navigation.advance = showInstructions;
    controls.forEach(control => control.setAlpha(0));
    scene.tweens.add({
      targets: controls, alpha: 1, delay: 120, duration: 340, ease: 'Sine.easeInOut',
    });
  } else {
    showInstructions();
  }

  function showInstructions() {
    if (instructions) return;
    scene.navigation.advance = null;
    if (controls) {
      scene.tweens.killTweensOf(controls);
      controls.forEach(control => control.destroy());
    }
    instructions = createBattleInstructions(scene, stage, resume).setAlpha(0);
    scene.tweens.add({ targets: instructions, alpha: 1, duration: 200, ease: 'Sine.easeOut' });
  }

  function resume() {
    scene.tweens.killTweensOf([instructions, backdrop]);
    // A quick confirmation reverses from the current blur instead of flashing to full strength.
    const duration = Math.max(160, 420 * backdrop.alpha);
    scene.tweens.add({ targets: instructions, alpha: 0, duration: 150, ease: 'Sine.easeOut' });
    scene.tweens.add({
      targets: backdrop, alpha: 0, duration, ease: 'Sine.easeInOut', onUpdate: syncBlur,
      onComplete: () => {
        instructions.destroy();
        backdrop.destroy();
        riders.forEach((rider) => rider.anims.resume());
        scene.scrollingBackground.resume();
        onResume();
      },
    });
  }
}
