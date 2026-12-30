import Phaser from 'phaser';

// Each line starts on a viewport edge and tapers to a point along a ray from the centre.
// Coordinates run from -1 to 1. The third value is the fraction of the ray left clear.
const EDGE_LINES = [
  [-1, -0.69, 0.71], [-0.78, -1, 0.80], [-0.69, -1, 0.88],
  [-0.18, -1, 0.84], [0.54, -1, 0.75], [0.71, -1, 0.87],
  [1, -0.56, 0.72], [1, -0.39, 0.86], [1, 0.45, 0.77],
  [0.81, 1, 0.73], [0.69, 1, 0.86], [0.22, 1, 0.81],
  [-0.56, 1, 0.75], [-1, 0.71, 0.84], [-1, 0.57, 0.72],
];

// Extra space lets the travelling feather taper back to transparent beyond the
// corners of its moving frame. A scaled, tightly cropped vignette would have a box edge.
const OUTER_RADIUS = 2.15;

function vignetteTexture(scene, { clearRadius = 0.65, edgeAlpha = 0.7, lineAlpha = 0.62 } = {}, moving = false) {
  const { width, height } = scene.scale;
  const key = `advice-vignette-${width}x${height}-${clearRadius}-${edgeAlpha}-${lineAlpha}${moving ? '-outward' : ''}`;
  if (!scene.textures.exists(key)) {
    const extent = moving ? OUTER_RADIUS : 1;
    const resolution = moving ? 0.5 : 1;
    const texture = scene.textures.createCanvas(key, Math.ceil(width * extent * resolution), Math.ceil(height * extent * resolution));
    const ctx = texture.getContext();
    const halfW = width * resolution / 2;
    const halfH = height * resolution / 2;
    ctx.save();
    ctx.translate(texture.width / 2, texture.height / 2);
    ctx.save();
    ctx.scale(halfW, halfH);
    const radius = moving ? OUTER_RADIUS : Math.SQRT2;
    const corner = (Math.SQRT2 - clearRadius) / (radius - clearRadius);
    const feather = ctx.createRadialGradient(0, 0, clearRadius, 0, 0, radius);
    for (const [stop, weight] of [[0, 0], [0.20, 0.07], [0.48, 0.44], [0.78, 0.82], [1, 1]]) {
      feather.addColorStop(stop * corner, `rgba(255,255,255,${edgeAlpha * weight})`);
    }
    if (moving) {
      for (const [stop, weight] of [[0.25, 0.83], [0.65, 0.22], [1, 0]]) {
        feather.addColorStop(corner + (1 - corner) * stop, `rgba(255,255,255,${edgeAlpha * weight})`);
      }
    }
    ctx.fillStyle = feather;
    ctx.fillRect(-extent, -extent, extent * 2, extent * 2);
    ctx.restore();

    for (const [edgeX, edgeY, inner] of EDGE_LINES) {
      const x = edgeX * halfW * 1.01;
      const y = edgeY * halfH * 1.01;
      const length = Math.hypot(x, y);
      const halfThickness = height * resolution * 0.0028;
      const nx = -y / length * halfThickness;
      const ny = x / length * halfThickness;
      const light = ctx.createLinearGradient(x * inner, y * inner, x, y);
      light.addColorStop(0, 'rgba(255,255,255,0)');
      light.addColorStop(1, `rgba(255,255,255,${lineAlpha})`);
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.moveTo(x * inner, y * inner);
      ctx.lineTo(x + nx, y + ny);
      ctx.lineTo(x - nx, y - ny);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    texture.refresh();
  }
  return key;
}

export function createAdviceVignette(scene, style) {
  return scene.add.image(0, 0, vignetteTexture(scene, style)).setName('advice-vignette').setOrigin(0).setScrollFactor(0);
}

function reflectionShadeTexture(scene) {
  const key = 'camp-reflection-soft-shadow';
  if (scene.textures.exists(key)) return key;
  const size = 256;
  const radius = size / 2;
  const texture = scene.textures.createCanvas(key, size, size);
  const ctx = texture.getContext();
  const gradient = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
  for (let i = 0; i <= 16; i++) {
    const stop = i / 16;
    gradient.addColorStop(stop, `rgba(7,10,16,${1 - Phaser.Math.SmoothStep(stop, 0, 1)})`);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  texture.refresh();
  return key;
}

export function playCampReflectionTransition(scene, duration, onComplete) {
  const { width, height } = scene.scale;
  const ambient = scene.add.rectangle(0, 0, width, height, 0x070a10).setName('reflection-ambient-shade').setAlpha(0);
  const shade = scene.add.image(0, 0, reflectionShadeTexture(scene)).setName('reflection-shade')
    .setDisplaySize(width * Math.SQRT2, height * Math.SQRT2).setAlpha(0);
  const softFeather = { clearRadius: 0.35, edgeAlpha: 0.16, lineAlpha: 0.08 };
  const wave = scene.add.image(0, 0, vignetteTexture(scene, softFeather, true))
    .setName('reflection-feather').setScale(0.08).setAlpha(0);
  const rim = createAdviceVignette(scene).setPosition(-width / 2, -height / 2).setAlpha(0);
  const layer = scene.add.container(width / 2, height / 2, [ambient, shade, wave, rim]).setScrollFactor(0);

  scene.tweens.addCounter({
    from: 0, to: 1, duration, ease: 'Sine.easeInOut',
    onUpdate: tween => {
      const progress = tween.getValue();
      layer.setScale(1 / scene.cameras.main.zoom);
      // The centre falls into shade a little ahead of the surroundings. Spread that
      // difference over the whole view so there is no moving outline around the fire.
      const darken = Phaser.Math.SmoothStep(progress, 0.10, 0.85);
      const settle = Phaser.Math.SmoothStep(progress, 0.82, 1);
      ambient.setAlpha(0.61 * darken - 0.03 * settle);
      const centreLead = Phaser.Math.SmoothStep(progress, 0, 0.36);
      shade.setAlpha(0.15 * centreLead * (1 - Phaser.Math.SmoothStep(progress, 0.42, 0.95)));
      const rimOpacity = Phaser.Math.SmoothStep(progress, 0.54, 1);
      wave.setScale(Phaser.Math.Linear(0.08, 2, progress))
        .setAlpha(Phaser.Math.SmoothStep(progress, 0.035, 0.47) * (1 - rimOpacity));
      rim.setAlpha(rimOpacity);
    },
    onComplete: () => {
      rim.setAlpha(1);
      shade.destroy();
      wave.destroy();
      onComplete(layer);
    },
  });
  return layer;
}
