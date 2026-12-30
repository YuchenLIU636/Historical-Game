import Phaser from 'phaser';

// Capture the battlefield or camp before adding a prompt so its text stays sharp.
export function createBlurredBackdrop(scene, width, height) {
  scene.children.depthSort();
  const world = scene.children.list.filter((object) => object.visible);
  const backdrop = scene.add.renderTexture(0, 0, width, height).setOrigin(0).draw(world);
  if (scene.game.renderer.type === Phaser.WEBGL) {
    backdrop.blurEffect = backdrop.postFX.addBlur(1, 2, 2, 1, 0xffffff, 3);
  } else {
    const texture = backdrop.texture;
    const softened = document.createElement('canvas');
    softened.width = width;
    softened.height = height;
    const context = softened.getContext('2d');
    if ('filter' in context) {
      context.filter = 'blur(4px)';
      context.drawImage(texture.canvas, 0, 0);
    } else {
      // Canvas renderers without filters still get a soft, smoothed backdrop.
      context.drawImage(texture.canvas, 0, 0, width / 4, height / 4);
      texture.context.clearRect(0, 0, width, height);
      texture.context.imageSmoothingEnabled = true;
      texture.context.drawImage(softened, 0, 0, width / 4, height / 4, 0, 0, width, height);
    }
    if ('filter' in context) {
      texture.context.clearRect(0, 0, width, height);
      texture.context.drawImage(softened, 0, 0);
    }
    softened.width = 0;
    softened.height = 0;
  }
  return backdrop;
}
