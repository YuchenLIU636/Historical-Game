// Both attack sheets use the original rider's 640 × 640 cells. Keep the riding
// sprite's origin and scale when changing textures. Muzzle coordinates are
// measured from the cell's top left. Both projectiles face left at zero rotation.
export const TUJUE_ATTACKS = {
  bow: {
    texture: 'tujue-bow-turn-shot',
    sheetUrl: new URL('../../assets/war/animations/tujue-bow-turn-shot.png', import.meta.url).href,
    durations: [80, 80, 100, 80, 90, 100, 90, 100, 130, 40, 60, 80, 100, 80],
    releaseFrame: 9,
    muzzle: [190, 198],
    projectileTexture: 'tujue-arrow-projectile',
    projectileUrl: new URL('../../assets/war/animations/tujue-arrow-projectile.png', import.meta.url).href,
    projectileWidth: 162,
    // The shaft still crosses the bow rest on the first released frame.
    projectileOriginX: 0.44,
  },
  spear: {
    texture: 'tujue-spear-turn-throw',
    sheetUrl: new URL('../../assets/war/animations/tujue-spear-turn-throw.png', import.meta.url).href,
    durations: [80, 80, 90, 90, 100, 110, 110, 60, 50, 60, 80, 90, 100, 130],
    releaseFrame: 8,
    // The heel of the shaft has just cleared the opened fingertips.
    muzzle: [200, 175],
    projectileTexture: 'tujue-spear-projectile',
    projectileUrl: new URL('../../assets/war/animations/tujue-spear-projectile.png', import.meta.url).href,
    projectileWidth: 258,
    projectileOriginX: 1,
  },
};

// Keep the reviewed arrowhead and fletching. A thicker ink silhouette and
// a short tapered wake help a fast arrow read against the scrolling grass.
export function enemyArrowFlightTexture(scene) {
  const key = 'tujue-arrow-in-flight';
  if (scene.textures.exists(key)) return key;
  const source = scene.textures.get(TUJUE_ATTACKS.bow.projectileTexture).getSourceImage();
  const bodyHeight = source.height * 2;
  const width = source.width + 74;
  const height = bodyHeight + 8;
  const texture = scene.textures.createCanvas(key, width, height);
  const ctx = texture.getContext();
  for (const offsetY of [-2, 0, 2]) {
    ctx.drawImage(source, 0, 4 + offsetY, source.width, bodyHeight);
  }
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#351c14';
  ctx.fillRect(0, 0, source.width, height);
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(source, 0, 4, source.width, bodyHeight);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(80, 31, 18, 0.35)';
  ctx.fillRect(0, 0, source.width, height);

  ctx.globalCompositeOperation = 'destination-over';
  const tail = source.width - 6;
  const mid = height / 2;
  const wake = ctx.createLinearGradient(tail, 0, width, 0);
  wake.addColorStop(0, '#f9d690');
  wake.addColorStop(0.45, 'rgba(181, 103, 49, 0.7)');
  wake.addColorStop(1, 'rgba(154, 77, 42, 0)');
  ctx.fillStyle = wake;
  ctx.beginPath();
  ctx.moveTo(tail, mid - 3.5);
  ctx.lineTo(width, mid);
  ctx.lineTo(tail, mid + 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  texture.refresh();
  return key;
}

export function preloadTujueAttacks(scene) {
  for (const attack of Object.values(TUJUE_ATTACKS)) {
    if (!scene.textures.exists(attack.texture)) {
      scene.load.spritesheet(attack.texture, attack.sheetUrl, {
        frameWidth: 640,
        frameHeight: 640,
        endFrame: attack.durations.length - 1,
      });
    }
    if (!scene.textures.exists(attack.projectileTexture)) {
      scene.load.image(attack.projectileTexture, attack.projectileUrl);
    }
  }
}
