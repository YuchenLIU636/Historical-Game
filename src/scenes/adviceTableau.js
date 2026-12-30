import { gameTextStyle } from '../ui/gameFont.js';
import { createDialogueLetter, DIALOGUE_INK } from '../ui/dialogueLetter.js';
import { prepareTypewriterRows } from '../ui/typewriterRows.js';
import { ADVICE_PUNCTUATION, typeAdviceLine } from '../utils/typeAdviceLine.js';

const ART = {
  'yanmen-wall': new URL('../../assets/backgrounds/YangWall.jpg', import.meta.url).href,
  dayflag: new URL('../../assets/backgrounds/dayflag.jpg', import.meta.url).href,
  'night-tujue': new URL('../../assets/backgrounds/NightTujue.jpg', import.meta.url).href,
  'lee-idea': new URL('../../assets/Lee/LeeEmoji/LeeIdea.jpg', import.meta.url).href,
};
const MAX_LINE_LENGTH = 25;

export function preloadAdviceTableau(scene) {
  for (const [key, url] of Object.entries(ART)) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

// Fix the line breaks before typing. Prefer whole clauses and keep punctuation
// with the preceding character so the visible words never reflow mid-sentence.
function dialogueRows(text) {
  const remaining = Array.from(text);
  const rows = [];
  while (remaining.length > MAX_LINE_LENGTH) {
    let cut = MAX_LINE_LENGTH;
    if (ADVICE_PUNCTUATION.test(remaining[cut])) cut--;
    for (let i = cut - 1; i >= Math.floor(MAX_LINE_LENGTH / 2); i--) {
      if (ADVICE_PUNCTUATION.test(remaining[i])) {
        cut = i + 1;
        break;
      }
    }
    rows.push(remaining.splice(0, cut).join(''));
  }
  rows.push(remaining.join(''));
  return rows;
}

export function createAdviceTableau(scene) {
  const { width, height } = scene.scale;
  const wall = scene.add.image(width / 2, height / 2, 'yanmen-wall').setName('advice-wall');
  const day = scene.add.image(width / 2, height / 2, 'dayflag').setName('advice-day').setAlpha(0).setDepth(1);
  for (const layer of [wall, day]) {
    layer.setScale(Math.max(width / layer.width, height / layer.height));
  }
  const night = scene.add.image(width / 2, 0, 'night-tujue').setName('advice-night')
    .setOrigin(0.5, 0).setAlpha(0).setDepth(2);
  const upperHalf = Math.floor(night.height / 2);
  night.setCrop(0, 0, night.width, upperHalf);
  night.setScale(Math.max(width / night.width, height / upperHalf));

  // The supplied 2000px illustration has large transparent margins. Pin the
  // visible lower left (351,1759), rather than the corner of its square canvas.
  const portrait = scene.add.image(50, height - 31, 'lee-idea').setName('advice-lee-idea').setDepth(20);
  portrait.setOrigin(351 / portrait.width, 1759 / portrait.height).setScale(248 / 1427);

  const textStyle = gameTextStyle(26, { color: DIALOGUE_INK, padding: { y: 3 }, lineSpacing: 2 });
  const bubble = scene.add.container(290, height - 195)
    .setName('advice-dialogue').setDepth(21).setVisible(false);
  const backgrounds = { day, night };

  function setBackground(key, immediate = false) {
    const layer = backgrounds[key];
    if (!layer || layer.alpha === 1 || scene.tweens.isTweening(layer)) return;
    if (immediate) return layer.setAlpha(1);
    // An opaque previous shot below the incoming picture avoids a dark flash.
    scene.tweens.add({ targets: layer, alpha: 1, duration: 720, ease: 'Sine.easeInOut' });
  }

  function typeLine(text, { onCharacter, onComplete } = {}) {
    const rows = dialogueRows(text);
    bubble.removeAll(true);
    const layout = prepareTypewriterRows(scene, rows, textStyle);
    const boxWidth = layout.width + 48;
    const boxHeight = layout.height + 30;
    layout.centerAt(boxWidth / 2, -boxHeight / 2);
    const frame = createDialogueLetter(scene, {
      x: 0, y: -boxHeight, width: boxWidth, height: boxHeight,
      tail: { tipX: -33, tipY: 48, baseX: 50, halfWidth: 20 },
    });
    layout.labels[0].setName('advice-dialogue-text');
    bubble.add([frame, ...layout.labels]);
    bubble.setVisible(true);

    return typeAdviceLine(scene, rows.join('\n'), prefix => {
      layout.reveal(prefix);
      onCharacter?.(prefix.replaceAll('\n', ''));
    }, onComplete);
  }

  return { setBackground, typeLine };
}
