import { createBlurredBackdrop } from '../utils/createBlurredBackdrop.js';
import { label } from './battleHudElements.js';
import { createParchmentPanel, setParchmentHover, PARCHMENT_INK } from '../ui/parchment.js';

export function showWallRescuePrompt(scene, narration) {
  const { width, height } = scene.scale;
  // Capture the battlements and the standing emperor; the new foreground stays sharp.
  narration.setVisible(false);
  const backdrop = createBlurredBackdrop(scene, width, height)
    .setName('wall-backdrop').setDepth(1).setAlpha(0);
  narration.setVisible(true);
  scene.tweens.add({
    targets: narration, alpha: 0, duration: 260,
    onComplete: () => narration.destroy(),
  });
  scene.tweens.add({
    targets: backdrop, alpha: 1, duration: 650, ease: 'Sine.easeInOut',
    onUpdate: () => {
      if (backdrop.blurEffect) backdrop.blurEffect.strength = backdrop.alpha;
    },
  });
  const shade = scene.add.rectangle(width / 2, height / 2, width, height, 0x151310)
    .setDepth(2).setAlpha(0);
  scene.tweens.add({ targets: shade, alpha: 0.34, duration: 650, ease: 'Sine.easeInOut' });

  const caption = label(scene, 0, 0, '收到皇帝求援，隨軍出征', '30px').setColor(PARCHMENT_INK);
  const plateWidth = caption.width + 220;
  const left = -plateWidth / 2;
  const right = plateWidth / 2;
  const top = -50;
  const plateHeight = 100;
  caption.setX(left + 32 + caption.width / 2);
  const frame = createParchmentPanel(scene, left, top, plateWidth, plateHeight);

  // Register the bottom of the painted bust against the plate, ignoring the PNG's padding.
  const portrait = scene.add.image(right - 85, top + plateHeight - 6, 'sui-portrait')
    .setName('sui-portrait').setOrigin(943.5 / 2000, 1880 / 2000).setScale(168 / 1708);
  const button = scene.add.container(width / 2, height / 2 + 35, [frame, caption, portrait])
    .setName('wall-march-button').setSize(plateWidth, plateHeight).setDepth(4).setAlpha(0);
  const march = () => {
    if (!button.input?.enabled) return;
    scene.navigation.advance = null;
    button.disableInteractive();
    portrait.disableInteractive();
    scene.tweens.add({ targets: button, scale: 0.985, duration: 120, ease: 'Sine.easeOut' });
    const camera = scene.cameras.main;
    camera.once('camerafadeoutcomplete', () => scene.scene.start('CampOutIntro', { fadeInMs: 1400 }));
    camera.fadeOut(1000, 0, 0, 0);
  };
  for (const control of [button, portrait]) {
    control.on('pointerover', () => setParchmentHover(frame, true));
    control.on('pointerout', () => setParchmentHover(frame, false));
    control.on('pointerdown', march);
  }
  scene.tweens.add({
    targets: button, alpha: 1, delay: 150, duration: 400, ease: 'Sine.easeOut',
    onComplete: () => {
      button.setInteractive({ useHandCursor: true });
      portrait.setInteractive({ useHandCursor: true, pixelPerfect: true });
      scene.navigation.advance = march;
    },
  });
}
