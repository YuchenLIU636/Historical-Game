import equipment from '../../assets/war/equipment/lee-waist-dao-v2.json';

const TEXTURE_KEY = 'lee-waist-dao';

export function preloadMountedDao(scene) {
  if (!scene.textures.exists(TEXTURE_KEY)) {
    scene.load.image(
      TEXTURE_KEY,
      new URL('../../assets/war/equipment/lee-waist-dao.png', import.meta.url).href,
    );
  }
}

export function attachMountedDao(scene, rider, attachment = equipment.attachmentIn640Frame) {
  const dao = scene.add.image(0, 0, TEXTURE_KEY)
    .setName('lee-waist-dao')
    .setOrigin(
      equipment.assetAttachment[0] / equipment.assetCanvas[0],
      equipment.assetAttachment[1] / equipment.assetCanvas[1],
    );

  // Anchor the leather belt-tab end to the waist belt. The scabbard can hang
  // along the outside of the leg without treating the thigh as its mount.
  const sync = () => {
    const [waistX, waistY] = attachment;
    const scale = equipment.displayHeightIn640Frame / equipment.visibleSourceHeight;
    dao.setPosition(
      rider.x + (waistX - rider.displayOriginX) * rider.scaleX,
      rider.y + (waistY - rider.displayOriginY) * rider.scaleY,
    )
      .setScale(rider.scaleX * scale, rider.scaleY * scale)
      .setDepth(rider.depth + 0.1)
      .setVisible(rider.visible)
      .setAlpha(rider.alpha);
  };
  const destroyDao = () => dao.destroy();

  scene.events.on('postupdate', sync);
  rider.once('destroy', destroyDao);
  dao.once('destroy', () => {
    scene.events.off('postupdate', sync);
    rider.off('destroy', destroyDao);
  });
  sync();
  return dao;
}
