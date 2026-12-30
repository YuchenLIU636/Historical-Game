import Phaser from 'phaser';
import { createParchmentPanel, PARCHMENT_INK } from './parchment.js';

// Painted at the game's 1280 × 720 design size. The whole canvas scales together.
const kai = 'TianceKai, "Kaiti TC", STKaiti, KaiTi, "Songti TC", serif';

export function paintTitle(scene) {
  const dawn = scene.add.image(640, 360, 'tiance-dawn');
  dawn.setScale(Math.max(1280 / dawn.width, 720 / dawn.height));

  const ink = scene.add.image(666, 52, 'tiance-ink').setOrigin(0.5, 0)
    .setName('天策上將——李世民');
  ink.setScale(715 / ink.width).setTintFill(0x211e1b);
  // The dash leads into the second line of calligraphy, with a small Tang seal opposite.
  const dash = scene.add.graphics();
  dash.fillStyle(0x2d231b, 0.92).fillTriangle(404, 300, 520, 296, 520, 300);
  const seal = scene.add.graphics();
  seal.fillStyle(0xa32115).fillRoundedRect(-18, -19, 36, 38, 5);
  seal.lineStyle(1.2, 0xffdfac).strokeRoundedRect(-15, -16, 30, 32, 3);
  const mark = scene.add.text(0, 0, '唐', {
    fontFamily: kai, fontSize: '26px', color: '#ffebc2', resolution: 2, padding: 2,
  }).setOrigin(0.5);
  scene.add.container(819, 299, [seal, mark]).setAngle(-5);

  const shade = scene.add.graphics();
  for (let i = 0; i < 10; i++) {
    shade.fillStyle(0x261410, 0.08).fillEllipse(1062, 671, 351 - i * 21, 31 - i * 2);
  }
  const hero = scene.add.image(1034, 698, 'tiance-lee').setOrigin(0.5, 1);
  hero.setScale(470 / hero.width);

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Catch the sunrise on the sword without moving the swordsman's silhouette.
    const gleam = scene.add.graphics().setPosition(874, 583).setAngle(-31).setAlpha(0);
    gleam.fillStyle(0xfff8d1);
    for (const sign of [-1, 1]) {
      gleam.fillTriangle(0, -2, 0, 2, sign * 39, 0);
      gleam.fillTriangle(-1, 0, 1, 0, 0, sign * 11);
    }
    scene.tweens.add({
      targets: gleam, alpha: 0.9, duration: 720, yoyo: true,
      ease: 'Sine.easeInOut', repeat: -1, repeatDelay: 3100,
    });
  }
}

// Cache the same brush grain for every choice so a highlight never changes its outline.
function brushTexture(scene, selected) {
  const key = selected ? 'title-cinnabar' : 'title-ink';
  if (scene.textures.exists(key)) return key;
  const surface = scene.textures.createCanvas(key, 720, 152);
  const ctx = surface.getContext();
  const gradient = ctx.createLinearGradient(0, 0, 720, 0);
  const pigment = selected ? '153,32,17' : '20,32,33';
  for (const [position, opacity] of [[0, 0], [0.22, 0.94], [0.5, 1], [0.78, 0.94], [1, 0]]) {
    gradient.addColorStop(position, 'rgba(' + pigment + ',' + opacity + ')');
  }
  ctx.fillStyle = gradient;
  const grain = new Phaser.Math.RandomDataGenerator(['ink']);
  for (let y = 12; y < 141; y++) {
    const edge = Math.abs(76 - y) / 64;
    const inset = edge ** 3 * 88;
    const start = grain.between(4, 93) + inset;
    const end = grain.between(634, 714) - inset;
    ctx.globalAlpha = (0.5 + grain.frac() * 0.5) * (1 - edge ** 6);
    ctx.beginPath();
    ctx.moveTo(start, y + 6);
    ctx.quadraticCurveTo(250, y - 8, end, y);
    ctx.lineTo(end - 11, y + 1);
    ctx.quadraticCurveTo(400, y - 1, start + 6, y + 8);
    ctx.fill();
  }
  surface.refresh();
  return key;
}

export function titleChoice(scene, id, label, y) {
  const wash = scene.add.image(0, 0, brushTexture(scene, false)).setScale(0.5);
  const red = scene.add.image(0, 0, brushTexture(scene, true)).setScale(0.5);
  const gold = 0xffda89;
  const line = scene.add.graphics();
  const trim = scene.add.graphics();
  for (const sign of [-1, 1]) {
    line.fillStyle(gold).fillTriangle(0, 28, 0, 30, sign * 141, 29);
    line.fillTriangle(0, 28, 0, 34, sign * 13, 28);
    const x = sign * 113;
    trim.lineStyle(1.3, gold).beginPath().moveTo(x - 9, 0).lineTo(x, -6)
      .lineTo(x + 9, 0).lineTo(x, 6).closePath().strokePath();
    trim.fillStyle(gold).fillCircle(x, 0, 2.4);
    trim.fillTriangle(x + sign * 9, -1, x + sign * 9, 1, x + sign * 36, 0);
  }
  const text = scene.add.text(0, -3, label, {
    fontFamily: kai, fontSize: '38px', resolution: 2, letterSpacing: 6, padding: 5,
    color: '#fff4d8', stroke: '#fff4d8', strokeThickness: 0.5,
    shadow: { offsetX: 0, offsetY: 2, blur: 4, color: '#211109', fill: true },
  }).setOrigin(0.5);
  const button = scene.add.container(640, y, [wash, red, line, trim, text])
    .setName('title-' + id).setSize(318, 72).setInteractive({ useHandCursor: true });
  function highlight(active) {
    wash.setAlpha(active ? 0.94 : 0.78);
    line.setAlpha(active ? 1 : 0.72);
    scene.tweens.killTweensOf([red, trim]);
    scene.tweens.add({ targets: [red, trim], alpha: active ? 1 : 0, duration: 145, ease: 'Sine.easeOut' });
  }
  red.setAlpha(0);
  trim.setAlpha(0);
  return { button, highlight };
}

export function confirmRestart(scene, onChoice) {
  return titlePrompt(scene, '重新開始將覆蓋目前進度，確定嗎？', 'restart', '重新開始', 0, onChoice);
}

export function promptForControls(scene, onChoice) {
  return titlePrompt(scene, '請仔細查閱操作說明後，再開始遊戲。', 'read-controls', '操作說明', 1, onChoice);
}

function titlePrompt(scene, text, id, label, initialFocus, onChoice) {
  const shade = scene.add.rectangle(640, 360, 1280, 720, 0x130d0a, 0.65).setInteractive();
  const paper = createParchmentPanel(scene, 330, 226, 620, 268).setInteractive();
  const message = scene.add.text(640, 315, text, {
    fontFamily: 'TianceKai, serif', fontSize: '30px', color: PARCHMENT_INK, padding: 5, resolution: 2,
  }).setOrigin(0.5);
  const choices = [titleChoice(scene, 'cancel', '返回', 408), titleChoice(scene, id, label, 408)];
  const modal = scene.add.container(0, 0, [shade, paper, message, ...choices.map(c => c.button)])
    .setDepth(500).setName('title-prompt-' + id);
  let selected;
  function focus(index) {
    selected = index;
    choices.forEach(({ highlight }, i) => highlight(i === index));
  }
  function finish(confirmed) {
    if (!modal.scene) return;
    modal.destroy();
    onChoice(confirmed);
  }
  choices.forEach(({ button }, i) => {
    button.setX(510 + 260 * i).setScale(0.69)
      .on('pointerover', () => focus(i))
      .on('pointerdown', () => finish(i === 1));
  });
  shade.on('pointerdown', () => finish(false));
  focus(initialFocus);
  return { keydown(event) {
    if (event.repeat) return;
    if (event.key === 'Escape') finish(false);
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') focus(1 - selected);
    if (event.key === 'Enter' || event.key === ' ') finish(selected === 1);
  } };
}
