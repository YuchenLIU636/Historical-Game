import equipment from '../../assets/war/equipment/lee-back-bow-v1.json';

const TEXTURE_KEY = 'lee-back-bow-v1';

export function preloadMountedBow(scene) {
  if (!scene.textures.exists(TEXTURE_KEY)) {
    scene.load.image(
      TEXTURE_KEY,
      new URL('../../assets/war/equipment/lee-back-bow-v1.png', import.meta.url).href,
    );
  }
}

export function attachMountedBow(scene, rider, attachment = equipment.attachmentIn640Frame) {
  const bow = scene.add.image(0, 0, TEXTURE_KEY)
    .setName('lee-back-bow')
    .setOrigin(
      equipment.assetAttachment[0] / equipment.assetCanvas[0],
      equipment.assetAttachment[1] / equipment.assetCanvas[1],
    )
    .setAngle(equipment.angleDegrees);

  // A separate carried prop, behind the unchanged rider and existing quiver.
  // One shared attachment follows the riding sprite; no new motion is added.
  const sync = () => {
    const [backX, backY] = attachment;
    const scale = equipment.displayHeightIn640Frame / equipment.visibleSourceHeight;
    bow.setPosition(
      rider.x + (backX - rider.displayOriginX) * rider.scaleX,
      rider.y + (backY - rider.displayOriginY) * rider.scaleY,
    )
      .setScale(rider.scaleX * scale, rider.scaleY * scale)
      .setDepth(rider.depth + equipment.depthOffset)
      .setVisible(rider.visible)
      .setAlpha(rider.alpha);
  };
  const destroyBow = () => bow.destroy();

  scene.events.on('postupdate', sync);
  rider.once('destroy', destroyBow);
  bow.once('destroy', () => {
    scene.events.off('postupdate', sync);
    rider.off('destroy', destroyBow);
  });
  sync();
  return bow;
}
