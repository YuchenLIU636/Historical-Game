import Phaser from 'phaser';
import { huoyiCommanders } from './HuoyiFormation.js';
import { imperialFigure, preloadImperialFigures } from '../characters/imperialFigures.js';
import { playCostumeTransformation } from '../animations/recruitmentTransformation.js';
import { createParchmentPanel, PARCHMENT_INK, preloadParchment } from '../ui/parchment.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { narrateMap } from './hedongNarration.js';
import { createBlurredBackdrop } from '../utils/createBlurredBackdrop.js';
import { checkpoint, resumePoint } from '../progress.js';

const hall = { key: 'tang-hall', url: new URL('../../assets/4/bg.4.17.png', import.meta.url).href };
const court = { key: 'tang-court', url: new URL('../../assets/4/TangCourt.png', import.meta.url).href };

function placeCourt(scene) {
  const atlas = scene.textures.get(court.key);
  // Match the perspective of the two carpet edges. The ministers face inward
  // from the left and the armoured officers face them from the right.
  const pairs = [
    { x: 304, feet: 517, height: 208, civil: 636, military: 1028 },
    { x: 196, feet: 573, height: 232, civil: 244, military: 216 },
    { x: 77, feet: 639, height: 256, civil: 1055, military: 610 },
  ];
  function stand(name, frame, x, feet, height) {
    if (!atlas.has(name)) atlas.add(name, 0, ...frame);
    const actor = scene.add.image(x, feet, court.key, name).setOrigin(0.5, 1)
      .setName(name).setDepth(-1).setTint(0xffefdc);
    actor.setScale(height / actor.height);
    scene.add.ellipse(x, feet - 3, actor.displayWidth * 0.89, height * 0.05,
      0x451706, 0.32).setDepth(-2);
  }
  pairs.forEach(({ x, feet, height, civil, military }, i) => {
    stand('court-minister-' + i, [civil - 116, 5, 232, 619], x, feet, height);
    stand('court-officer-' + i, [military - 129, 632, 258, 616], scene.scale.width - x, feet, height);
  });
}

// A band of light reveals the robe from the crown down. Each row shows only
// one costume, so the two faces never double up during the transformation.
function revealRobe(scene, armour, robe, duration) {
  const glow = scene.add.graphics().setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
  for (let i = 1; i <= 12; i++) {
    glow.fillStyle(0xffd981, 0.095).fillEllipse(0, 0, 106 + i * 5, i * 4);
  }
  const reveal = t => {
    const cut = Math.round(armour.height * t);
    armour.setCrop(0, cut, armour.width, armour.height - cut);
    robe.setCrop(0, 0, robe.width, Math.round(robe.height * t));
    glow.setPosition(robe.x, robe.y - robe.displayHeight * (1 - t)).setAlpha(Math.min(1, t * 9, (1 - t) * 9));
  };
  reveal(0);
  robe.setAlpha(1);
  scene.tweens.addCounter({
    from: 0, to: 1, duration, ease: 'Sine.easeInOut',
    onUpdate: tween => reveal(tween.getValue()),
    onComplete: () => {
      robe.setCrop();
      armour.destroy();
      glow.destroy();
    },
  });
}

function showSuccess(scene, narration = []) {
  checkpoint(scene, { step: 'success' });
  const { width, height } = scene.scale;
  // Capture only the court so the old narration never shows through the new panel.
  narration.forEach(item => item.setVisible(false));
  const blur = createBlurredBackdrop(scene, width, height).setDepth(10).setAlpha(0);
  if (narration.length) {
    narration.forEach(item => item.setVisible(true));
    scene.tweens.add({
      targets: narration, alpha: 0, duration: 240,
      onComplete: () => narration.forEach(item => item.destroy()),
    });
  }
  const shade = scene.add.rectangle(0, 0, width, height, 0x271408, 0.34).setOrigin(0).setDepth(11).setAlpha(0);
  scene.tweens.add({
    targets: [blur, shade], alpha: 1, duration: 650, ease: 'Sine.easeInOut',
    onUpdate: () => {
      if (blur.blurEffect) blur.blurEffect.strength = blur.alpha;
    },
  });

  const paper = createParchmentPanel(scene, -316, -145, 632, 290);
  const title = scene.add.text(0, -73, '闖關成功！', {
    fontFamily: 'TianceKai, "Kaiti TC", STKaiti, KaiTi, "Songti TC", serif',
    fontSize: '56px', color: '#922e18', padding: 4, resolution: 3,
  }).setOrigin(0.5);
  const detail = gameTextStyle(29, { color: PARCHMENT_INK, padding: 4, resolution: 3 });
  const message = gameText(scene, 0, 13, '恭喜你成功完成前四關！', detail).setOrigin(0.5);
  const next = gameText(scene, 0, 71, '後續關卡持續開發中……', detail).setOrigin(0.5);
  const teaser = gameText(scene, 0, 71, '敬請期待！', { ...detail, color: '#b52316' }).setOrigin(0.5);
  // Center both runs as one line, without doubling the text padding at the join.
  next.x = -teaser.width / 2 + teaser.padding.left;
  teaser.x = next.width / 2 - next.padding.right;
  const panel = scene.add.container(width / 2, height / 2, [paper, title, message, next, teaser])
    .setName('coronation-success').setDepth(12).setAlpha(0).setScale(0.95);
  scene.tweens.add({ targets: panel, alpha: 1, scale: 1, delay: 260, duration: 420, ease: 'Sine.easeOut' });
}

export default class TangCoronation extends Phaser.Scene {
  constructor() {
    super('TangCoronation');
  }

  preload() {
    preloadParchment(this);
    preloadImperialFigures(this, ['emperor', 'purple']);
    for (const { key, url } of [hall, court, huoyiCommanders.lee]) {
      if (!this.textures.exists(key)) this.load.image(key, url);
    }
  }

  create() {
    const background = this.add.image(0, 0, hall.key).setOrigin(0).setDepth(-3);
    background.setScale(this.scale.width / background.width);
    placeCourt(this);
    // The top landing is at y=400. The prince receives his appointment below the steps.
    this.add.ellipse(640, 396, 107, 12, 0x4a220c, 0.38).setDepth(-2);
    imperialFigure(this, 'emperor', 640, 397, 222);
    const x = 431, feet = 626, height = 296;
    this.add.ellipse(x, feet - 2, 110, 14, 0x431907, 0.34).setDepth(-2);
    const robe = imperialFigure(this, 'purple', x, feet, height);
    this.cameras.main.fadeIn(620);
    if (resumePoint(this).step === 'success') return showSuccess(this);

    robe.setAlpha(0);
    const { key, bounds } = huoyiCommanders.lee;
    const texture = this.textures.get(key);
    if (!texture.has('figure')) texture.add('figure', 0, ...bounds);
    const armour = this.add.image(x, feet, key, 'figure').setOrigin(0.5, 1)
      .setScale(height / bounds[3]).setName('coronation-armour');
    narrateMap(this, [
      {
        lines: ['李淵登基稱帝，定國號為唐，', '改元武德，是為唐高祖。'],
        autoAdvanceMs: 1900,
      },
      {
        lines: ['李世民加封秦王、尚書令、', '右羽衛大將軍。'],
        animate: done => {
          const centre = { x, y: feet - height / 2, displaySize: height / 0.83 };
          playCostumeTransformation(this, centre, duration => revealRobe(this, armour, robe, duration),
            [0xdca74e, 0xaf83d1]).then(done);
        },
        requireAdvanceAfterMotion: true,
      },
    ], narration => showSuccess(this, narration), [514, 504, 416, 140]);
  }
}
