const atlasKey = 'jinyang-uprising-crowd';
const atlasUrl = new URL('../../assets/2/uprising-crowd.webp', import.meta.url).href;
const framesPerArm = 13;

// Each atlas row contains one painted arm, from almost upright to fully lowered.
// Positions are measured on the original 1344 × 756 gate painting.
const arms = [
  { x: 298, y: 518, width: 107, height: 184, delay: 40, lower: 300, lift: 260 },
  { x: 548, y: 637, width: 84, height: 104, delay: 180, lower: 270, lift: 245 },
  { x: 708, y: 636, width: 86, height: 118, delay: 75, lower: 280, lift: 240 },
  { x: 838, y: 610, width: 70, height: 85, delay: 235, lower: 250, lift: 225 },
  { x: 1010, y: 550, width: 148, height: 180, delay: 0, lower: 325, lift: 275 },
];

export function preloadUprisingCrowd(scene) {
  if (!scene.textures.exists(atlasKey)) scene.load.image(atlasKey, atlasUrl);
}

export function createUprisingCrowd(scene, stage, background) {
  const texture = scene.textures.get(atlasKey);
  const left = background.x - background.displayOriginX * background.scaleX;
  const top = background.y - background.displayOriginY * background.scaleY;
  let atlasY = 0;
  const sleeves = arms.map((arm, index) => {
    const names = [];
    for (let pose = 0; pose < framesPerArm; pose++) {
      const name = `arm-${index}-${pose}`;
      if (!texture.has(name)) {
        texture.add(name, 0, pose * arm.width, atlasY, arm.width, arm.height);
      }
      names.push(name);
    }
    atlasY += arm.height;
    const patch = scene.add.image(left + arm.x * background.scaleX, top + arm.y * background.scaleY,
      atlasKey, names[0]).setOrigin(0).setScale(background.scaleX, background.scaleY).setVisible(false);
    stage.add(patch);
    return { arm, names, patch };
  });

  let played = false;
  function cheer() {
    if (played) return;
    played = true;
    for (const { arm, names, patch } of sleeves) {
      const duration = arm.lower + arm.lift;
      scene.tweens.addCounter({
        from: 0, to: duration, duration, delay: arm.delay,
        onUpdate(tween) {
          const ms = tween.getValue();
          const lowered = ms < arm.lower ? ms / arm.lower : (duration - ms) / arm.lift;
          const phase = (1 - Math.cos(Math.PI * lowered)) / 2;
          const pose = Math.round(phase * framesPerArm) - 1;
          if (pose < 0) {
            patch.setVisible(false);
          } else {
            patch.setFrame(names[pose]).setVisible(true);
          }
        },
        // At rest the original painted fist is visible again at its exact initial position.
        onComplete: () => patch.setVisible(false),
      });
    }
  }
  return { cheer };
}
