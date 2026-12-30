import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { createParchmentPanel, PARCHMENT_INK, setParchmentHover } from '../ui/parchment.js';

export function label(scene, x, y, text, fontSize) {
  return gameText(scene, x, y, text, gameTextStyle(fontSize, {
    color: '#fff2d4', padding: { y: 3 },
  })).setOrigin(0.5);
}

export function keycap(scene, text) {
  const glyph = label(scene, 0, 0, text, '15px').setColor('#372a1a');
  const width = glyph.width + 14;
  const cap = scene.add.graphics();
  cap.fillStyle(0xb49361).fillRoundedRect(-width / 2, -11, width, 25, 4);
  cap.fillStyle(0xf1dab0).fillRoundedRect(-width / 2, -12, width, 23, 4);
  return scene.add.container(0, 0, [cap, glyph]).setSize(width, 26);
}

export function createBattleButton(scene, name, text, onConfirm, { repeatable = false, navigation } = {}) {
  const caption = gameText(scene, 0, 0, text, gameTextStyle(28, {
    color: PARCHMENT_INK, padding: { y: 4 },
  })).setOrigin(0.5);
  const width = caption.width + 64;
  const plate = createParchmentPanel(scene, -width / 2, -35, width, 70);
  const button = scene.add.container(0, 0, [plate, caption])
    .setName(name).setSize(width, 70).setDepth(1002)
    .setInteractive({ useHandCursor: true });
  button.on('pointerover', () => setParchmentHover(plate, true));
  button.on('pointerout', () => setParchmentHover(plate, false));

  const keyboard = scene.input.keyboard;
  const confirm = () => {
    if (!button.input?.enabled) return;
    if (!repeatable) {
      if (navigation) navigation.advance = null;
      button.disableInteractive();
      button.off('pointerdown', confirm);
      keyboard?.off('keydown-SPACE', onSpace);
    }
    onConfirm(button);
  };
  const onSpace = (event) => {
    if (!event.repeat) confirm();
  };
  keyboard?.on('keydown-SPACE', onSpace);
  if (navigation) navigation.advance = confirm;
  button.on('pointerdown', confirm);
  button.once('destroy', () => keyboard?.off('keydown-SPACE', onSpace));
  return button;
}
