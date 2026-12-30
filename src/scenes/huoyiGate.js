// Coordinates follow the inner masonry of the 2048 × 1152 illustration.
const key = 'huoyi-closing-gate';
const arch = new Path2D(
  'M813 821 L818 665 C823 597 888 544 958 548 Q1030 550 1057 633 L1057 660 L1052 822 Z',
);

function paintLeaf(ctx) {
  const wood = ['#79462b', '#884d30', '#804327', '#874f30', '#78412a', '#88492c'];
  wood.forEach((color, i) => {
    const x = i * 20;
    ctx.fillStyle = color;
    ctx.fillRect(x, 0, 20, 280);
    ctx.fillStyle = '#311d18';
    ctx.fillRect(x, 0, 1.8, 280);
    ctx.fillStyle = '#cd895c';
    ctx.fillRect(x + 2, 0, 1, 280);
    // Grain stays fixed to the moving planks.
    for (let j = 0; j < 16; j++) {
      ctx.fillStyle = j % 2 ? '#411f164a' : '#edb17035';
      ctx.fillRect(x + 5 + (j * 7 + i) % 14, (i * 43 + j * 61) % 264, 1, 12 + j * 2);
    }
  });
  const brass = ctx.createLinearGradient(0, -4, 0, 4);
  brass.addColorStop(0, '#ffdb83');
  brass.addColorStop(1, '#895024');
  function stud(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = brass;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#281712';
    ctx.stroke();
    ctx.restore();
  }
  for (const y of [74, 138, 210, 268]) {
    ctx.fillStyle = '#241917';
    ctx.fillRect(0, y - 6, 120, 14);
    ctx.fillStyle = '#493931';
    ctx.fillRect(0, y - 4, 120, 9);
    ctx.fillStyle = '#a4845e';
    ctx.fillRect(0, y - 5, 120, 1);
    for (let x = 10; x < 120; x += 20) stud(x, y);
  }
  ctx.fillStyle = '#311b12';
  ctx.fillRect(115, 0, 5, 280);
  ctx.fillStyle = '#4c3320';
  ctx.beginPath();
  ctx.arc(97, 164, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(97, 175, 11, 0, Math.PI * 2);
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#231713';
  ctx.stroke();
  ctx.lineWidth = 3.6;
  ctx.strokeStyle = '#d69d56';
  ctx.stroke();
  stud(97, 164);
}

export function closeHuoyiGate(scene, onClosed) {
  const texture = scene.textures.exists(key) ? scene.textures.get(key)
    : scene.textures.createCanvas(key, 256, 288);
  const ctx = texture.getContext();
  const scale = scene.scale.width / 2048;
  const leaf = document.createElement('canvas');
  leaf.width = 120;
  leaf.height = 280;
  paintLeaf(leaf.getContext('2d'));
  function render(progress) {
    ctx.clearRect(0, 0, 256, 288);
    ctx.save();
    ctx.translate(-808, -540);
    ctx.clip(arch);
    // The free edges descend to the sill as both doors swing out of the tunnel.
    const angle = progress * Math.PI / 2;
    const span = Math.sin(angle);
    const lift = -0.15 * Math.cos(angle);
    for (const side of [1, -1]) {
      ctx.save();
      ctx.transform(side * span, lift, -0.024, 1, side === 1 ? 813 : 1052, 822);
      ctx.drawImage(leaf, 0, -280);
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-atop';
    const shadow = ctx.createRadialGradient(960, 726, 36, 960, 726, 190);
    shadow.addColorStop(0, 'rgba(31, 18, 11, 0.04)');
    shadow.addColorStop(1, 'rgba(22, 15, 14, 0.68)');
    ctx.fillStyle = shadow;
    ctx.fill(arch);
    ctx.lineWidth = 9;
    ctx.strokeStyle = 'rgba(20, 11, 9, 0.75)';
    ctx.stroke(arch);
    ctx.restore();
    texture.refresh();
  }
  render(0);
  scene.add.image(808 * scale, 540 * scale, key).setOrigin(0).setScale(scale).setName(key);
  scene.tweens.addCounter({
    from: 0, to: 1, duration: 1020, ease: 'Sine.easeInOut',
    onUpdate: tween => render(tween.getValue()),
    onComplete: () => scene.time.delayedCall(430, onClosed),
  });
}
