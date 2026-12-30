import { getParchmentSource } from '../ui/parchment.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { makeScrollPaper } from './jinyangScrollPaper.js';

// Each entry is one vertical column, in reading order from the right.
const columns = [
  '奉天承運皇帝詔曰：',
  '立代王楊侑為帝，',
  '尊大業皇帝楊廣', '為太上皇，',
  '唐國公李淵護衛有功，',
  '假黃鉞、使持節、',
  '大都督內外諸軍事、',
  '進位大丞相、進爵唐王。',
  '其長子隴西公', '李建成為世子，',
  '次子敦煌公', '李世民為秦國公。',
];

const width = 1024;
const height = 392;
const density = 2;

function surface(scene, key, w, h, paint) {
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, w * density, h * density);
    const ctx = texture.getContext();
    ctx.scale(density, density);
    paint(ctx);
    texture.refresh();
  }
  return scene.add.image(0, 0, key).setScale(1 / density);
}

function paintSilk(ctx, paper) {
  ctx.drawImage(paper, 0, 0, width, height);
  const gold = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, color] of [[0, '#9f531a'], [0.07, '#ffcc59'], [0.48, '#fff2b0'],
    [0.93, '#ffca56'], [1, '#ab6323']]) gold.addColorStop(at, color);
  ctx.globalAlpha = 0.63;
  ctx.fillStyle = gold;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 1;
  // Silk selvages and the narrow, interlocking gilt corner borders.
  for (const x of [0, width - 56]) {
    ctx.fillStyle = 'rgba(161,76,12,0.32)';
    ctx.fillRect(x, 0, 56, height);
  }
  for (const inset of [0, 5]) {
    ctx.strokeStyle = inset ? '#c2843a' : '#9f511c';
    ctx.lineWidth = inset ? 1 : 2;
    ctx.strokeRect(62 + inset, 16 + inset, width - 124 - inset * 2, height - 32 - inset * 2);
  }
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      ctx.save();
      ctx.translate(sx > 0 ? 62 : width - 62, sy > 0 ? 16 : height - 16);
      ctx.scale(sx, sy);
      ctx.strokeStyle = '#974918';
      ctx.lineWidth = 2;
      ctx.stroke(new Path2D('M0 31H12V12H31V0 M0 19H21V5 M5 21H19V0 M24 5V24H5'));
      ctx.restore();
    }
  }
}

function paintRoll(ctx) {
  // Turned wood, fitted brass collars and a highlight on the rolled silk.
  const band = (y, h, w, colors) => {
    const x = (54 - w) / 2;
    const light = ctx.createLinearGradient(x, 0, x + w, 0);
    colors.forEach((color, i) => light.addColorStop(i / (colors.length - 1), color));
    ctx.fillStyle = light;
    ctx.strokeStyle = '#713913';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(h / 2, 5));
    ctx.fill();
    ctx.stroke();
  };
  const wood = ['#34190e', '#984826', '#b96c37', '#79381b', '#3d1b0d'];
  const brass = ['#81401a', '#f0be5a', '#fff2a1', '#da9235', '#783a14'];
  band(2, height + 56, 22, wood);
  band(30, height, 40, ['#a65616', '#e4a337', '#ffe892', '#f2bc4a', '#ac5b14']);
  for (const edge of [30, height + 30]) {
    const side = edge === 30 ? -1 : 1;
    band(edge + side * 17 - 4, 8, 29, brass);
    band(edge - 6, 12, 47, wood);
    band(edge - 3, 6, 48, brass);
    band(edge - side * 12 - 1, 2, 40, brass);
  }
}

function imperialSeal(scene) {
  const square = scene.add.graphics().fillStyle(0xa02d1b, 0.92).fillRect(-27, -27, 54, 54);
  square.lineStyle(1.4, 0xffdc86).strokeRect(-24, -24, 48, 48);
  const stamp = scene.add.container(-398, 107, [square]).setName('imperial-seal').setAngle(-4);
  const style = gameTextStyle(19, { color: '#ffe098', resolution: 3 });
  [...'皇帝之寶'].forEach((char, index) => {
    stamp.add(gameText(scene, index < 2 ? 11 : -11, index % 2 ? 11 : -11, char, style).setOrigin(0.5));
  });
  return stamp.setAlpha(0);
}

function prepareEdict(scene, scroll) {
  const glyphs = [];
  columns.forEach((column, i) => {
    const x = i ? 319 - (i - 1) * 65 : 393;
    const ink = i ? '#3b2014' : '#902719';
    let y = i ? -143 : -146;
    for (const char of column) {
      const mark = /[、，。]/u.test(char);
      const size = mark ? 18 : i ? 31 : 34;
      const glyph = gameText(scene, mark ? x + 28 : x, mark ? y - 25 : y, char,
        gameTextStyle(size, { color: ink, padding: 3, resolution: 3 })).setOrigin(0.5).setVisible(false);
      if (char === '：') glyph.setAngle(90);
      glyphs.push(glyph);
      if (!mark) y += i ? 36 : 37;
    }
  });
  const seal = imperialSeal(scene);
  scroll.add([...glyphs, seal]);
  let shown = 0;
  return () => typeAdviceLine(scene, columns.join(''), prefix => {
    while (shown < prefix.length) glyphs[shown++].setVisible(true);
  }, () => {
    seal.setVisible(true).setScale(1.22);
    scene.tweens.add({ targets: seal, scale: 1, alpha: 1, duration: 270, ease: 'Cubic.easeOut' });
  }, 120);
}

export function imperialRoll(scene) {
  return surface(scene, 'imperial-roll', 54, height + 60, paintRoll);
}

export function createImperialScroll(scene) {
  const silk = surface(scene, 'imperial-silk', width, height,
    ctx => paintSilk(ctx, makeScrollPaper(getParchmentSource(scene))));
  const shadow = scene.add.rectangle(0, 9, width, height, 0x391304, 0.35);
  const left = imperialRoll(scene);
  const right = imperialRoll(scene);
  const scroll = scene.add.container(640, 483, [shadow, silk, left, right])
    .setName('imperial-scroll').setVisible(false);
  const ink = scene.add.container(0, 0).setName('imperial-ink');
  scroll.add(ink);
  const read = prepareEdict(scene, ink);

  function unroll(t, hands) {
    scroll.setVisible(t > 0).setAlpha(Math.min(1, t * 5));
    scroll.setPosition(hands.x + (640 - hands.x) * t, hands.y + (483 - hands.y) * t);
    scroll.setScale(0.08 + t * 0.92);
    // Crop at the moving rollers, keeping the silk pattern and calligraphy at full width.
    const half = Math.round(30 + (width / 2 - 30) * t);
    // As the rollers close, take each column out of view behind its spindle.
    for (const item of ink.list) {
      if (Math.abs(item.x) >= half) item.setVisible(false);
    }
    silk.setCrop((width / 2 - half) * density, 0, 2 * half * density, height * density);
    shadow.displayWidth = 2 * half;
    left.x = -half;
    right.x = half;
  }
  return { unroll, read };
}
