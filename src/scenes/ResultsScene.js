import Phaser from 'phaser';
import { makeWhiteBackgroundTransparent } from '../characters/campCharacterTextures.js';
import { createBattleButton, label } from './battleHudElements.js';
import { preloadParchment } from '../ui/parchment.js';
import { createResultPlaque } from '../ui/resultPlaque.js';
import { createResultRibbons } from '../effects/resultRibbons.js';
import { preloadReturnMap } from './YanmenMap.js';
import { dissolveToScene } from '../utils/dissolveToScene.js';
import { advanceAfter, useYanmenNavigation } from './YanmenNavigation.js';

const RESULTS = {
  unrest: { stars: 0, message: '死於戰亂／饑荒。' },
  dodge: { stars: 1, message: '恭喜救駕成功！', title: '英勇就義' },
  sortie: { stars: 2, message: '恭喜救駕成功！', title: '英勇就義' },
  survived: { stars: 3, message: '恭喜擊退敵軍，俘虜敵軍2000人，救駕成功！', title: '智勇雙全' },
};

const FIELD = 'results-victory-field';
const ORIGINAL = 'results-lee-victory-original';
const VICTOR = 'results-lee-victory';
const CUTOUT = 'results-lee-victory-cutout';
const GHOST = 'results-dying-ghost';
const MAX_STARS = 3;
const { IntegerToColor, Interpolate } = Phaser.Display.Color;
const dimFill = IntegerToColor(0x48443e);
const goldFill = IntegerToColor(0xffca54);
const dimEdge = IntegerToColor(0x786f62);
const goldEdge = IntegerToColor(0xffedab);
const VICTOR_REFERENCE_HEIGHT = 564; // Original sword-tip-to-hoof height used to place the rider.
const VICTOR_HEIGHT = VICTOR_REFERENCE_HEIGHT * 0.9;

function prepareVictor(scene) {
  if (scene.textures.exists(VICTOR)) return;
  makeWhiteBackgroundTransparent(scene, ORIGINAL, CUTOUT, {
    cleanWhiteFringe: true,
    backgroundSeeds: [[982, 714]],
  });
  // The source silhouette is 1561 px tall. Prefilter the crop before displaying
  // the fine outlines of the sword and reins at their in-game size.
  const texture = scene.textures.createCanvas(VICTOR, 909, 1176);
  const context = texture.getContext();
  context.imageSmoothingQuality = 'high';
  context.drawImage(scene.textures.get(CUTOUT).getSourceImage(), 84, 84, 1212, 1568, 0, 0, texture.width, texture.height);
  texture.refresh();
  scene.textures.remove(CUTOUT);
}

export function fadeToResults(scene, outcome, duration = 550) {
  const camera = scene.cameras.main;
  camera.once('camerafadeoutcomplete', () => scene.scene.start('ResultsScene', { outcome }));
  camera.fadeOut(duration, 0, 0, 0);
}

function lightEarnedStars(scene, earnedStars, onComplete) {
  earnedStars.forEach((star, index) => {
    scene.tweens.addCounter({
      from: 0, to: 1, delay: 200 + index * 400, duration: 240, ease: 'Sine.easeInOut',
      onUpdate(tween) {
        const t = tween.getValue();
        star.fillColor = Interpolate.ColorWithColor(dimFill, goldFill, 1, t).color;
        star.strokeColor = Interpolate.ColorWithColor(dimEdge, goldEdge, 1, t).color;
      },
      onComplete: index === earnedStars.length - 1 ? onComplete : undefined,
    });
  });
}

export default class ResultsScene extends Phaser.Scene {
  constructor(initialOutcome = 'unrest') {
    super('ResultsScene');
    this.initialOutcome = initialOutcome;
  }

  init(data) {
    this.outcome = data?.outcome ?? this.initialOutcome;
  }

  preload() {
    if (this.outcome === 'unrest') {
      preloadParchment(this);
      if (!this.textures.exists(GHOST)) {
        this.load.image(GHOST, new URL('../../assets/Lee/DyingGhost.jpg', import.meta.url).href);
      }
      return;
    }
    preloadReturnMap(this);
    if (this.outcome !== 'survived') return;
    if (!this.textures.exists(FIELD)) {
      this.load.image(FIELD, new URL('../../assets/backgrounds/ending1.jpg', import.meta.url).href);
    }
    if (!this.textures.exists(ORIGINAL)) {
      this.load.image(ORIGINAL, new URL('../../assets/Lee/LeeVictory.png', import.meta.url).href);
    }
  }

  create() {
    this.navigation = useYanmenNavigation(this);
    const camera = this.cameras.main;
    camera.setBackgroundColor('#000000');
    if (this.outcome !== 'survived') {
      this.showText();
      return;
    }

    const { width, height } = this.scale;
    const field = this.add.image(width / 2, height / 2, FIELD).setName('result-field');
    field.setScale(Math.max(width / field.width, height / field.height));

    prepareVictor(this);
    const footX = width * 0.76 - 38;
    // Keep the grounded hoof at its original position as the rider's size changes.
    const footY = height * 0.58 + (1649 - 84 - 1568 / 2) * VICTOR_REFERENCE_HEIGHT / 1561;
    const shadow = this.add.ellipse(footX + 24, footY, 207, 24, 0x403521, 0.18);
    const rider = this.add.image(footX, footY, VICTOR).setName('result-victor')
      .setOrigin((640 - 84) / 1212, (1649 - 84) / 1568);
    rider.setScale(VICTOR_HEIGHT / 1561 * 1212 / rider.width);

    camera.once('camerafadeincomplete', () => {
      advanceAfter(this, this.navigation, 2000, () => {
        camera.once('camerafadeoutcomplete', () => {
          field.destroy();
          shadow.destroy();
          rider.destroy();
          camera.fadeEffect.reset();
          this.showText();
        });
        camera.fadeOut(550);
      });
    });
    camera.fadeIn(500);
  }

  showText() {
    const { stars, message, title } = RESULTS[this.outcome];
    const { width, height } = this.scale;
    const x = width / 2;
    const y = height / 2;
    const honours = this.outcome !== 'unrest';
    const messageLabel = label(this, x, honours ? y - 8 : y + 14, message, '36px')
      .setName('result-message').setColor('#452913').setDepth(1);
    const plaqueWidth = Math.max(590, Math.ceil(messageLabel.width) + 116);
    const frame = createResultPlaque(this, x, y, plaqueWidth, { plain: !honours }).setName('result-frame');
    const items = [frame, messageLabel];
    const earnedStars = [];
    if (honours) {
      items.push(createResultRibbons(this, x, y, plaqueWidth).setDepth(-1));
      for (let index = 0; index < MAX_STARS; index++) {
        const starX = x + (index - (MAX_STARS - 1) / 2) * 90;
        const star = this.add.star(starX, y - 138, 5, 10, 24, dimFill.color)
          .setName(`result-star-${index + 1}`)
          .setStrokeStyle(1.5, dimEdge.color).setScale(1.5);
        items.push(star);
        if (index < stars) earnedStars.push(star);
      }
      items.push(label(this, x, y + 62, `獲得「${title}」稱號`, '30px')
        .setName('result-title').setColor('#fff3c9').setDepth(1));
    } else {
      const texture = this.textures.get(GHOST);
      // The artwork occupies this part of its transparent 768 px square.
      if (!texture.has('silhouette')) texture.add('silhouette', 0, 158, 78, 429, 677);
      const ghost = this.add.image(x + plaqueWidth / 2 - 26, y + 144, GHOST, 'silhouette')
        .setName('result-dying-ghost').setOrigin(0.5, 1).setDepth(1);
      ghost.setScale(154 / ghost.height);
      items.push(ghost);
    }
    for (const item of items) item.setAlpha(0);
    this.tweens.add({
      targets: items, alpha: 1, duration: 450, ease: 'Sine.easeOut',
      onComplete: () => {
        if (!honours) {
          const restart = createBattleButton(this, 'result-restart', '點擊／空格重新開始', () => {
            const camera = this.cameras.main;
            camera.once('camerafadeoutcomplete', () => this.scene.start('RecruitmentScene'));
            camera.fadeOut(450);
          }, { navigation: this.navigation }).setPosition(x, y + 202).setScale(0.86).setAlpha(0);
          this.tweens.add({ targets: restart, alpha: 1, duration: 260, ease: 'Sine.easeOut' });
          return;
        }
        lightEarnedStars(this, earnedStars, () => {
          advanceAfter(this, this.navigation, 2500, () => dissolveToScene(this, 'JinyangReturn', 1000));
        });
      },
    });
  }
}
