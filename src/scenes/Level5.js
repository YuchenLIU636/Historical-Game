import Phaser from 'phaser';
import { checkpoint, resumePoint } from '../progress.js';
import { createBattleButton } from './battleHudElements.js';
import { drawMapArrow } from './hedongNarration.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { createParchmentPanel, PARCHMENT_INK, preloadParchment } from '../ui/parchment.js';
import { createBlurredBackdrop } from '../utils/createBlurredBackdrop.js';
import { createGaozhiTent, preloadGaozhiTent } from './gaozhiTent.js';
import { preloadDiscussionArt } from './GaozhiDiscussion.js';

const gaozhiMap = new URL('../../assets/5/map5.1.png', import.meta.url).href;
const lines = [
  '武德元年七月，薛舉帶軍進犯涇州，',
  '為穩固後方，李淵命李世民率軍攻打，',
  '但當軍隊抵達高墌前線時，',
  '李世民卻因得瘧疾臥病在床，無法指揮作戰。',
];

export function preloadLevel5(scene) {
  preloadParchment(scene);
  preloadGaozhiTent(scene);
  preloadDiscussionArt(scene);
  if (!scene.textures.exists('gaozhi-map')) scene.load.image('gaozhi-map', gaozhiMap);
}

export default class Level5 extends Phaser.Scene {
  constructor(enterPreview) {
    super('Level5');
    this.enterPreview = enterPreview;
  }

  preload() {
    preloadLevel5(this);
  }

  create() {
    if (import.meta.env.DEV && this.enterPreview) {
      const enter = this.enterPreview;
      this.enterPreview = null;
      return enter(this);
    }

    const { step } = resumePoint(this);
    if (step === 'tent' || step === 'departure') return this.showTent();
    const { width, height } = this.scale;
    const map = this.add.image(0, 0, 'gaozhi-map').setOrigin(0);
    map.setScale(width / map.width);
    if (step === 'routes') return this.drawRoutes(map);
    const blur = createBlurredBackdrop(this, width, height).setName('gaozhi-blur');
    const shade = this.add.rectangle(width / 2, height / 2, width, height, 0x241805, 0.26);
    const begin = () => this.showBriefing(map, blur, shade);
    if (this.sys.isTransitionIn()) {
      this.cameras.main.setAlpha(0);
      this.events.once(Phaser.Scenes.Events.TRANSITION_COMPLETE, begin);
    } else {
      begin();
    }
  }

  showBriefing(map, blur, shade) {
    const x = this.scale.width / 2;
    const style = gameTextStyle(31, { color: PARCHMENT_INK, padding: 5, resolution: 3 });
    style.fontFamily += ', "Kaiti TC", STKaiti, KaiTi, "Songti TC", "PingFang TC", serif';
    const paper = createParchmentPanel(this, -422, -144, 844, 288).setAlpha(0.94);
    const text = lines.map((line, i) => gameText(this, 0, (i - 1.5) * 48, line, style).setOrigin(0.5));
    const briefing = this.add.container(x, 314, [paper, ...text]).setName('gaozhi-briefing').setAlpha(0);
    const enter = button => {
      const overlay = [button, briefing, shade, blur];
      this.tweens.killTweensOf(button);
      this.tweens.add({ targets: button, scale: 0.96, duration: 110 });
      this.tweens.add({
        targets: overlay, alpha: 0, duration: 650, ease: 'Sine.easeInOut',
        onUpdate: () => {
          if (blur.blurEffect) blur.blurEffect.strength = blur.alpha;
        },
        onComplete: () => {
          overlay.forEach(item => item.destroy());
          this.drawRoutes(map);
        },
      });
    };
    this.tweens.add({
      targets: briefing, alpha: 1, duration: 550, ease: 'Sine.easeOut',
      onComplete: () => {
        const button = createBattleButton(this, 'gaozhi-enter', '點擊／空格進入關卡', enter)
          .setPosition(x, 548).setAlpha(0);
        this.tweens.add({ targets: button, alpha: 1, duration: 360, ease: 'Sine.easeOut' });
      },
    });
  }

  drawRoutes(map) {
    checkpoint(this, { step: 'routes' });
    // Trace the fork and cities in map5.1's original 1344 × 756 coordinates.
    const path = points => new Phaser.Curves.CubicBezier(points.map(n => n * map.scaleX));
    const green = { ink: 0x47a24e, edge: 0x1e572c };
    const main = path([213, 106, 301, 36, 450, 49, 562, 82]);
    const fork = main.getPointAt(0.16);
    const camp = path([fork.x / map.scaleX, fork.y / map.scaleY, 290, 93, 301, 128, 291, 166]);
    const tang = path([973, 618, 948, 523, 804, 616, 698, 510]);
    const marchFromChangan = () => {
      drawMapArrow(this, 'tang-gaozhi', tang, () => {
        this.time.delayedCall(1450, () => this.showTent(true));
      });
    };
    drawMapArrow(this, 'xue-city', main, undefined, green);
    this.time.delayedCall(250, () => {
      drawMapArrow(this, 'xue-camp', camp, () => this.time.delayedCall(380, marchFromChangan), green);
    });
  }

  showTent(transition = false) {
    const outgoing = this.children.list.slice();
    const { stage, begin } = createGaozhiTent(this);
    if (!transition) return begin();
    stage.setAlpha(0);
    this.tweens.add({
      targets: stage, alpha: 1, duration: 1200, ease: 'Sine.easeInOut',
      onComplete: () => {
        outgoing.forEach(item => item.destroy());
        begin();
      },
    });
  }
}
