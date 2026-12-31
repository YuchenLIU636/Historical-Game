import Phaser from 'phaser';
import { useHuoyiNavigation } from './HuoyiNavigation.js';
import { createBattleButton } from './battleHudElements.js';
import { preloadParchment } from '../ui/parchment.js';
import { preloadRainCamp, showRainCamp } from './huoyiRainCamp.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { prepareHuoyiRoute } from './huoyiRoute.js';
import { checkpoint, resumePoint } from '../progress.js';

const backgrounds = {
  'huoyi-route': new URL('../../assets/3/bg.3.1.png', import.meta.url).href,
  'huoyi-road': new URL('../../assets/3/bg3.2.webp', import.meta.url).href,
  'huoyi-cart': new URL('../../assets/3/bg3.2.1.webp', import.meta.url).href,
  'huoyi-march': new URL('../../assets/3/bg3.2.2.webp', import.meta.url).href,
  'huoyi-camp': new URL('../../assets/3/bg3.3.webp', import.meta.url).href,
};

// Preload on the approach map so the chapter opening is ready for the dissolve.
export function preloadLevel3(scene) {
  preloadParchment(scene);
  preloadRainCamp(scene);
  for (const [key, url] of Object.entries(backgrounds)) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

export default class Level3 extends Phaser.Scene {
  constructor(enterPreview) {
    super('Level3');
    this.enterPreview = enterPreview;
  }

  preload() {
    preloadLevel3(this);
  }

  create() {
    const fromMap = this.sys.isTransitionIn();
    if (fromMap) this.cameras.main.setAlpha(0);
    else this.cameras.main.fadeIn(500);
    if (import.meta.env.DEV && this.enterPreview) {
      this.navigation = useHuoyiNavigation(this);
      const enter = this.enterPreview;
      this.enterPreview = null;
      return enter(this);
    }
    const { step } = resumePoint(this);
    if (['huoyi-road', 'huoyi-cart', 'huoyi-march', 'huoyi-camp'].includes(step)) {
      this.navigation = useHuoyiNavigation(this);
      return this.startPage(step);
    }
    // This map already has a painted frame and needs no rain-scene crop.
    const { width, height } = this.scale;
    const map = this.add.image(width / 2, height / 2, 'huoyi-route');
    this.background = map.setScale(Math.max(width / map.width, height / map.height));
    const showEntry = () => {
      checkpoint(this, { step: 'huoyi-route' });
      createBattleButton(this, 'huoyi-enter', '點擊／空格進入關卡', button => {
        this.tweens.add({
          targets: button, alpha: 0, scale: button.scale * 0.96, duration: 180,
          onComplete: () => button.destroy(),
        });
        this.blendTo('huoyi-road', 700, () => {
          this.navigation = useHuoyiNavigation(this);
          this.startRoad();
        });
      }).setPosition(width / 2, height - 39).setScale(0.73);
    };
    const arrived = step === 'huoyi-route';
    const beginMarch = prepareHuoyiRoute(this, map, showEntry, arrived);
    if (arrived) beginMarch();
    else if (fromMap) this.events.once(Phaser.Scenes.Events.TRANSITION_COMPLETE, beginMarch);
    else this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, beginMarch);
  }

  startRoad() {
    checkpoint(this, { step: 'huoyi-road' });
    this.showRainCaption('遇到連綿秋雨');
    const next = () => {
      hold.remove(false);
      this.startPage('huoyi-cart', 2200);
    };
    const hold = this.time.delayedCall(1800, next);
    this.navigation.advance = next;
  }

  showRainCaption(text) {
    const { width, height } = this.scale;
    this.caption = gameText(this, width / 2, height / 2, text, gameTextStyle(40, {
      color: '#fff4d7', letterSpacing: 3, padding: 12, resolution: 3,
      shadow: { offsetX: 1, offsetY: 2, color: '#0b1118', blur: 5, fill: true },
      stroke: '#292620', strokeThickness: 2,
    })).setName('huoyi-rain-caption').setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: this.caption, alpha: 1, duration: 380, ease: 'Sine.easeOut' });
  }

  showBackground(key) {
    // Use the same 16:9 area above the bottom imprint on all four illustrations.
    const texture = this.textures.get(key);
    if (!texture.has('view')) texture.add('view', 0, 64, 0, 1920, 1080);
    return this.add.image(0, 0, key, 'view').setOrigin(0).setScale(this.scale.width / 1920);
  }

  blendTo(key, duration, onComplete) {
    const previous = this.background;
    this.background = this.showBackground(key).setAlpha(0);
    // Keep the outgoing image opaque so the dissolve never dips to black.
    this.tweens.add({
      targets: this.background, alpha: 1, duration, ease: 'Sine.easeInOut',
      onComplete: () => {
        previous.destroy();
        onComplete?.();
      },
    });
  }

  startPage(key, blendDuration = 0) {
    if (resumePoint(this).step !== key) checkpoint(this, { step: key });
    this.navigation.advance = null;
    if (this.caption) {
      const previous = this.caption;
      this.caption = null;
      this.tweens.killTweensOf(previous);
      this.tweens.add({ targets: previous, alpha: 0, duration: 220, onComplete: () => previous.destroy() });
    }
    const camp = key === 'huoyi-camp';
    const enableNext = () => {
      this.showRainCaption(key === 'huoyi-cart' ? '唐軍的行軍、運糧道路受阻' : '軍中糧草將盡，軍心渙散');
      this.navigation.advance = key === 'huoyi-cart'
        ? () => this.startPage('huoyi-march', 420)
        : () => this.startPage('huoyi-camp', 480);
    };
    // Direct previews have no previous backdrop to dissolve from.
    if (blendDuration) {
      this.blendTo(key, blendDuration, camp ? undefined : enableNext);
    } else {
      this.background = this.showBackground(key);
      if (key === 'huoyi-road') this.startRoad();
      else if (!camp) enableNext();
    }
    if (camp) showRainCamp(this, 480, this.navigation);
  }
}
