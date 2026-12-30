import Phaser from 'phaser';
import { dialogueProgress } from '../progress.js';
import { gameTextStyle } from '../ui/gameFont.js';
import { showNextArrow } from '../ui/jinyangStory.js';
import { createParchmentPanel, PARCHMENT_INK } from '../ui/parchment.js';
import { prepareTypewriterRows } from '../ui/typewriterRows.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';

export function beginHedongNarration(scene, onFinished) {
  narrateMap(scene, [
    {
      lines: [
        '屈突通並沒有按李淵設想的方式，',
        '而是選擇了派虎牙郎將桑顯和',
        '率數千名騎兵前去攻打，',
        '自己留在河東守城。',
      ],
      paths: ['attack'], autoAdvanceMs: 1500,
    },
    {
      lines: [
        '王長諧被打得猝不及防，',
        '孫華得知後繞到隋軍後方將其擊潰，',
        '桑顯和殘部逃回河東郡，',
        '途中為了阻攔追兵，將渡河的橋摧毀。',
      ],
      paths: ['flank', 'retreat'], clearRoutesAfter: true,
    },
    {
      lines: [
        '馮翊太守率郡歸唐，',
        '相繼有華陰縣令李孝常獻永豐倉，',
        '京兆萬年、醴泉等諸縣皆遣使歸附，',
        '屈突通陷入孤立無援、如困獸之局。',
      ],
      autoAdvanceMs: 1000,
    },
  ], onFinished);
}

export function beginHedongAftermath(scene, onFinished) {
  narrateMap(scene, [{
    lines: [
      '李淵率大軍從汾陽南下，',
      '包圍河東郡，屈突通閉城不出，',
      '堅守河東，一時無法攻克。',
    ],
    paths: ['south'], autoAdvanceMs: 2100,
  }], onFinished);
}

// Sun Hua strikes the rear of the attacking column near Hedong.
const attackTail = [593, 415];
const wangFlag = [539, 296];
const yellow = { ink: 0xffd342, edge: 0x925113 };
const routes = {
  attack: { points: [...attackTail, 546, 400, 531, 353, ...wangFlag], ink: 0xc33624, edge: 0x742014 },
  flank: { points: [400, 317, 480, 319, 502, 401, ...attackTail], ...yellow },
  retreat: { points: [...wangFlag, 593, 310, 603, 355, 607, 413], ink: 0xc33624, edge: 0x742014 },
  // Bend east of Qu Tutong's standard, ending just above the Hedong marker.
  south: { points: [674, 124, 741, 215, 763, 400, 624, 417], ...yellow },
};

export function drawMapArrow(scene, name, curve, onComplete, { ink, edge, duration = 900, onProgress } = yellow) {
  const arrow = scene.add.graphics().setName(name);
  const length = curve.getLength();
  function paint(progress) {
    arrow.clear();
    if (progress <= 0) return;
    const head = Math.min(19 / length, progress * 0.7);
    const base = progress - head;
    const tip = curve.getPointAt(progress);
    onProgress?.(tip, progress);
    const breadth = head * length * 0.6;
    const left = [], right = [];
    for (let i = 0; i <= 24; i++) {
      const t = base * i / 24;
      const point = curve.getPointAt(t);
      const normal = curve.getTangentAt(t).normalizeRightHand().scale(breadth * (0.16 + 0.32 * i / 24));
      left.push(point.clone().add(normal));
      right.push(point.subtract(normal));
    }
    const wing = curve.getTangentAt(base).normalizeRightHand().scale(breadth);
    const neck = curve.getPointAt(base);
    const shape = [...left, neck.clone().add(wing), tip, neck.subtract(wing), ...right.reverse()];
    arrow.lineStyle(4, 0xffe6ae, 0.9).strokePoints(shape, true);
    arrow.fillStyle(ink).fillPoints(shape, true);
    arrow.lineStyle(1.5, edge).strokePoints(shape, true);
  }
  if (duration === 0) {
    paint(1);
    return arrow;
  }
  scene.tweens.addCounter({
    from: 0, to: 1, duration, ease: 'Sine.easeInOut',
    onUpdate: counter => paint(counter.getValue()),
    onComplete,
  });
  return arrow;
}

export function narrateMap(scene, passages, onFinished, panelBounds = [745, 124, 498, 208]) {
  const style = gameTextStyle(23, { color: PARCHMENT_INK, lineSpacing: 7, padding: 3, resolution: 3 });
  const panel = createParchmentPanel(scene, ...panelBounds).setAlpha(0);
  scene.tweens.add({ targets: panel, alpha: 0.96, duration: 260, ease: 'Sine.easeOut' });
  const arrows = [];
  let rows, finishTyping, autoNext;
  const progress = dialogueProgress(scene, passages.length);
  let page = progress.index;
  let drawing = false;
  let advanceRequested = false;

  // Rebuild the routes still on the map without replaying earlier passages.
  for (const passage of passages.slice(0, page)) {
    passage.restore?.();
    if (passage.clearRoutesAfter) {
      arrows.splice(0).forEach(arrow => arrow.destroy());
    } else {
      for (const id of passage.paths ?? []) {
        const curve = new Phaser.Curves.CubicBezier(routes[id].points);
        arrows.push(drawMapArrow(scene, 'hedong-' + id, curve, undefined, { ...routes[id], duration: 0 }));
      }
    }
  }

  function finishMotion() {
    drawing = false;
    if (advanceRequested) advance();
  }

  function playRoute(paths, index) {
    if (index === paths.length) return finishMotion();
    const id = paths[index];
    const curve = new Phaser.Curves.CubicBezier(routes[id].points);
    arrows.push(drawMapArrow(scene, 'hedong-' + id, curve, () => playRoute(paths, index + 1), routes[id]));
  }

  // Natural completion and skipping the typewriter share this single cue.
  function onTextComplete() {
    const { paths, animate, autoAdvanceMs } = passages[page];
    if (autoAdvanceMs) autoNext = scene.time.delayedCall(autoAdvanceMs, advance);
    if (!paths && !animate) return;
    drawing = true;
    scene.time.delayedCall(150, () => {
      if (animate) return animate(finishMotion);
      if (arrows.length) scene.tweens.add({ targets: arrows, alpha: 0.36, duration: 300 });
      playRoute(paths, 0);
    });
  }

  function showPassage() {
    progress.show(page);
    const { lines } = passages[page];
    const text = lines.join('\n');
    // 馮 is missing from the bundled subset. Keep the fallback local to this passage.
    const fontFamily = text.includes('馮') ? style.fontFamily + ', "Kaiti TC", STKaiti, KaiTi, "Songti TC", serif' : style.fontFamily;
    rows = prepareTypewriterRows(scene, lines, { ...style, fontFamily });
    rows.centerAt(panel.x + panel.displayWidth / 2, panel.y + panel.displayHeight / 2);
    finishTyping = typeAdviceLine(scene, text, rows.reveal, onTextComplete, page === 0 ? 260 : 0);
  }

  function advance() {
    if (!finishTyping || finishTyping()) return;
    // A chapter ending needs a fresh press after the animation, even if the player skipped text.
    if (drawing) {
      advanceRequested = !passages[page].requireAdvanceAfterMotion;
      return;
    }
    advanceRequested = false;
    finishTyping = null;
    autoNext?.remove(false);
    autoNext = null;
    if (page === passages.length - 1) {
      button.disableInteractive().setVisible(false);
      onFinished([panel, ...rows.labels]);
      return;
    }
    const outgoing = passages[page].clearRoutesAfter ? [...rows.labels, ...arrows.splice(0)] : rows.labels;
    scene.tweens.add({
      targets: outgoing, alpha: 0, duration: 240, ease: 'Sine.easeIn',
      onComplete: () => {
        outgoing.forEach(item => item.destroy());
        page++;
        showPassage();
      },
    });
  }

  const button = showNextArrow(scene, advance, { persistent: true });
  showPassage();
}
