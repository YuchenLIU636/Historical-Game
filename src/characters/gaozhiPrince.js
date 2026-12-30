import { gameText, gameTextStyle } from '../ui/gameFont.js';

export const purplePrince = {
  key: 'gaozhi-purple-prince', url: new URL('../../assets/5/GaozhiLeeRest.png', import.meta.url).href,
};
export const recliningPrince = {
  key: 'gaozhi-recline', url: new URL('../../assets/5/GaozhiRecline.png', import.meta.url).href,
};

// Anchor the foot of the quilt to the same point on the mattress in every pose.
const poses = {
  seated: [0, 7, 1024, 604],
  resting: [0, 656, 1024, 462],
  sleeping: [0, 1205, 1024, 319],
};

function prepareRecliningFrames(scene) {
  const key = 'gaozhi-lowering';
  if (scene.textures.exists(key)) return key;
  const source = scene.textures.get(recliningPrince.key).getSourceImage();
  const sheet = scene.textures.createCanvas(key, 1024, 720);
  const ctx = sheet.getContext();
  // These two drawings have extra blanket beyond his hands. Fit just that
  // section to the bed, preserving the proportions of his face and sleeves.
  function frame(name, x, y, h, row, height) {
    const seam = 790;
    const width = Math.round((seam - x) * height / h);
    ctx.drawImage(source, x, y, seam - x, h, 0, row, width, height);
    ctx.drawImage(source, seam, y, 696, h, width, row, 974 - width, height);
    sheet.add(name, 0, 0, row, 1024, height);
  }
  frame('lowering', 227, 6, 475, 0, 409);
  frame('eyes-closed', 215, 527, 334, 410, 303);
  sheet.refresh();
  return key;
}

function sleepLetters(scene) {
  const style = gameTextStyle(27, {
    fontStyle: 'bold', color: '#fff1c9', stroke: '#4e3120', strokeThickness: 3, padding: 4,
  });
  for (const [index, char] of Array.from('zZZ').entries()) {
    const letter = gameText(scene, 0, 0, char, style).setOrigin(0.5).setAlpha(0)
      .setName('gaozhi-sleep-' + index).setAngle(-11 + index * 8);
    scene.tweens.addCounter({
      from: 0, to: 1, delay: index * 390, duration: 2200, repeatDelay: 1050, repeat: -1,
      onUpdate: counter => {
        const t = counter.getValue();
        letter.setPosition(324 + index * 22 + 13 * t + Math.sin(t * Math.PI * 2) * 4, 302 - index * 17 - 68 * t)
          .setScale(0.68 + 0.16 * index + 0.22 * t)
          .setAlpha(Math.min(1, t * 5, (1 - t) * 3));
      },
    });
  }
}

export function seatPrince(scene, stage) {
  const sheet = scene.textures.get(purplePrince.key);
  const reclining = prepareRecliningFrames(scene);
  for (const [pose, frame] of Object.entries(poses)) {
    if (!sheet.has(pose)) sheet.add(pose, 0, ...frame);
  }
  const shadow = scene.add.ellipse(447, 459, 363, 17, 0x47200e, 0.35).setAngle(-2.6);
  const lee = scene.add.image(615, 453, purplePrince.key, 'seated').setName('gaozhi-lee')
    .setOrigin(0.9, 1).setScale(0.414).setAngle(-2.6).setTint(0xffefdf);
  // His head is at the left end of the sprite, not in the middle of the quilt.
  const head = scene.add.zone(310, 218, 1, 1);
  stage.add([shadow, lee, head]);

  function fallAsleep(onAsleep) {
    scene.time.delayedCall(200, () => lee.setFrame('resting'));
    scene.time.delayedCall(530, () => lee.setTexture(reclining, 'lowering'));
    scene.time.delayedCall(760, () => lee.setFrame('eyes-closed'));
    scene.time.delayedCall(1010, () => {
      lee.setTexture(purplePrince.key, 'sleeping');
      scene.tweens.add({
        targets: lee, y: 456, duration: 330, ease: 'Sine.easeOut',
        onComplete: () => {
          sleepLetters(scene);
          onAsleep();
        },
      });
    });
  }
  return { head, fallAsleep };
}
