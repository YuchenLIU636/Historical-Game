export function preloadMountedCavalry(scene, riders) {
  Object.values(riders).forEach(({ texture, url, frameWidth, frameHeight, frameCount }) => {
    if (!scene.textures.exists(texture)) {
      scene.load.spritesheet(texture, url, {
        frameWidth,
        frameHeight,
        endFrame: frameCount - 1,
      });
    }
  });
}

export function createMountedCavalry(scene, rider, { x, y, height, startFrame = 0, name }) {
  const animationKey = `${rider.texture}-gallop`;
  if (!scene.anims.exists(animationKey)) {
    scene.anims.create({
      key: animationKey,
      frames: rider.frameDurationsMs.map((duration, frame) => ({
        key: rider.texture,
        frame,
        duration,
      })),
      duration: rider.frameDurationsMs.reduce((total, duration) => total + duration, 0),
      repeat: -1,
    });
  }

  // One scale and foot origin for the entire loop, including airborne frames.
  // Ignore the transparent canvas padding when choosing the visible rider height.
  return scene.add.sprite(x, y, rider.texture)
    .setName(name)
    .setOrigin(...rider.origin)
    .setScale(height / (rider.groundBaseline - rider.headTop))
    .setDepth(y)
    .play({ key: animationKey, startFrame });
}
