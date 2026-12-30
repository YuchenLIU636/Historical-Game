import Phaser from 'phaser';
import { keycap, label } from './battleHudElements.js';
import { createParchmentPanel, PARCHMENT_INK, setParchmentHover } from '../ui/parchment.js';

const GOLD = 0xc7a264;
const PANEL = 0x30251d;

function paperLabel(scene, x, y, text, fontSize) {
  return label(scene, x, y, text, fontSize).setColor(PARCHMENT_INK);
}

export function createBowSelection(scene, ammo, onSelect) {
  const x = scene.scale.width / 2;
  const y = scene.scale.height / 2;
  const heading = paperLabel(scene, 0, -76, '敵軍正在撤退，趁現在反擊！', '26px');
  const dialog = scene.add.container(x, y, [heading])
    .setName('counter-selection').setDepth(1100).setScrollFactor(0);

  const buttonWidth = 236;
  const buttonHeight = 132;
  const left = -buttonWidth / 2;
  const top = -buttonHeight / 2;
  const footerY = 26;
  const surface = createParchmentPanel(scene, left, top, buttonWidth, buttonHeight);

  const bow = scene.add.image(0, -38, 'lee-back-bow-v1').setAngle(90);
  bow.setScale(102 / bow.height);
  const arrowCount = ammo.toLocaleString('zh-Hant-u-nu-hanidec');
  const caption = paperLabel(scene, 0, -2, `弓箭（${arrowCount}箭）`, '22px');
  const action = paperLabel(scene, 0, (footerY - top) / 2, '點擊選擇武器', '17px');
  const choice = scene.add.container(x, y + 24, [surface, bow, caption, action])
    .setName('counter-bow-choice').setDepth(1101).setScrollFactor(0)
    .setSize(buttonWidth, buttonHeight).setInteractive({ useHandCursor: true });
  choice.on('pointerover', () => setParchmentHover(surface, true));
  choice.on('pointerout', () => setParchmentHover(surface, false));
  choice.once('pointerdown', () => {
    choice.disableInteractive();
    onSelect();
  });

  return [dialog, choice];
}

function arrowSlot(scene, x, y) {
  const edge = scene.add.rectangle(0, 0, 34, 16, PANEL).setStrokeStyle(1, GOLD);
  const arrow = scene.add.graphics();
  arrow.fillStyle(0xab7641).fillRect(-16, -7, 32, 14);
  arrow.lineStyle(1.5, 0xffe3ac).beginPath().moveTo(-10, 0).lineTo(8, 0)
    .moveTo(-7, 0).lineTo(-11, -3).moveTo(-7, 0).lineTo(-11, 3).strokePath();
  arrow.fillStyle(0xffe3ac).fillTriangle(11, 0, 6, -3, 6, 3);
  return { view: scene.add.container(x, y, [edge, arrow]), arrow };
}

function timerText(seconds) {
  return '00:' + String(seconds).padStart(2, '0');
}

export function createCounterHud(scene, initialSeconds, ammo) {
  const timer = paperLabel(scene, 0, 0, timerText(initialSeconds), '20px').setName('counter-timer');
  const controls = [
    paperLabel(scene, 0, 0, '弓箭反擊', '22px'),
    scene.add.rectangle(0, 0, 1, 20, GOLD, 0),
    keycap(scene, 'W/S'), paperLabel(scene, 0, 0, '調整站位', '18px'),
    keycap(scene, 'SPACE'), paperLabel(scene, 0, 0, '長按蓄力・鬆開放箭', '18px'),
    scene.add.rectangle(0, 0, 1, 20, GOLD, 0), timer,
  ];
  const gap = 9;
  const contentWidth = controls.reduce((sum, item) => sum + item.width, 0) + gap * (controls.length - 1);
  let x = -contentWidth / 2;
  for (const item of controls) {
    item.setPosition(x + item.width / 2, 24);
    x += item.width + gap;
  }
  const width = contentWidth + 48;
  const hud = scene.add.container(scene.scale.width / 2, 16, [
    createParchmentPanel(scene, -width / 2, 0, width, 75), ...controls,
  ]).setName('counter-hud').setDepth(1100).setScrollFactor(0);

  const rowY = 54;
  const ammoLabel = paperLabel(scene, 0, rowY, '剩餘箭數', '16px').setOrigin(0, 0.5);
  const chargeLabel = paperLabel(scene, 0, rowY, '蓄力', '16px').setOrigin(0, 0.5);
  const barWidth = 124;
  const slotWidth = 34;
  const slotGap = 5;
  const slotsWidth = ammo * slotWidth + (ammo - 1) * slotGap;
  const rowWidth = ammoLabel.width + 12 + slotsWidth + 32 + chargeLabel.width + 12 + barWidth + 4;
  ammoLabel.x = -rowWidth / 2;
  const slotsLeft = ammoLabel.x + ammoLabel.width + 12;
  const slots = Array.from({ length: ammo }, (_, i) =>
    arrowSlot(scene, slotsLeft + slotWidth / 2 + i * (slotWidth + slotGap), rowY));
  chargeLabel.x = slotsLeft + slotsWidth + 32;
  const railX = chargeLabel.x + chargeLabel.width + 12;
  const rail = scene.add.rectangle(railX, rowY, barWidth + 4, 13, PANEL)
    .setOrigin(0, 0.5).setStrokeStyle(1, GOLD);
  const fill = scene.add.rectangle(railX + 2, rowY, barWidth, 7, GOLD)
    .setOrigin(0, 0.5).setScale(0, 1);
  hud.add([ammoLabel, ...slots.map(slot => slot.view), chargeLabel, rail, fill]);
  hud.setData({ ammo, charge: 0, charging: false, seconds: initialSeconds });

  return {
    setSeconds(seconds) {
      if (seconds !== hud.getData('seconds')) {
        timer.setText(timerText(seconds));
        hud.setData('seconds', seconds);
      }
    },
    update(ammo, charge, charging) {
      if (ammo !== hud.getData('ammo')) {
        slots.forEach((slot, i) => slot.arrow.setVisible(i < ammo));
        hud.setData('ammo', ammo);
      }
      const amount = charging ? Phaser.Math.Clamp(charge, 0, 1) : 0;
      if (amount !== hud.getData('charge')) {
        fill.setScale(amount, 1).setFillStyle(amount === 1 ? 0xffdc80 : GOLD);
        hud.setData('charge', amount);
      }
      if (charging !== hud.getData('charging')) {
        chargeLabel.setColor(charging ? '#78501f' : PARCHMENT_INK);
        hud.setData('charging', charging);
      }
    },
    destroy() {
      hud.destroy();
    },
  };
}
