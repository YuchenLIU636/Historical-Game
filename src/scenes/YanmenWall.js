import Phaser from 'phaser';
import { checkpoint, resumePoint } from '../progress.js';
import { preloadParchment, createParchmentPanel, PARCHMENT_INK } from '../ui/parchment.js';
import { label } from './battleHudElements.js';
import { showWallRescuePrompt } from './wallRescuePrompt.js';
import { advanceAfter, useYanmenNavigation } from './YanmenNavigation.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { createWallEmperor, preloadWallEmperor } from '../characters/WallEmperor.js';

const FADE_MS = 600;
const NARRATION = '此時隋煬帝車駕正在雁門，官軍不敵，隋煬帝被圍困在雁門城中。';

export default class YanmenWall extends Phaser.Scene {
  constructor() {
    super('YanmenWall');
  }

  preload() {
    preloadParchment(this);
    this.load.image('yanmen-wall', new URL('../../assets/backgrounds/YangWall.jpg', import.meta.url).href);
    preloadWallEmperor(this);
    this.load.image('sui-portrait', new URL('../../assets/EmperorSui/Sui.png', import.meta.url).href);
  }

  create() {
    this.navigation = useYanmenNavigation(this);
    const { width, height } = this.scale;
    const wall = this.add.image(width / 2, height / 2, 'yanmen-wall');
    wall.setScale(Math.max(width / wall.width, height / wall.height));

    createWallEmperor(this);

    this.cameras.main.once('camerafadeincomplete', () => this.showNarration());
    this.cameras.main.fadeIn(FADE_MS);
  }

  showNarration() {
    const { width, height } = this.scale;
    const caption = label(this, 0, 0, NARRATION, '26px')
      .setName('wall-narration-text').setColor(PARCHMENT_INK);
    const panelWidth = caption.width + 64;
    // Reserve the complete line so the first character stays still as the text grows.
    caption.setOrigin(0, 0.5).setX(-caption.width / 2).setText('');
    const frame = createParchmentPanel(this, -panelWidth / 2, -26, panelWidth, 52);
    const panel = this.add.container(width / 2, height - 42, [frame, caption]).setDepth(3).setAlpha(0);
    const prompt = () => {
      checkpoint(this, { step: 'rescue' });
      showWallRescuePrompt(this, panel);
    };
    if (resumePoint(this).step === 'rescue') return prompt();
    this.tweens.add({
      targets: panel, alpha: 1, duration: 240, ease: 'Sine.easeOut',
    });
    this.navigation.advance = typeAdviceLine(this, NARRATION, text => caption.setText(text), () => {
      advanceAfter(this, this.navigation, 1000, prompt);
    }, 240);
  }
}
