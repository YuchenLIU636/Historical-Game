import { createParchmentPanel, PARCHMENT_INK } from './parchment.js';
import { createNextArrowArt } from './jinyangStory.js';

const pages = {
  archive: { title: '遊戲檔案', width: 860, height: 616 },
  controls: { title: '操作說明', width: 860, height: 616 },
};
const face = 'TianceKai, "Kaiti TC", STKaiti, KaiTi, "Songti TC", serif';

const introduction = [
  '以隋末唐初的歷史變遷為背景，跟隨少年李世民的腳步，\n走進那段群雄並起、天下逐鹿的風雲歲月。',
  '從雁門之圍到晉陽起兵，從初入軍旅到大唐肇建，\n玩家將透過劇情體驗與互動挑戰，親身參與重要歷史事件，\n見證一代帝王的成長歷程。',
];
const features = [
  ['歷史沉浸', '以真實歷史事件為基礎，\n重現隋末唐初的時代風貌。'],
  ['互動體驗', '結合劇情探索、戰鬥挑戰與軍事策略，\n讓玩家參與歷史進程。'],
  ['AI 輔助創作', '運用人工智慧技術輔助場景、角色\n及視覺內容創作。'],
  ['寓教於樂', '將歷史知識融入遊戲體驗，\n在探索與遊玩中認識歷史。'],
];
const details = [
  ['項目', '內容'],
  ['遊戲類型', '2D 歷史劇情冒險遊戲'],
  ['時代背景', '隋末唐初'],
  ['核心人物', '李世民'],
  ['遊戲形式', '劇情體驗、互動挑戰、策略部署'],
  ['遊戲平台', '電腦PC網頁端'],
  ['語言', '繁體中文'],
];

function lettering(scene, x, y, text, size, options) {
  return scene.add.text(x, y, text, {
    fontFamily: face, fontSize: size + 'px', resolution: 2, color: PARCHMENT_INK,
    padding: 4, ...options,
  }).setOrigin(0.5);
}

// A little landscape and a vermilion seal at the end of each manuscript.
function colophon(scene, body, y) {
  const ink = scene.add.graphics().setPosition(0, y);
  body.add(ink);
  ink.fillStyle(0xb34425, 0.78).fillCircle(53, 47, 26);
  for (const [left, right, level] of [[42, 106, 48], [65, 132, 54], [-10, 28, 35]]) {
    ink.fillStyle(0xf2d3aa, 0.92).fillEllipse((left + right) / 2, level, right - left, 4);
  }
  for (let i = 0; i < 3; i++) {
    const ridge = [];
    for (let x = -266; x <= 266; x += 2) {
      const t = x + i * 157;
      const peak = 56 + 24 * Math.sin(t / 46) + 17 * Math.sin(t / 18) + 6 * Math.sin(t / 6) + 2 * Math.sin(t);
      const height = peak * (1 - (x / 266) ** 4) * (1 - i * 0.24);
      ridge.push({ x, y: 115 + i * 14 - height });
    }
    ink.fillStyle(0x344743, 0.15 + i * 0.09).fillPoints(ridge, true);
  }
  for (const [x, level, span] of [[-25, 20, 12], [-50, 28, 8], [-7, 11, 6]]) {
    ink.lineStyle(1.6, 0x4a3726, 0.75).lineBetween(x - span, level - 4, x, level)
      .lineBetween(x, level, x + span, level - 6);
  }
  for (const [x, level, width] of [[53, 115, 217], [94, 121, 127], [-70, 137, 174], [-10, 150, 314], [21, 156, 147]]) {
    ink.fillStyle(0x594332, 0.23).fillEllipse(x, level, width, 2);
  }
  ink.fillStyle(0x9c331f).fillRoundedRect(-22, 191, 44, 29, 3);
  ink.lineStyle(1, 0xffdc9d).strokeRoundedRect(-19, 194, 38, 23, 2);
  body.add(lettering(scene, 0, y + 205, '天策', 16, { color: '#ffe3b4' }));
}

function sectionHeading(scene, body, ink, y, number, title) {
  ink.fillStyle(0x9e3822).fillRoundedRect(-336, y - 17, 34, 34, 4);
  ink.lineStyle(1, 0xffdb9a).strokeRoundedRect(-333, y - 14, 28, 28, 2);
  body.add(lettering(scene, -319, y, number, 22, { color: '#ffebc2' }));
  body.add(lettering(scene, -293, y, title, 30, { color: '#862f1d', letterSpacing: 3 }).setOrigin(0, 0.5));
  ink.lineStyle(1, 0xa36b37, 0.65).lineBetween(-144, y, 330, y);
  ink.fillStyle(0x93502a).fillRect(330, y - 2, 4, 4);
}

// Share the handbook's keycaps and lettering with the in-battle instructions.
export function controlLegend(scene, body) {
  const ink = scene.add.graphics();
  body.add(ink);
  const label = (x, y, text, size = 24) => body.add(lettering(scene, x, y, text, size).setOrigin(0, 0.5));
  const key = (x, y, text) => {
    const width = text === 'SPACE' ? 94 : 48;
    const left = x - width / 2;
    ink.fillStyle(0x754324, 0.24).fillRoundedRect(left, y - 12, width, 33, 6);
    ink.fillStyle(0xb98047).fillRoundedRect(left, y - 17, width, 36, 6);
    ink.fillStyle(0xffebc2).fillRoundedRect(left, y - 17, width, 32, 6);
    ink.lineStyle(1.3, 0x88542c).strokeRoundedRect(left, y - 17, width, 36, 6);
    ink.lineStyle(1, 0xfffcdf).lineBetween(left + 6, y - 15, left + width - 6, y - 15);
    if (text === 'ArrowRight') {
      ink.lineStyle(2.5, 0x48321f).lineBetween(x - 11, y - 1, x + 10, y - 1)
        .lineBetween(x + 3, y - 8, x + 10, y - 1).lineBetween(x + 10, y - 1, x + 3, y + 6);
    } else {
      body.add(lettering(scene, x, y - 1, text, text === 'SPACE' ? 19 : 22, {
        fontFamily: 'Georgia, serif', fontStyle: 'bold',
      }));
    }
  };

  return { ink, label, key };
}

function writeControls(scene, body) {
  const { ink, label, key } = controlLegend(scene, body);
  sectionHeading(scene, body, ink, 21, '壹', '基礎操作');
  label(-331, 74, '常規選擇', 22);
  label(-331, 126, '下一頁、下一句、快進', 22);
  // Mouse with its left button picked out in the same vermilion as the section seals.
  ink.fillStyle(0xffebc2).fillRoundedRect(-72, 58, 24, 33, 11);
  ink.fillStyle(0xa33a22).fillRoundedRect(-72, 58, 12, 14, { tl: 10, tr: 0, bl: 0, br: 0 });
  ink.lineStyle(2, 0x674124).strokeRoundedRect(-72, 58, 24, 33, 11)
    .lineBetween(-60, 58, -60, 72).lineBetween(-72, 72, -48, 72);
  label(-27, 74, '滑鼠點擊', 23);
  key(-60, 126, 'ArrowRight');
  label(-27, 126, '右方向鍵', 23);
  for (const y of [74, 126]) body.add(lettering(scene, 99, y, '或', 21, { color: '#8b552f' }));
  key(185, 74, 'SPACE');
  label(239, 74, '空格鍵', 23);
  body.add(scene.add.container(175, 126, createNextArrowArt(scene)));
  label(208, 126, '畫面右下角', 23);

  sectionHeading(scene, body, ink, 182, '貳', '人物移動');
  sectionHeading(scene, body, ink, 291, '參', '戰鬥操作');
  const bindings = (y, pairs) => {
    pairs.forEach(([letter, action], index) => {
      const x = -295 + index * 540 / (pairs.length - 1);
      key(x, y, letter);
      label(x + 34, y, action);
    });
  };
  bindings(235, [['W', '向上'], ['S', '向下'], ['A', '向左'], ['D', '向右']]);
  bindings(344, [['J', '防守'], ['K', '揮砍'], ['L', '直刺']]);
  key(-272, 396, 'SPACE');
  label(-215, 396, '弓箭');
  ink.lineStyle(1, 0xa36b37, 0.65).lineBetween(-143, 385, -143, 407);
  label(-123, 396, '長按蓄力，鬆開放箭');
  return 420;
}

// One section per viewport, so Page Up/Down can turn a full page of the scroll.
function writeArchive(scene, body, viewHeight) {
  const ink = scene.add.graphics();
  body.add(ink);
  const write = (x, y, text, size, options) => {
    body.add(lettering(scene, x, y, text, size, options).setOrigin(0, 0.5));
  };
  const red = { color: '#862f1d' };
  const sections = [['壹', '遊戲簡介'], ['貳', '遊戲特色'], ['參', '基本資料']];
  sections.forEach(([number, title], index) => {
    sectionHeading(scene, body, ink, index * viewHeight + 28, number, title);
  });

  introduction.forEach((paragraph, i) => {
    body.add(lettering(scene, -339, i === 0 ? 65 : 150, paragraph, 26, { lineSpacing: 10 }).setOrigin(0));
  });
  const landscape = scene.add.container(0, 264).setScale(0.58);
  body.add(landscape);
  colophon(scene, landscape, 0);

  features.forEach(([name, text], i) => {
    const y = viewHeight + 100 + i * 82;
    if (i) ink.lineStyle(1, 0x975f2e, 0.23).lineBetween(-336, y - 41, 334, y - 41);
    write(-334, y, name, 25, red);
    write(-170, y, text, 23, { lineSpacing: 5 });
  });
  details.forEach(([label, value], i) => {
    const y = 2 * viewHeight + 88 + i * 46;
    if (!i) ink.fillStyle(0xa4662b, 0.15).fillRoundedRect(-336, y - 23, 670, 46, 5);
    ink.lineStyle(1, 0x975f2e, 0.32).lineBetween(-336, y + 23, 334, y + 23);
    write(-320, y, label, 24, red);
    write(-140, y, value, 24, i ? {} : red);
  });
  return sections.length * viewHeight;
}

export function openTitleInfo(scene, id, onClose) {
  const { title, width, height: paperHeight } = pages[id];
  const left = 640 - width / 2, paperTop = 360 - paperHeight / 2;
  const top = paperTop + 125, viewHeight = paperHeight - 196, viewWidth = width - 152;
  const railX = left + width - 54, titleY = paperTop + 67;
  const shade = scene.add.rectangle(640, 360, 1280, 720, 0x130d0a, 0.65).setInteractive();
  const paper = createParchmentPanel(scene, left, paperTop, width, paperHeight).setInteractive();
  const frame = scene.add.graphics();
  for (const side of [-1, 1]) {
    const x = 640 + side * 121;
    frame.fillStyle(0x93502a).fillTriangle(x - 7, titleY, x, titleY - 7, x + 7, titleY)
      .fillTriangle(x - 7, titleY, x, titleY + 7, x + 7, titleY);
    frame.lineStyle(1.5, 0xa36b37).lineBetween(x + side * 14, titleY, x + side * 118, titleY);
  }
  const closeMark = scene.add.graphics().setPosition(railX - 8, titleY - 3);
  closeMark.fillStyle(0x843221).fillCircle(0, 0, 19);
  closeMark.lineStyle(1.2, 0xf4cd8e).strokeCircle(0, 0, 16);
  closeMark.lineStyle(2.5, 0xffe4af).lineBetween(-6, -6, 6, 6).lineBetween(-6, 6, 6, -6);
  const exit = scene.add.zone(closeMark.x, closeMark.y, 54, 54).setName('title-info-close').setInteractive({ useHandCursor: true });
  const modal = scene.add.container(0, 0, [
    shade, paper, frame, lettering(scene, 640, titleY, title, 44), closeMark, exit,
  ]).setDepth(500).setName('title-info-' + id);

  // Only the body moves under this fixed clip. Keep the title and close button visible.
  const body = scene.add.container(640, top).setDepth(501).setName('title-info-body');
  const height = id === 'archive' ? writeArchive(scene, body, viewHeight) : writeControls(scene, body);
  const clip = scene.make.graphics({ add: false }).fillRect(640 - viewWidth / 2, top, viewWidth, viewHeight);
  const mask = clip.createGeometryMask();
  body.setMask(mask);
  const limit = Math.max(0, height - viewHeight);
  const thumbHeight = Math.max(44, viewHeight * viewHeight / height);
  const travel = viewHeight - thumbHeight;
  const thumb = scene.add.graphics().setPosition(railX, top);
  let offset = 0;
  function scrollTo(next) {
    if (!limit) return;
    offset = Math.min(limit, Math.max(0, next));
    body.y = top - Math.round(offset);
    thumb.y = top + travel * offset / limit;
  }
  if (limit) {
    frame.fillStyle(0x86562f, 0.38).fillRoundedRect(railX - 2, top, 4, viewHeight, 2);
    thumb.fillStyle(0x884528).fillRoundedRect(-4, 0, 8, thumbHeight, 4);
    thumb.fillStyle(0xffd689).fillCircle(0, thumbHeight / 2, 2);
    const rail = scene.add.zone(railX, top + viewHeight / 2, 44, viewHeight)
      .setInteractive({ draggable: true, cursor: 'pointer' });
    const page = scene.add.zone(640, top + viewHeight / 2, viewWidth, viewHeight)
      .setInteractive({ draggable: true, cursor: 'grab' });
    modal.add([thumb, rail, page]);
    let grab, start;
    rail.on('dragstart', p => {
      grab = p.y >= thumb.y && p.y <= thumb.y + thumbHeight ? p.y - thumb.y : thumbHeight / 2;
      scrollTo((p.y - top - grab) * limit / travel);
    });
    rail.on('drag', p => scrollTo((p.y - top - grab) * limit / travel));
    page.on('dragstart', p => { start = p.y + offset; });
    page.on('drag', p => scrollTo(start - p.y));
  } else {
    thumb.destroy();
  }

  function close() {
    if (!modal.scene) return;
    modal.destroy();
    onClose();
  }
  function keydown(event) {
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowDown') scrollTo(offset + 44);
    if (event.key === 'ArrowUp') scrollTo(offset - 44);
    if (event.key === 'PageDown') scrollTo(offset + viewHeight);
    if (event.key === 'PageUp') scrollTo(offset - viewHeight);
  }
  const wheel = (pointer, over, dx, dy) => scrollTo(offset + dy);
  exit.on('pointerover', () => closeMark.setScale(1.1))
    .on('pointerout', () => closeMark.setScale(1)).on('pointerdown', close);
  shade.on('pointerdown', close);
  scene.input.on('wheel', wheel);
  modal.once('destroy', () => {
    scene.input.off('wheel', wheel);
    body.destroy();
    mask.destroy();
    clip.destroy();
  });
  return { keydown };
}
