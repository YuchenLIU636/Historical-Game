import Phaser from 'phaser';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { preloadParchment, createParchmentPanel, OPENING_PARCHMENT_ALPHA, PARCHMENT_INK } from '../ui/parchment.js';

export default class ChapterTitle extends Phaser.Scene {
  constructor(key, title) {
    super(key);
    this.title = title;
  }

  preload() {
    preloadParchment(this);
    if (!this.textures.exists('opening-war')) {
      const backgroundUrl = new URL('../../assets/backgrounds/opening-war.jpg', import.meta.url).href;
      this.load.image('opening-war', backgroundUrl);
    }
  }

  create() {
    this.cameras.main.setBackgroundColor('#080a0e');
    const background = this.add.image(640, 360, 'opening-war');
    const coverScale = Math.max(1280 / background.width, 720 / background.height);
    background
      .setDisplaySize(background.width * coverScale, background.height * coverScale)
      .setDepth(-10);
    this.add.rectangle(640, 360, 1280, 720, 0x05070b, 0.34).setDepth(-9);

    createParchmentPanel(this, 290, 270, 700, 180).setAlpha(OPENING_PARCHMENT_ALPHA);

    gameText(this, 640, 360, this.title, gameTextStyle(48, {
      color: PARCHMENT_INK,
      letterSpacing: 3,
    })).setOrigin(0.5);

    this.cameras.main.fadeIn(650, 0, 0, 0);
  }
}
