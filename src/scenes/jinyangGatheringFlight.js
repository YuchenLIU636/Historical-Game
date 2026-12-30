const MONEY = 'gathering-money-bag';
const PEI = 'residence-pei-ji';
// The opaque originals are trimmed to their subject and matted with the same
// edge-connected white removal as the camp characters. Keep the original Pei art.
const IMAGES = [
  [MONEY, new URL('../../assets/2/LeeMoney-flight.png', import.meta.url).href],
  ['gathering-npc1', new URL('../../assets/2/NPC/NPC1-flight.png', import.meta.url).href],
  ['gathering-npc2', new URL('../../assets/2/NPC/NPC2-flight.png', import.meta.url).href],
  ['gathering-npc3', new URL('../../assets/2/NPC/NPC3-flight.png', import.meta.url).href],
  [PEI, new URL('../../assets/2/Peiji/Peiji.png', import.meta.url).href],
];

export function preloadGatheringFlight(scene) {
  for (const [key, url] of IMAGES) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

// Start off the left, top, right and bottom edges, respectively.
const VISITORS = [
  { key: 'gathering-npc1', name: 'npc1', startX: -0.12, startY: 0.34, tilt: -8,
    skin: [255, 248, 242], collar: [65, 177, 77, 184, 96, 170] },
  { key: 'gathering-npc2', name: 'npc2', startX: 0.62, startY: -0.23, tilt: 5,
    skin: [255, 251, 247], collar: [78, 187, 90, 199, 109, 184] },
  { key: 'gathering-npc3', name: 'npc3', startX: 1.12, startY: 0.59, tilt: 8,
    skin: [254, 246, 239], collar: [65, 189, 80, 199, 98, 185] },
  { key: PEI, name: 'pei', startX: 0.40, startY: 1.24, tilt: -4,
    skin: [255, 238, 226], collar: [62, 190, 80, 197, 99, 188] },
];

// Median cheek RGB sampled from LeeNight.png. Each source cheek uses the same
// sampling band. Collar landmarks are measured on a 450px-high figure.
const NIGHT_SKIN = [183, 170, 161];
const NIGHT_FACE_STRENGTH = 0.16;
const saturate = value => Math.max(0, Math.min(1, value));

function visitorTexture(scene, visitor) {
  const key = 'gathering-night-' + visitor.name;
  if (scene.textures.exists(key)) return key;
  const source = scene.textures.get(visitor.key);
  if (visitor.key === PEI && !source.has('figure')) source.add('figure', 0, 775, 274, 615, 1582);
  const frame = source.get(visitor.key === PEI ? 'figure' : undefined);
  const { cutX, cutY, cutWidth: w, cutHeight: h } = frame;
  const texture = scene.textures.createCanvas(key, w, h);
  const ctx = texture.getContext();
  ctx.drawImage(frame.source.image, cutX, cutY, w, h, 0, 0, w, h);
  const unit = h / 450;
  const top = Math.floor(82 * unit);
  const [lx, ly, cx, cy, rx, ry] = visitor.collar;
  const face = ctx.getImageData(0, top, w, Math.ceil(cy * unit) - top);
  const gain = NIGHT_SKIN.map((value, channel) => value / visitor.skin[channel]);
  const pixels = face.data;
  for (let x = 0; x < w; x++) {
    const u = (x + 0.5) / unit;
    const edge = u < cx ? ly + (cy - ly) * saturate((u - lx) / (cx - lx))
      : cy + (ry - cy) * saturate((u - cx) / (rx - cx));
    for (let y = 0; y < face.height; y++) {
      const i = (y * w + x) * 4;
      const v = (top + y + 0.5) / unit;
      if (!pixels[i + 3] || v >= edge) continue;
      const light = pixels[i] * 0.2126 + pixels[i + 1] * 0.7152 + pixels[i + 2] * 0.0722;
      // Keep ink and hair dark, with a feather at the collar and soft light across the cheek.
      const amount = NIGHT_FACE_STRENGTH * saturate((light - 74) / 76) * saturate((edge - v) / 1.25);
      const cheekLight = 1 + 0.055 * (0.5 - saturate((v - 103) / 88));
      for (let c = 0; c < 3; c++) pixels[i + c] *= 1 + amount * (gain[c] * cheekLight - 1);
    }
  }
  ctx.putImageData(face, 0, top);
  texture.refresh();
  return key;
}

export function playGatheringFlight(scene, x, y, onComplete) {
  const { width, height } = scene.scale;
  function arrive(index) {
    const visitor = VISITORS[index];
    const { name, startX, startY, tilt } = visitor;
    const figure = scene.add.image(width * startX, height * startY, visitorTexture(scene, visitor))
      .setName(`gathering-arrival-${name}`).setDepth(6).setAngle(tilt);
    figure.setScale(190 / figure.height);
    scene.tweens.add({
      targets: figure, x, y, angle: 0, ease: 'Sine.easeOut', duration: 1150,
      // Stay legible during the entrance, then contract as the figure reaches the paper.
      scaleX: { value: 0, ease: 'Cubic.easeIn' }, scaleY: { value: 0, ease: 'Cubic.easeIn' },
      onComplete: () => {
        figure.destroy();
        if (index + 1 < VISITORS.length) arrive(index + 1);
        else onComplete();
      },
    });
  }

  const directions = [-150, -86, -29, 27, 93, 153];
  let remaining = directions.length;
  directions.forEach((direction, i) => {
    const radians = direction * Math.PI / 180;
    const dx = Math.cos(radians), dy = Math.sin(radians);
    // Intersect a padded viewport so even a rotating bag exits before the arrivals.
    const edgeX = dx > 0 ? width + 80 : -80;
    const edgeY = dy > 0 ? height + 80 : -80;
    const distance = Math.min((edgeX - x) / dx, (edgeY - y) / dy);
    const bag = scene.add.image(x, y, MONEY).setDepth(6).setName(`gathering-money-${i + 1}`);
    bag.setScale(68 / bag.height).setVisible(false);
    scene.tweens.add({
      targets: bag, x: x + dx * distance, y: y + dy * distance, angle: dx * 32,
      delay: i * 36, duration: 1040, ease: 'Quad.easeIn',
      onStart: () => bag.setVisible(true),
      onComplete: () => {
        bag.destroy();
        if (--remaining === 0) arrive(0);
      },
    });
  });
}
