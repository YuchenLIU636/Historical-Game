import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { createParchmentPanel, getParchmentSource, PARCHMENT_INK, setParchmentHover } from '../ui/parchment.js';
import { prepareTypewriterRows } from '../ui/typewriterRows.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { createBattleButton } from './battleHudElements.js';
import { playGatheringFlight } from './jinyangGatheringFlight.js';
import { SCROLL_BOUNDS, paintHandscroll } from './jinyangHandscroll.js';
import { makeScrollPaper } from './jinyangScrollPaper.js';
import { checkpoint, resumePoint } from '../progress.js';

// Source illustration coordinates at the centre of the desktop.
const DESK = { x: 1031, y: 782, promptY: 927 };
const DESK_UNROLLED = 0.84;
const SCROLL_LINES = ['天下分崩，群雄並起', '廣結豪俊，或許是個好辦法'];

function scrollTexture(scene, density) {
  const key = `jinyang-handscroll-${density}x`;
  if (scene.textures.exists(key)) return scene.textures.get(key);
  return scene.textures.createCanvas(key, SCROLL_BOUNDS.width * density, SCROLL_BOUNDS.height * density);
}

function showOpenPrompt(scene, x, y, openScroll) {
  checkpoint(scene, { step: 'desk' });
  const panel = createParchmentPanel(scene, -110, -26, 220, 52);
  const label = gameText(scene, 0, 0, '點擊打開卷軸', gameTextStyle(24, { color: PARCHMENT_INK }))
    .setOrigin(0.5);
  const button = scene.add.container(x, y, [panel, label])
    .setName('gathering-scroll-prompt').setSize(220, 52).setAlpha(0)
    .setInteractive({ useHandCursor: true });
  button.on('pointerover', () => setParchmentHover(panel, true));
  button.on('pointerout', () => setParchmentHover(panel, false));
  button.once('pointerdown', () => {
    button.destroy();
    openScroll();
  });
  scene.tweens.add({ targets: button, alpha: 1, duration: 280, ease: 'Sine.easeOut' });
}

function readGatheringScroll(scene, x, y) {
  const rows = prepareTypewriterRows(scene, SCROLL_LINES, gameTextStyle(32, {
    color: PARCHMENT_INK, padding: 4, lineSpacing: 12, resolution: 3,
  }));
  rows.centerAt(x, y);
  rows.labels.forEach((label, index) => label.setName(`gathering-scroll-line-${index + 1}`).setDepth(3));

  function startGathering(button) {
    checkpoint(scene, { step: 'flight' });
    button?.destroy();
    playGatheringFlight(scene, x, y, () => {
      scene.time.delayedCall(1000, () => {
        const camera = scene.cameras.main;
        camera.once('camerafadeoutcomplete', () => scene.scene.start('JinyangRoomScene'));
        camera.fadeOut(550);
      });
    });
  }

  function offerGathering() {
    checkpoint(scene, { step: 'ready' });
    const button = createBattleButton(scene, 'gathering-start', '點擊／按空格開啟廣結豪俊', startGathering)
      .setPosition(x, y + 177).setAlpha(0);
    scene.tweens.add({ targets: button, alpha: 1, duration: 240, ease: 'Sine.easeOut' });
  }
  function writeLine(index) {
    checkpoint(scene, { step: 'scroll', line: index });
    const label = rows.labels[index];
    typeAdviceLine(scene, SCROLL_LINES[index], prefix => label.setText(prefix), () => {
      if (index + 1 < SCROLL_LINES.length) {
        scene.time.delayedCall(380, () => writeLine(index + 1));
        return;
      }
      offerGathering();
    });
  }
  const { step, line } = resumePoint(scene);
  if (step === 'ready' || step === 'flight') {
    rows.reveal(SCROLL_LINES.join('\n'));
    if (step === 'ready') offerGathering();
    else startGathering();
  } else {
    if (line === 1) rows.reveal(SCROLL_LINES[0]);
    writeLine(line === 1 ? 1 : 0);
  }
}

export function layOutGatheringScroll(scene, room) {
  const corner = room.getTopLeft();
  const centerX = corner.x + DESK.x * room.scaleX;
  const centerY = corner.y + DESK.y * room.scaleY;
  const paper = makeScrollPaper(getParchmentSource(scene));
  const deskDensity = 2;
  const desktop = scrollTexture(scene, deskDensity);
  function render(texture, density, unrolled, lifted = 0) {
    paintHandscroll(texture.getContext(), density, paper, unrolled, lifted);
    texture.refresh();
  }
  render(desktop, deskDensity, 0);
  const scroll = scene.add.image(centerX, centerY, desktop.key)
    .setName('gathering-handscroll').setScale(room.scaleX / deskDensity);

  function inspectScroll(restored = false) {
    const { width, height } = scene.scale;
    const shade = scene.add.rectangle(width / 2, height / 2, width, height, 0x160f09)
      .setDepth(1).setAlpha(0);
    scene.tweens.add({ targets: shade, alpha: 0.56, duration: 500 });
    const readDensity = 5;
    const reading = scrollTexture(scene, readDensity);
    if (restored) {
      render(reading, readDensity, 1, 1);
      scroll.setTexture(reading.key).setPosition(width / 2, height / 2).setScale(4.55 / readDensity).setDepth(2);
      readGatheringScroll(scene, scroll.x, scroll.y);
      return;
    }
    checkpoint(scene, { step: 'scroll' });
    render(reading, readDensity, DESK_UNROLLED);
    scroll.setTexture(reading.key).setScale(room.scaleX / readDensity).setDepth(2);
    scene.tweens.addCounter({
      from: 0, to: 1, duration: 950, ease: 'Sine.easeInOut',
      onUpdate: tween => {
        const t = tween.getValue();
        // Leave a few windings on the desk. As the scroll tips towards the
        // reader, its last folds open visibly in close-up.
        const tail = Math.max(0, (t - 0.38) / 0.62);
        const unrolled = DESK_UNROLLED + (1 - DESK_UNROLLED) * tail * tail * (3 - 2 * tail);
        render(reading, readDensity, unrolled, t);
        scroll.setPosition(centerX + (width / 2 - centerX) * t, centerY + (height / 2 - centerY) * t)
          .setScale((room.scaleX + (4.55 - room.scaleX) * t) / readDensity);
      },
      onComplete: () => readGatheringScroll(scene, scroll.x, scroll.y),
    });
  }

  const { step } = resumePoint(scene);
  if (['scroll', 'ready', 'flight'].includes(step)) return inspectScroll(true);
  const prompt = () => showOpenPrompt(scene, centerX, corner.y + DESK.promptY * room.scaleY, inspectScroll);
  if (step === 'desk') {
    render(desktop, deskDensity, DESK_UNROLLED);
    return prompt();
  }
  scene.tweens.addCounter({
    from: 0, to: DESK_UNROLLED, delay: 650, duration: 2100, ease: 'Sine.easeInOut',
    onUpdate: tween => render(desktop, deskDensity, tween.getValue()),
    onComplete: prompt,
  });
}
