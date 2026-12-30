export function preloadWallEmperor(scene) {
  if (!scene.textures.exists('sui-back')) {
    scene.load.image('sui-back', new URL('../../assets/EmperorSui/SuiBack.jpg', import.meta.url).href);
  }
}

export function createWallEmperor(scene, depth = 0) {
  const footX = scene.scale.width / 2;
  const footY = 640;
  // Both views share the same battlements. The art is 1509 px from crown to soles.
  const scale = 360 / 1509;
  scene.add.ellipse(footX, footY - 2, 360 * scale, 45 * scale, 0x392f26, 0.15).setDepth(depth);
  const emperor = scene.add.image(footX, footY, 'sui-back').setName('wall-emperor').setDepth(depth);
  return emperor.setOrigin(1064.5 / emperor.width, 1816 / emperor.height).setScale(scale);
}
