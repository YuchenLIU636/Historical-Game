import Phaser from 'phaser';

// The valance and poles stay fixed. Only redraw the cloth between the poles
// while it is moving, in the 2048 × 1152 source coordinates of bg.5.1.
const left = 1320, top = 321, width = 512, height = 410;
const key = 'gaozhi-curtain';

function edgeAt(y, side, open) {
  const v = y / height;
  const seam = 1573 - left - 17 * v;
  const pull = 134 * Math.sin(1.9 * v ** 0.76) * open;
  return seam + side * (v * v * 11 + pull);
}

export function createCurtain(scene, room) {
  const fabric = room.texture.getSourceImage();
  const outside = scene.textures.get('camp-out-intro-background').getSourceImage();
  const texture = scene.textures.createCanvas(key, width, height);
  const ctx = texture.getContext();
  const scale = room.scaleX;
  const curtain = scene.add.image((left - room.frame.cutX) * scale, top * scale, key)
    .setName(key).setOrigin(0).setScale(scale).setVisible(false);

  // A walking figure can pass in front of the left flap, then behind the right.
  const stencil = scene.make.graphics({ add: false });
  const mask = stencil.createGeometryMask();
  const hem = new Path2D('M0 0H512V409L385 401L242 396L140 399L0 385Z');

  function paint(open) {
    const rim = [];
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.clip(hem);
    ctx.drawImage(outside, 128, 4, 780, 625, 0, 0, width, height);
    ctx.fillStyle = 'rgba(14,17,36,0.36)';
    ctx.fillRect(0, 0, width, height);
    for (let y = 0; y < height; y += 2) {
      const l = edgeAt(y, -1, open);
      const r = edgeAt(y, 1, open);
      const l0 = edgeAt(y, -1, 0);
      const r0 = edgeAt(y, 1, 0);
      // Gather towards each post. The folds fan out below the fixed top seam.
      ctx.drawImage(fabric, left, top + y, l0, 2, 0, y, l, 2);
      ctx.drawImage(fabric, left + r0, top + y, width - r0, 2, r, y, width - r, 2);
      ctx.fillStyle = 'rgba(33,15,13,' + 0.57 * open + ')';
      ctx.fillRect(l - 4, y, 4, 2);
      ctx.fillRect(r, y, 4, 2);
      if (y % 8 === 0) rim.push({ x: curtain.x + r * scale, y: curtain.y + y * scale });
    }
    ctx.restore();
    texture.refresh();
    stencil.clear().fillStyle(0xffffff).fillPoints([
      { x: 0, y: 0 }, { x: rim[0].x, y: 0 }, ...rim,
      { x: rim.at(-1).x, y: scene.scale.height }, { x: 0, y: scene.scale.height },
    ], true);
  }

  function move(opening, done) {
    curtain.setVisible(true);
    scene.tweens.addCounter({
      from: 0, to: 1, duration: opening ? 710 : 880, ease: 'Sine.easeInOut',
      onUpdate: tween => {
        const t = tween.getValue();
        const open = opening ? t : 1 - t;
        paint(open + 0.043 * Math.sin(t * Math.PI * 3) * Math.sin(t * Math.PI));
        curtain.setAlpha(Phaser.Math.SmoothStep(open, 0, 0.12));
      },
      onComplete: done,
    });
  }
  function release() {
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, release);
    mask.destroy();
    stencil.destroy();
    curtain.destroy();
    scene.textures.remove(key);
  }
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, release);
  return {
    mask,
    open: () => move(true),
    close: onClosed => move(false, () => {
      release();
      onClosed();
    }),
  };
}
