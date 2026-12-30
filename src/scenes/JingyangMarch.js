import Phaser from 'phaser';
import { huoyiCommanders, prepareChaiShao } from './HuoyiFormation.js';
import { drawMapArrow, narrateMap } from './hedongNarration.js';
import { addMarchCommander } from '../characters/marchCommander.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { preloadParchment } from '../ui/parchment.js';

export const map = { key: 'jingyang-map', url: new URL('../../assets/4/bg.4.14.png', import.meta.url).href };
export const princess = {
  key: 'princess-pingyang', url: new URL('../../assets/3/PrincessPing.png', import.meta.url).href,
  bounds: [780, 243, 540, 1584],
};

// Bases of the busts on the 1280 × 720 map. Lee arrives at the gold
// waypoint outside the gate. The other two form a row below the city label.
const palace = [750, 112];
const huCounty = [143, 404];
const spacing = 100;
const jingyang = [391, 209];

export function markPalace(scene) {
  return mapSign(scene, '長春宮', palace[0], palace[1] + 25);
}

export function mapSign(scene, text, x, y) {
  // Match the clipped corners, border and paper of the other town signs.
  const sign = scene.add.graphics().setPosition(x, y);
  const corners = [
    [-48, -20], [48, -20], [54, -14], [54, 14], [48, 20], [-48, 20], [-54, 14], [-54, -14],
  ].map(([x, y]) => ({ x, y }));
  sign.fillStyle(0xf6e2c3).fillPoints(corners, true);
  sign.lineStyle(1.6, 0x553219).strokePoints(corners, true);
  sign.lineStyle(1, 0xb48755).strokePoints(corners.map(({ x, y }) => ({ x: x * 0.95, y: y * 0.87 })), true);
  const label = gameText(scene, x, y, text, gameTextStyle(25, { color: '#241608', resolution: 3 }))
    .setOrigin(0.5).setShadow(0.7, 0, '#241608', 1);
  return [sign, label];
}

export function travel(scene, party, curve, duration, done) {
  scene.tweens.addCounter({
    from: 0, to: 1, duration, ease: 'Sine.easeInOut',
    onUpdate: tween => {
      const { x, y } = curve.getPointAt(tween.getValue());
      party.setPosition(x, y);
    },
    onComplete: done,
  });
}

export function preloadJingyang(scene) {
  preloadParchment(scene);
  for (const { key, url } of [map, huoyiCommanders.lee, huoyiCommanders.chaishao, princess]) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

export default class JingyangMarch extends Phaser.Scene {
  constructor() {
    super('JingyangMarch');
  }

  preload() {
    preloadJingyang(this);
  }

  create() {
    prepareChaiShao(this);
    const background = this.add.image(640, 360, map.key);
    background.setScale(this.scale.width / background.width);
    markPalace(this);

    const lee = addMarchCommander(this, 'lee', huoyiCommanders.lee, 1206).setPosition(...palace);
    const column = this.add.container(...huCounty).setName('jingyang-allies').setDepth(2);
    column.add([
      addMarchCommander(this, 'chaishao', huoyiCommanders.chaishao, 1240),
      addMarchCommander(this, 'pingyang', princess, 1215).setX(spacing),
    ]);

    // Draw and follow the same curve, including its exact endpoint.
    const march = new Phaser.Curves.CubicBezier([...palace, 615, 92, 529, 140, ...jingyang]);
    const join = new Phaser.Curves.CubicBezier([
      ...huCounty, 230, 370, 215, 287, jingyang[0] - 2 * spacing, 236,
    ]);
    const passages = [
      {
        lines: ['李世民率大軍前往關中，', '駐紮在涇陽。'],
        restore: () => lee.setPosition(...jingyang),
        animate: done => {
          const arrow = drawMapArrow(this, 'jingyang-route', march, () => {
            travel(this, lee, march, 1750, () => {
              this.tweens.add({ targets: arrow, alpha: 0, duration: 330, onComplete: () => arrow.destroy() });
              done();
            });
          });
        },
        autoAdvanceMs: 3650,
      },
      {
        lines: ['先行的柴紹和平陽公主', '帶著數萬歸降部眾與其會合。'],
        animate: done => travel(this, column, join, 1560, done),
      },
    ];

    this.cameras.main.fadeIn(550);
    narrateMap(this, passages, () => {
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('JingyangCouncil'));
      this.cameras.main.fadeOut(480);
    }, [407, 557, 466, 126]);
  }
}
