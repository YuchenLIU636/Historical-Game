import Phaser from 'phaser';
import { battlePlan, previewPositions } from './huoyiBattlePlan.js';
import { createBattlePainter } from '../characters/huoyiBattleRanks.js';
import { preloadHuoyiRiders, prepareChaiShao } from './HuoyiFormation.js';
import { createBattleLeaders } from './huoyiBattleLeaders.js';

const field = 'huoyi-battle-map';
const rider = 'huoyi-song-mounted';
const ranks = 'huoyi-battle-ranks';
const endTime = 16;

export default class HuoyiBattle extends Phaser.Scene {
  constructor(previewDeployment) {
    super('HuoyiBattle');
    this.previewDeployment = previewDeployment;
  }

  init(data) {
    const positions = data?.positions ?? previewPositions(this.previewDeployment);
    this.plan = battlePlan(positions);
    this.positions = positions;
    this.deployment = this.plan.deployment;
    this.escapeSide = this.plan.escapeSide;
    this.elapsed = 0;
  }

  preload() {
    preloadHuoyiRiders(this);
    if (!this.textures.exists(field)) {
      this.load.image(field, new URL('../../assets/3/huoyi-battle-map.png', import.meta.url).href);
    }
    if (!this.textures.exists(rider)) {
      this.load.image(rider, new URL('../../assets/3/Songlaosheng-mounted.png', import.meta.url).href);
    }
  }

  create() {
    prepareChaiShao(this);
    const { width, height } = this.scale;
    const map = this.add.image(width / 2, height / 2, field);
    map.setScale(Math.max(width / map.width, height / map.height));

    // Seed only the footwork and individual hits. The deployment decides the ending.
    const rng = new Phaser.Math.RandomDataGenerator(['huoyi']);
    const mount = this.textures.get(rider).getSourceImage();
    this.paint = createBattlePainter(this.plan, mount, () => rng.frac());
    this.layer = this.textures.createCanvas(ranks, width, height);
    this.add.image(0, 0, ranks).setOrigin(0);
    this.placeLeaders = createBattleLeaders(this, this.plan);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.placeLeaders = null;
      this.paint = null;
      this.layer = null;
      this.textures.remove(ranks);
    });
    this.cameras.main.fadeIn(500);
  }

  update(_time, delta) {
    if (this.elapsed >= endTime) return;
    this.elapsed += delta / 1000;
    this.paint(this.layer.getContext(), this.elapsed);
    this.layer.refresh();
    this.placeLeaders(this.elapsed);
    if (this.elapsed >= endTime) {
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('HuoyiOutcome', { deployment: this.deployment, positions: this.positions });
      });
      this.cameras.main.fadeOut(580);
    }
  }
}
