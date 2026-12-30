import Phaser from 'phaser';
import { createBattleButton } from './battleHudElements.js';
import { useHuoyiNavigation } from './HuoyiNavigation.js';
import { horse, huoyiCommanders, preloadHuoyiRiders, prepareChaiShao } from './HuoyiFormation.js';
import { createHuoyiRider } from '../characters/HuoyiRider.js';
import { armies, armyTexture } from '../characters/huoyiArmy.js';
import { classifyPositions } from './huoyiBattlePlan.js';
import { createApproachHint } from '../ui/approachHint.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { createParchmentPanel, preloadParchment } from '../ui/parchment.js';
import { checkpoint, resumePoint } from '../progress.js';

const mapKey = 'huoyi-map';
const SETTLE_MS = 180;
const RESERVE_BASELINE = 657;

function armyTag(scene, unit) {
  const width = unit.commander.length === 3 ? 128 : 138;
  const height = 32;
  const left = -width / 2;
  const tabWidth = unit.division.length === 4 ? 80 : 49;
  const paper = createParchmentPanel(scene, left, 0, width, height);
  const tab = scene.add.graphics();
  tab.fillStyle(Phaser.Display.Color.HexStringToColor(unit.fold).color)
    .fillRoundedRect(left + 3, 3, tabWidth, height - 6, 4);
  tab.lineStyle(1, 0xe1b36f).strokeRoundedRect(left + 4, 4, tabWidth - 2, height - 8, 3);
  // Thicken the fine calligraphic strokes slightly at the deployed size.
  const ink = (x, text, size, color) => gameText(scene, x, height / 2, text,
    gameTextStyle(size, { color })).setOrigin(0.5).setShadow(0, 0, color, 1.2);
  const division = ink(left + 3 + tabWidth / 2, unit.division, 17, '#fff3d6');
  const name = ink(tabWidth / 2, unit.commander, 20, '#301b10');
  return scene.add.container(0, 0, [paper, tab, division, name])
    .setName('huoyi-tag-' + unit.id).setSize(width, height);
}

// Deployment areas in the 1672 × 941 map's coordinates.
const boxes = {
  eastUpper: [1139, 256, 1255, 341],
  lure: [1117, 399, 1237, 501],
  eastLower: [1382, 455, 1510, 562],
  south: [539, 563, 682, 666],
};

// The original map has the dashes and the 南原 plaque painted into it.
// Use small, cached terrain overlays so the source art can stay intact.
function mapMarkers(scene, map, slots) {
  const source = map.texture.getSourceImage();
  const { left, top } = map.getBounds();
  function layer(name, x, y, w, h, paint) {
    const key = 'huoyi-map-' + name;
    if (!scene.textures.exists(key)) {
      const tile = scene.textures.createCanvas(key, w, h);
      paint(tile.getContext());
      tile.refresh();
    }
    return scene.add.image(left + x * map.scaleX, top + y * map.scaleY, key)
      .setOrigin(0).setScale(map.scaleX).setName(key);
  }

  function terrain(name, [x1, y1, x2, y2], sample) {
    // Blend over a wider area on the ridge, but keep clear of roads on the plain.
    const feather = sample ? 6 : 2;
    const margin = 3 * feather;
    const pad = 2 * margin + 2;
    const w = x2 - x1 + 2 * pad, h = y2 - y1 + 2 * pad;
    return layer(name, x1 - pad, y1 - pad, w, h, ctx => {
      ctx.filter = `blur(${feather}px)`;
      ctx.fillRect(margin, margin, w - 2 * margin, h - 2 * margin);
      ctx.filter = 'none';
      ctx.globalCompositeOperation = 'source-in';
      // Sample grass inside the outline, or the adjacent plateau for the plaque.
      const ground = sample ?? [x1 + 6, y1 + 6, x2 - x1 - 12, y2 - y1 - 12];
      ctx.drawImage(source, ...ground, 0, 0, w, h);
    });
  }

  terrain('old-south', [1014, 540, 1157, 643]);
  terrain('plateau', [529, 611, 679, 679], [684, 615, 98, 56]);
  layer('nanyuan', 396, 590, 128, 60, ctx => {
    // Follow the plaque's notched corners without carrying the old ground with it.
    ctx.scale(128 / 157, 60 / 73);
    ctx.clip(new Path2D('M13 3 H142 Q143 10 151 12 V31 L154 36 L151 41 V60 Q143 61 142 69 H13 Q12 62 5 60 V41 L2 36 L5 31 V12 Q12 10 13 3Z'));
    ctx.drawImage(source, 526, 609, 157, 73, 0, 0, 157, 73);
  });

  const [x, y, right, bottom] = boxes.south;
  const south = layer('south', x - 6, y - 6, right - x + 12, bottom - y + 12, ctx => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([12, 8.5]);
    ctx.lineDashOffset = 6;
    ctx.strokeStyle = '#502e13';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#ffe0a0';
    ctx.shadowBlur = 3;
    ctx.strokeRect(6, 6, right - x, bottom - y);
  });
  const markers = [
    ['eastUpper', '（合圍位）', 'huoyi-encircle-hint'],
    ['lure', '（引誘位）', 'huoyi-deployment-hint'],
    ['eastLower', '（接應位）', 'huoyi-support-hint'],
  ].map(([role, text, name]) => ({
    slot: slots[role], cover: terrain(role, boxes[role]),
    hint: markSlot(scene, slots[role], text, name),
  }));
  const ambushHint = markSlot(scene, slots.south, '（伏擊位）', 'huoyi-ambush-hint');

  return (troops, dragged) => {
    const occupied = slot => troops.some(unit => unit !== dragged && unit.slot === slot);
    south.setVisible(!occupied(slots.south));
    ambushHint.setVisible(south.visible);
    for (const { slot, cover, hint } of markers) {
      const taken = occupied(slot);
      cover.setVisible(taken);
      hint.setVisible(!taken);
    }
  };
}

function mapSlots(map) {
  const { left, top } = map.getBounds();
  const slots = {};
  for (const [role, [x1, y1, x2, y2]] of Object.entries(boxes)) {
    slots[role] = new Phaser.Geom.Rectangle(
      left + x1 * map.scaleX, top + y1 * map.scaleY,
      (x2 - x1) * map.scaleX, (y2 - y1) * map.scaleY,
    );
  }
  return slots;
}

// Store the identities of occupied slots, not screen coordinates or live Phaser objects.
function readPositions(slots, troops) {
  const positions = {};
  for (const [role, slot] of Object.entries(slots)) {
    const troop = troops.find(unit => unit.slot === slot);
    if (troop) positions[role] = troop.id;
  }
  return positions;
}

function highlightSlots(graphics, slots, target) {
  graphics.clear();
  for (const slot of slots) {
    const active = slot === target;
    graphics.fillStyle(active ? 0xffeb99 : 0xffedbe, active ? 0.58 : 0.24);
    graphics.fillRoundedRect(slot.x + 2, slot.y + 2, slot.width - 4, slot.height - 4, 4);
    if (active) {
      graphics.lineStyle(3, 0x88541d).strokeRoundedRect(slot.x, slot.y, slot.width, slot.height, 5);
      graphics.lineStyle(2, 0xffdf78).strokeRoundedRect(slot.x + 2, slot.y + 2, slot.width - 4, slot.height - 4, 4);
    }
  }
}

function markSlot(scene, slot, text, name) {
  const red = '#bd1c0f';
  const style = gameTextStyle(18, {
    color: red, padding: 2, letterSpacing: -2, resolution: 3,
  });
  const label = gameText(scene, slot.centerX, slot.centerY, text, style)
    .setName(name).setOrigin(0.5).setDepth(1).setShadow(0.8, 0, red, 1);
  return label.setScale(Math.min(1, (slot.width - 6) / label.width));
}

function deployArmies(scene, map, navigation) {
  const slots = mapSlots(map);
  const targets = Object.values(slots);
  const updateMarkers = mapMarkers(scene, map, slots);
  const highlights = scene.add.graphics().setDepth(1);
  const mount = scene.textures.get(horse).getSourceImage();
  const troops = armies.map(unit => {
    const image = scene.add.image(unit.x, 0, armyTexture(scene, unit))
      .setName('huoyi-army-' + unit.id).setDepth(2).setInteractive({ draggable: true, cursor: 'grab' });
    const home = { x: unit.x, y: RESERVE_BASELINE - image.displayHeight / 2 };
    image.setY(home.y);
    const figure = huoyiCommanders[unit.id];
    const rider = createHuoyiRider(scene, mount, unit.id, figure.key, 74, 'huoyi-commander-' + unit.id);
    return { id: unit.id, image, home, slot: null, tag: armyTag(scene, unit), rider, reserveLabelOffset: unit.reserveLabelOffset };
  });
  let plan;
  let pendingConfirm;
  const confirmButton = createBattleButton(scene, 'huoyi-confirm-deployment', '點擊／按空格確認部署方案', () => {
    for (const { image } of troops) image.disableInteractive();
    const camera = scene.cameras.main;
    camera.once('camerafadeoutcomplete', () => {
      scene.scene.start('HuoyiCouncil', plan);
    });
    camera.fadeOut(450);
  }).setPosition(scene.scale.width / 2, scene.scale.height - 72)
    .setVisible(false).disableInteractive();

  let dragged;
  let dragPointer;
  // Full-size formations can extend past their original drop zones.
  const slotAt = pointer => targets.find(slot => slot.contains(pointer.x, pointer.y))
    ?? troops.find(unit => unit !== dragged && unit.slot &&
      unit.image.getBounds().contains(pointer.x, pointer.y))?.slot;

  function settle(troop, slot, instant = false) {
    const { image, home } = troop;
    troop.slot = slot;
    let x = slot?.centerX ?? home.x;
    let y = slot?.centerY ?? home.y;
    // Leave room for the East Gate, the lure unit below it and the 南原 plaque.
    if (slot === slots.eastUpper) {
      x += 22;
      y -= 31;
    } else if (slot === slots.south) {
      x += Math.max(0, (image.width - slot.width) / 2 - 7);
      y -= 13;
    }
    if (instant) return image.setPosition(x, y);
    scene.tweens.killTweensOf(image);
    scene.tweens.add({
      targets: image, x, y, scale: 1, duration: SETTLE_MS, ease: 'Cubic.easeOut',
      onComplete: () => image.setDepth(2),
    });
  }

  function updateBoard() {
    updateMarkers(troops);
    const positions = readPositions(slots, troops);
    checkpoint(scene, { positions });
    plan = Object.keys(positions).length === troops.length
      ? { deployment: classifyPositions(positions), positions } : null;
    scene.deployment = plan?.deployment ?? null;
    if (plan) {
      pendingConfirm = scene.time.delayedCall(SETTLE_MS, () => {
        confirmButton.setVisible(true).setInteractive();
      });
    }
  }

  function finish(slot) {
    if (!dragged) return;
    const troop = dragged;
    dragged = null;
    dragPointer = null;
    navigation.input.enabled = true;
    highlights.clear();
    for (const { image } of troops) image.setAlpha(1);
    if (slot && slot !== troop.slot) {
      // Swap only the two affected armies. A displaced reserve returns home.
      const other = troops.find(unit => unit.slot === slot);
      if (other) settle(other, troop.slot);
    }
    settle(troop, slot ?? troop.slot);
    updateBoard();
  }

  const { positions } = resumePoint(scene);
  for (const [role, slot] of Object.entries(slots)) {
    const troop = troops.find(unit => unit.id === positions?.[role] && !unit.slot);
    if (troop) settle(troop, slot, true);
  }
  updateBoard();

  for (const troop of troops) {
    const { image } = troop;
    const grip = new Phaser.Math.Vector2();
    const followPointer = () => image.setPosition(
      dragPointer.x - grip.x * image.scaleX,
      dragPointer.y - grip.y * image.scaleY,
    );
    let hovered;
    image.on('dragstart', pointer => {
      if (dragged) return;
      pendingConfirm?.remove(false);
      confirmButton.setVisible(false).disableInteractive();
      dragged = troop;
      updateMarkers(troops, dragged);
      dragPointer = pointer;
      // Keep the grabbed soldier under the pointer while the unit changes scale.
      grip.set((pointer.x - image.x) / image.scaleX, (pointer.y - image.y) / image.scaleY);
      // Let the map receive the release even over the separate arrow scene.
      navigation.input.enabled = false;
      hovered = null;
      scene.tweens.killTweensOf(image);
      image.setDepth(4);
      scene.tweens.add({
        targets: image, scale: 1.08, duration: 110, ease: 'Sine.easeOut',
        onUpdate: followPointer,
      });
      highlightSlots(highlights, targets, slotAt(pointer));
    });
    image.on('drag', pointer => {
      if (dragged !== troop) return;
      const slot = slotAt(pointer);
      followPointer();
      if (slot === hovered) return;
      hovered = slot;
      highlightSlots(highlights, targets, slot);
      for (const other of troops) {
        if (other !== troop) other.image.setAlpha(slot && other.slot === slot ? 0.18 : 1);
      }
      scene.tweens.killTweensOf(image);
      scene.tweens.add({
        targets: image, scale: slot ? 1 : 1.08,
        duration: 115, ease: 'Cubic.easeOut', onUpdate: followPointer,
      });
    });
    image.on('dragend', pointer => {
      if (dragged === troop) finish(slotAt(pointer));
    });
  }
  const cancel = () => {
    if (!dragged) return;
    scene.input.setDragState(dragPointer, 0);
    dragged.image.disableInteractive().setInteractive();
    finish();
  };
  scene.game.events.on(Phaser.Core.Events.BLUR, cancel);
  scene.events.on(Phaser.Scenes.Events.PAUSE, cancel);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.PAUSE, cancel);
    navigation.input.enabled = true;
    scene.game.events.off(Phaser.Core.Events.BLUR, cancel);
  });
  return troops;
}

export default class HuoyiMap extends Phaser.Scene {
  constructor() {
    super('HuoyiMap');
  }

  preload() {
    preloadParchment(this);
    preloadHuoyiRiders(this);
    if (!this.textures.exists(mapKey)) {
      this.load.image(mapKey, new URL('../../assets/3/disscussMap.png', import.meta.url).href);
    }
  }

  create() {
    prepareChaiShao(this);
    const { width, height } = this.scale;
    const map = this.add.image(width / 2, height / 2, mapKey);
    map.setScale(Math.max(width / map.width, height / map.height));
    this.troops = deployArmies(this, map, useHuoyiNavigation(this));
    createApproachHint(this, ['請拖拽軍隊方陣，', '部署到不同方位。'])
      .setName('huoyi-drag-hint').setPosition(84, height - 120);
    this.cameras.main.fadeIn(520);
  }

  update() {
    for (const { image, tag, slot, rider, reserveLabelOffset } of this.troops) {
      const bottom = image.y + image.displayHeight / 2;
      // Keep the mounted commander beside the ranks, even for the double formation.
      const offset = slot ? Math.max(0, (image.displayWidth - tag.width) / 2) : reserveLabelOffset;
      tag.setPosition(image.x + offset, bottom + 1).setAlpha(image.alpha);
      if (tag.depth !== image.depth + 0.1) tag.setDepth(image.depth + 0.1);
      rider.setAlpha(image.alpha);
      rider.setPosition(tag.x + tag.displayWidth / 2 + rider.displayWidth / 2 - 2,
        tag.y + tag.displayHeight);
      if (rider.depth !== image.depth + 0.2) rider.setDepth(image.depth + 0.2);
    }
  }
}
