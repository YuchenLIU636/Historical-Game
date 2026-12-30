import { makeScrollPaper } from '../scenes/jinyangScrollPaper.js';
import { getParchmentSource } from './parchment.js';

const actions = [
  ['continue', '繼續遊戲', '關閉選單，返回當前場景'],
  ['home', '返回遊戲主頁', '儲存進度並退出遊戲'],
  ['restart', '重新開始', '從第一關重新開始'],
  ['archive', '遊戲說明', '查看遊戲規則和背景'],
  ['controls', '操作說明', '查看鍵盤按鍵'],
];

function lettering(scene, x, y, text, size, color) {
  return scene.add.text(x, y, text, {
    fontFamily: 'TianceKai, "Kaiti TC", STKaiti, KaiTi, serif', fontSize: size + 'px',
    resolution: 2, color, padding: 4,
  }).setOrigin(0.5);
}

export function menuToggle(scene) {
  const plaque = scene.add.graphics();
  plaque.fillStyle(0x150d07, 0.42).fillRoundedRect(-45, -20, 90, 46, 10);
  plaque.fillStyle(0x37251c, 0.96).fillRoundedRect(-45, -23, 90, 46, 10)
    .lineStyle(1.6, 0xe6ba72).strokeRoundedRect(-44, -22, 88, 44, 9)
    .lineStyle(1, 0xa97b48).strokeRoundedRect(-40, -18, 80, 36, 6);
  for (const y of [-7, 0, 7]) plaque.lineStyle(2.2, 0xffd98e).lineBetween(-32, y, -14, y);
  const text = lettering(scene, 14, 0, '選單', 22, '#ffedc5');
  const toggle = scene.add.container(scene.scale.width - 61, 38, [plaque, text])
    .setName('menu-toggle').setSize(92, 48).setInteractive({ useHandCursor: true });
  toggle.on('pointerover', () => toggle.setScale(1.05))
    .on('pointerout', () => toggle.setScale(1));
  return toggle;
}

// Use the same woven silk and paper as the handscroll on Li Shimin's desk.
function scroll(scene) {
  const width = 452, height = 564;
  if (!scene.textures.exists('menu-silk')) {
    const paper = makeScrollPaper(getParchmentSource(scene));
    const cloth = scene.textures.createCanvas('menu-silk', width * 2, height * 2);
    const ctx = cloth.getContext();
    for (let y = 0; y < height * 2; y += paper.height) ctx.drawImage(paper, 0, y, width * 2, paper.height);
    const shade = ctx.createLinearGradient(0, 0, 0, height * 2);
    for (const [t, a] of [[0, 0.6], [0.08, 0], [0.92, 0], [1, 0.6]]) {
      shade.addColorStop(t, 'rgba(77,36,12,' + a + ')');
    }
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width * 2, height * 2);
    cloth.refresh();

    const spindle = scene.textures.createCanvas('menu-roller', 1024, 80);
    const wood = spindle.getContext();
    function band(x, y, w, h, colors) {
      const glaze = wood.createLinearGradient(0, y, 0, y + h);
      colors.forEach((color, i) => glaze.addColorStop(i / (colors.length - 1), color));
      wood.fillStyle = glaze;
      wood.beginPath();
      wood.roundRect(x, y, w, h, 5);
      wood.fill();
      wood.strokeStyle = '#502e17';
      wood.lineWidth = 2;
      wood.stroke();
    }
    const bronze = ['#835526', '#ffe39e', '#cb9144', '#7a461f', '#d7a556'];
    band(4, 20, 1016, 40, ['#3b1f12', '#b47842', '#623019', '#321910']);
    band(58, 8, 908, 64, ['#9a6630', '#ffecbb', '#e9c488', '#c28e50', '#71401e']);
    for (const left of [true, false]) {
      band(left ? 8 : 984, 14, 32, 52, bronze);
      band(left ? 55 : 917, 6, 52, 68, ['#251916', '#865033', '#5c2919', '#301a12']);
      for (const x of [58, 94]) band(left ? x : 1014 - x, 6, 10, 68, bronze);
    }
    spindle.refresh();
  }
  return scene.add.image(640, 360, 'menu-silk').setScale(0.5);
}

function emblem(scene, id) {
  const mark = scene.add.graphics().setPosition(-130, 0).lineStyle(2.2, 0x943c24);
  if (id === 'continue') {
    mark.strokeCircle(0, 0, 15).fillStyle(0x943c24).fillTriangle(-4, -8, 8, 0, -4, 8);
  } else if (id === 'home') {
    mark.beginPath().moveTo(-17, -2).lineTo(0, -15).lineTo(17, -2).strokePath()
      .strokeRoundedRect(-12, -4, 24, 18, 2).strokeRect(-4, 3, 8, 11);
  } else if (id === 'restart') {
    mark.fillStyle(0x943c24);
    for (const d of [-1, 1]) {
      const angle = d === 1 ? 0 : Math.PI;
      mark.beginPath().arc(0, 0, 14, angle + 0.1, angle + 2.45).strokePath()
        .fillTriangle(-15 * d, 4 * d, -8 * d, 5 * d, -13 * d, 13 * d);
    }
  } else if (id === 'archive') {
    for (const d of [-1, 1]) {
      mark.beginPath().moveTo(0, -9).lineTo(8*d, -12).lineTo(16*d, -12).lineTo(16*d, 11)
        .lineTo(8*d, 11).lineTo(0, 14).closePath().strokePath();
    }
  } else {
    mark.strokeRoundedRect(-17, -11, 34, 22, 3).lineBetween(-8, 6, 8, 6);
    for (const y of [-5, 0]) {
      for (let x = -12; x <= 12; x += 6) mark.lineBetween(x - 1.3, y, x + 1.3, y);
    }
  }
  return mark;
}

export function unrollMenu(scene, choose) {
  const shade = scene.add.rectangle(640, 360, 1280, 720, 0x150f0b, 0.56).setInteractive();
  const heading = lettering(scene, 640, 142, '遊戲選單', 37, '#792b19').setLetterSpacing(4);
  const trim = scene.add.graphics();
  for (const side of [-1, 1]) {
    const x = 640 + side * 103;
    trim.fillStyle(0x924329).fillRect(x - 3, 139, 6, 6)
      .lineStyle(1, 0x924329).lineBetween(x, 142, x + side * 53, 142);
  }
  const sheet = scene.add.container(0, 0, [scroll(scene), heading, trim]);
  const rollers = [-1, 1].map(() => scene.add.image(640, 360, 'menu-roller').setScale(0.5));
  const root = scene.add.container(0, 0, [shade, sheet, ...rollers]).setName('pause-scroll');
  const rows = actions.map(([id, label, description], i) => {
    const y = 223 + i * 86;
    if (i) trim.lineStyle(1, 0x8d532c, 0.32).lineBetween(474, y - 43, 806, y - 43);
    const wash = scene.add.graphics().fillStyle(0x983f21, 0.11).fillRoundedRect(-178, -39, 356, 78, 10);
    wash.fillStyle(0x8c341e).fillTriangle(145, -6, 153, 0, 145, 6);
    const title = lettering(scene, -89, -13, label, 28, '#422514').setOrigin(0, 0.5);
    const detail = lettering(scene, -89, 18, description, 19, '#724d31').setOrigin(0, 0.5);
    const row = scene.add.container(640, y, [wash, emblem(scene, id), title, detail])
      .setName('menu-' + id).setSize(356, 82).setInteractive({ useHandCursor: true });
    sheet.add(row);
    row.on('pointerover', () => focus(i)).on('pointerdown', () => choose(id));
    return { row, wash, title };
  });
  let index;
  function focus(i) {
    index = (i + rows.length) % rows.length;
    rows.forEach(({ wash, title }, n) => {
      wash.setVisible(n === index);
      title.setColor(n === index ? '#902c17' : '#422514');
    });
  }
  focus(0);
  // Mask the content instead of scaling the lettering as the rollers separate.
  const clip = scene.make.graphics({ add: false });
  const mask = clip.createGeometryMask();
  sheet.setMask(mask);
  const reveal = t => {
    const half = 17 + 265 * t;
    clip.clear().fillRect(410, 360 - half, 460, half * 2);
    rollers[0].y = 360 - half;
    rollers[1].y = 360 + half;
    shade.setAlpha(t);
    // Each command responds as soon as its label emerges from the scroll.
    for (const { row } of rows) row.input.enabled = Math.abs(row.y - 360) + 15 <= half;
  };
  reveal(0);
  const animation = scene.tweens.addCounter({
    from: 0, to: 1, duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 320,
    ease: 'Cubic.easeOut', onUpdate: tween => reveal(tween.getValue()),
  });
  return {
    keydown(event) {
      if (event.key === 'Escape') return choose('continue');
      if (event.key === 'ArrowUp') focus(index - 1);
      if (event.key === 'ArrowDown') focus(index + 1);
      if (event.key === 'Enter' || event.key === ' ') choose(actions[index][0]);
    },
    setVisible: visible => root.setVisible(visible),
    destroy() {
      if (animation.isPlaying()) animation.stop();
      sheet.clearMask(true);
      clip.destroy();
      root.destroy();
    },
  };
}
