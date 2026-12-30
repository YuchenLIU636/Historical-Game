import Phaser from 'phaser';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { createParchmentPanel, PARCHMENT_INK } from '../ui/parchment.js';
import { createBattleButton } from './battleHudElements.js';
import { showNextArrow } from '../ui/jinyangStory.js';
import { checkpoint, resumePoint } from '../progress.js';

const generals = [
  { id: 'yin', name: '殷開山', force: '2萬', color: 0x284e54 },
  { id: 'liu', name: '劉弘基', force: '2萬', color: 0x374467 },
  { id: 'lee', name: '李世民', force: '3萬', color: 0x8b2d20 },
];

// Centres and extents of the painted towns, including their place names.
const orders = [
  { id: 'zhouzhi', title: '攻打盩厔', x: 526, y: 434, w: 142, h: 70 },
  { id: 'sizhu', title: '收復司竹', x: 934, y: 434, w: 142, h: 70 },
  { id: 'changan', title: '圍長安城', x: 727, y: 300, w: 230, h: 110 },
];

function ink(scene, x, y, text, size, color = PARCHMENT_INK) {
  const style = gameTextStyle(size, { color, padding: 3, resolution: 3 });
  style.fontFamily += ', "Kaiti TC", STKaiti, KaiTi, "Songti TC", serif';
  return gameText(scene, x, y, text, style).setOrigin(0.5);
}

// A bevelled wooden tally with small brass studs.
function plaque(scene, width, height, color) {
  const g = scene.add.graphics();
  const edge = (inset) => {
    const w = width / 2 - inset, h = height / 2 - inset;
    return [[-w + 7, -h], [w - 7, -h], [w, -h + 7], [w, h - 7],
      [w - 7, h], [-w + 7, h], [-w, h - 7], [-w, -h + 7]].map(([x, y]) => ({ x, y }));
  };
  g.fillStyle(0x321709).fillPoints(edge(0), true);
  g.fillStyle(color).fillPoints(edge(2), true);
  g.lineStyle(1.4, 0xecc285).strokePoints(edge(4), true);
  for (const sign of [-1, 1]) {
    const x = sign * (width / 2 - 13);
    g.fillStyle(0xeec481).fillCircle(x, 0, 2.6);
  }
  return g;
}

function makeGeneral(scene, general, compact = false) {
  const w = compact ? 150 : 192, h = compact ? 40 : 54;
  const strength = scene.add.graphics();
  strength.fillStyle(general.color).fillRoundedRect(w / 2 - 61, -h / 2 + 7, 51, h - 14, 4);
  return scene.add.container(0, 0, [
    createParchmentPanel(scene, -w / 2, -h / 2, w, h),
    strength,
    ink(scene, -25, 0, general.name, compact ? 20 : 25),
    ink(scene, w / 2 - 36, 0, general.force, compact ? 17 : 20, '#fff0c7'),
  ]).setSize(w, h);
}

function makeOrder(scene, town) {
  return scene.add.container(0, 0, [
    plaque(scene, 192, 52, 0x602d1b), ink(scene, 0, 0, town.title, 23, '#ffebbe'),
  ]).setSize(192, 52);
}

function orderY(town) {
  return town.y + town.h / 2 + 22;
}

function dock(badge, town) {
  // Keep both the order and its commander below the painted place name.
  badge.setPosition(town.x, orderY(town) + 40);
}

function drawTarget(g, town, active, over) {
  g.clear();
  const x = town.w / 2, y = town.h / 2;
  if (active) g.fillStyle(0xffdc74, over ? 0.36 : 0.14).fillRoundedRect(-x, -y, 2 * x, 2 * y, 8);
  for (const dx of [-1, 1]) {
    for (const dy of [-1, 1]) {
      for (const [width, color] of [[5, 0xffe3a5], [2.5, over ? 0x3c7042 : 0xa13017]]) {
        g.lineStyle(width, color).beginPath().moveTo(dx * (x - 13), dy * y)
          .lineTo(dx * x, dy * y).lineTo(dx * x, dy * (y - 13)).strokePath();
      }
    }
  }
}

function showReport(scene, losses) {
  const lines = losses ? [
    '損兵3000，攻破盩厔，收攏了司竹的地方勢力，',
    '軍隊擴充到13萬。',
    '李淵、李建成攻破河東，前來會師發起總攻（10月）。',
  ] : [
    '攻破盩厔，收攏了司竹的地方勢力，',
    '軍隊擴充到13萬。',
  ];
  const w = losses ? 814 : 664, h = losses ? 272 : 224;
  const shade = scene.add.rectangle(640, 360, 1280, 720, 0x190e09).setDepth(1010).setAlpha(0);
  const report = scene.add.container(640, 382, [
    createParchmentPanel(scene, -w / 2, -h / 2, w, h),
    plaque(scene, 178, 58, 0x812b1c).setY(-h / 2 + 4),
    ink(scene, 0, -h / 2 + 4, '戰報', 32, '#ffebbf'),
    ...lines.map((line, i) => ink(scene, 0, 12 + (i - (lines.length - 1) / 2) * 53,
      line, i === 1 ? 30 : 25, i === 1 ? '#912b1b' : PARCHMENT_INK)),
  ]).setDepth(1011).setName(losses ? 'jingyang-result-2' : 'jingyang-result-1').setAlpha(0);
  scene.tweens.add({ targets: shade, alpha: 0.62, duration: 300 });
  scene.tweens.add({
    targets: report, y: 360, alpha: 1, duration: 320, ease: 'Sine.easeOut',
    onComplete: () => {
      showNextArrow(scene, () => {
        const camera = scene.cameras.main;
        camera.once('camerafadeoutcomplete', () => scene.scene.start('ChanganAssault'));
        camera.fadeOut(420);
      }).setDepth(1012).setName('jingyang-report-next');
    },
  });
}

export function beginJingyangOrders(scene) {
  // A town has at most one commander. Swapping keeps each army on the map only once.
  const assigned = new Map();
  const saved = resumePoint(scene);
  const roster = id => generals.find(general => general.id === id);
  for (const town of orders) {
    const general = roster(saved.assigned?.[town.id]);
    if (general && ![...assigned.values()].includes(general)) assigned.set(town.id, general);
  }
  let selected = roster(saved.selected);
  let pending = selected && orders.find(town => town.id === saved.pending);
  let drag = null;
  function saveOrders(issued) {
    checkpoint(scene, {
      step: 'orders', issued, selected: selected?.id, pending: pending?.id,
      assigned: Object.fromEntries([...assigned].map(([town, general]) => [town, general.id])),
    });
  }
  createParchmentPanel(scene, 364, 40, 620, 72);
  const hint = ink(scene, 674, 76, '', 24);
  for (const [y, label] of [[605, '主將'], [670, '軍令']]) {
    ink(scene, 320, y, label, 23, '#fff1c8').setShadow(1, 2, '#39180d', 3);
  }
  const selection = scene.add.graphics();
  selection.lineStyle(3, 0xffd77b).strokeRoundedRect(-99, -30, 198, 60, 7);
  selection.fillStyle(0xffd77b).fillTriangle(-9, -39, 9, -39, 0, -30);
  function issueOrders() {
    issue.setVisible(false).disableInteractive();
    for (const item of [...tabs, ...tokens, ...ordersOnMap, ...badges]) item.disableInteractive();
    saveOrders(true);
    showReport(scene, assigned.get('changan').id === 'lee');
  }
  const issue = createBattleButton(scene, 'jingyang-issue', '點擊下達軍令', issueOrders).setPosition(1148, 664);

  const targets = orders.map(town => scene.add.graphics().setPosition(town.x, town.y));
  const tabs = generals.map((general, i) => {
    const tab = makeGeneral(scene, general).setPosition(464 + i * 210, 605)
      .setName('general-' + general.id);
    enableDrag(tab, general);
    return tab;
  });
  const tokens = orders.map((town, i) => makeOrder(scene, town)
    .setPosition(464 + i * 210, 670).setName('order-' + town.id)
    .on('pointerdown', () => chooseOrder(town)));
  const ordersOnMap = orders.map(town => makeOrder(scene, town)
    .setPosition(town.x, orderY(town)).setScale(0.75)
    .setName('placed-order-' + town.id).setVisible(false).setDepth(1001)
    .on('pointerdown', () => chooseOrder(town)));
  const badges = generals.map(general => {
    const badge = makeGeneral(scene, general, true).setName('deployed-' + general.id);
    enableDrag(badge, general);
    return badge;
  });

  function updateBoard() {
    const complete = assigned.size === orders.length;
    hint.setText(complete && !selected ? '可重新部署，或右下角點擊下達軍令' :
      '先選主將，再選軍令，並將主將拖至對應地名。');
    selection.setVisible(!!selected);
    if (selected) selection.setPosition(tabs[generals.indexOf(selected)].x, 605);
    generals.forEach((general, i) => {
      const place = orders.find(town => assigned.get(town.id) === general);
      tabs[i].setAlpha(place && selected !== general ? 0.68 : 1);
      tabs[i].input.cursor = badges[i].input.cursor = pending && general === selected ? 'grab' : 'pointer';
      badges[i].setVisible(!!place);
      if (place) dock(badges[i], place);
    });
    orders.forEach((town, i) => {
      const placed = assigned.has(town.id);
      const active = pending === town;
      const marker = ordersOnMap[i];
      // A dimmed copy in the tray keeps previously issued orders easy to reselect.
      tokens[i].setAlpha(active || placed ? 0.42 : selected ? 1 : 0.7);
      marker.setVisible(active || placed);
      for (const card of [tokens[i], marker]) {
        // A travelling tally crosses the roster. Never let it intercept a quick drag.
        if (selected && !scene.tweens.isTweening(card)) card.setInteractive({ useHandCursor: true });
        else card.disableInteractive();
      }
      if (active || (!placed && !pending)) drawTarget(targets[i], town, active, false);
      else targets[i].clear();
    });
    if (complete && !pending) issue.setAlpha(1).setInteractive({ useHandCursor: true });
    else issue.setAlpha(0.5).disableInteractive();
    saveOrders(false);
  }

  function chooseOrder(town) {
    if (!selected || drag || pending === town) return;
    pending = town;
    if (assigned.has(town.id)) {
      updateBoard();
      return;
    }
    const index = orders.indexOf(town);
    const marker = ordersOnMap[index];
    const source = tokens[index];
    scene.tweens.killTweensOf(marker);
    marker.setPosition(source.x, source.y).setScale(1);
    scene.tweens.add({
      targets: marker, x: town.x, y: orderY(town), scale: 0.75,
      duration: 440, ease: 'Sine.easeInOut',
      onComplete: () => {
        if (selected && issue.visible) marker.setInteractive({ useHandCursor: true });
      },
    });
    updateBoard();
  }

  function assign(general, town) {
    const prev = orders.find(place => assigned.get(place.id) === general);
    const occupant = assigned.get(town.id);
    if (prev === town) return;
    if (prev && occupant) assigned.set(prev.id, occupant);
    else if (prev) assigned.delete(prev.id);
    assigned.set(town.id, general);
  }

  function destination(pointer) {
    // Only the chosen order's city, tally or commander is a valid drop target.
    return Math.abs(pointer.x - pending.x) <= pending.w / 2 + 15 &&
      pointer.y >= pending.y - pending.h / 2 - 12 && pointer.y <= orderY(pending) + 62;
  }

  function move(pointer) {
    if (drag?.pointer !== pointer) return;
    const over = destination(pointer);
    if (over) dock(drag.ghost, pending);
    else drag.ghost.setPosition(pointer.x, pointer.y - 44);
    if (drag.over === over) return;
    drag.over = over;
    const occupant = assigned.get(pending.id);
    if (occupant && occupant !== selected) badges[generals.indexOf(occupant)].setVisible(!over);
    drawTarget(targets[orders.indexOf(pending)], pending, true, over);
  }

  function finish(accepted) {
    if (accepted) {
      assign(selected, pending);
      selected = null;
      pending = null;
    }
    drag.ghost.destroy();
    drag = null;
    updateBoard();
  }

  function enableDrag(item, general) {
    item.setInteractive({ draggable: true, cursor: 'pointer' });
    item.on('pointerdown', () => {
      if (drag || selected === general) return;
      selected = general;
      pending = null;
      updateBoard();
    });
    item.on('dragstart', pointer => {
      if (drag || !pending || selected !== general) return;
      const ghost = makeGeneral(scene, selected, true).setDepth(1003);
      drag = { pointer, item, ghost, over: null };
      badges[generals.indexOf(selected)].setVisible(false);
      issue.disableInteractive();
      move(pointer);
    });
    item.on('drag', move);
    item.on('dragend', pointer => {
      if (drag?.pointer === pointer) finish(destination(pointer));
    });
  }

  const cancel = () => {
    if (!drag) return;
    scene.input.setDragState(drag.pointer, 0);
    drag.item.disableInteractive().setInteractive();
    finish();
  };
  scene.input.dragDistanceThreshold = 5;
  scene.game.events.on(Phaser.Core.Events.BLUR, cancel);
  scene.events.on(Phaser.Scenes.Events.PAUSE, cancel);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.PAUSE, cancel);
    scene.game.events.off(Phaser.Core.Events.BLUR, cancel);
  });
  updateBoard();
  if (saved.issued === true && assigned.size === orders.length) issueOrders();
}
