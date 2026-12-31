import Phaser from 'phaser';
import { checkpoint, resumePoint } from '../progress.js';
import { prepareTransition, whenPrepared } from '../loading.js';
import { label } from './battleHudElements.js';
import { preloadJinyangGathering } from './JinyangGathering.js';
import { preloadLevel3 } from './Level3.js';
import { preloadLevel4 } from './Level4.js';
import { dissolveToScene } from '../utils/dissolveToScene.js';
import { useYanmenNavigation } from './YanmenNavigation.js';

// The scans share the same 1960 × 1080 coordinates.
const YANMEN = new Phaser.Geom.Circle(1046, 210, 36);
const JINYANG = new Phaser.Geom.Circle(870, 298, 36);
const HUOYI = new Phaser.Geom.Circle(813, 360, 36);
const CHANGAN = new Phaser.Geom.Circle(823, 453, 40);
const chapterByCross = new Map([
  [YANMEN, '一'], [JINYANG, '二'], [HUOYI, '三'], [CHANGAN, '四'],
]);
const START = [YANMEN.x + 69, YANMEN.y];
const JINYANG_STOP = [JINYANG.x - 66, JINYANG.y - 6];
const scans = {
  'yanmen-map-01': new URL('../../assets/maps/Scanned_20261229-01.jpg', import.meta.url).href,
  'yanmen-map-02': new URL('../../assets/maps/Scanned_20261226-1528-02.jpg', import.meta.url).href,
  'yanmen-map-03': new URL('../../assets/maps/Scanned_20261226-1528-03.jpg', import.meta.url).href,
  'yanmen-map-04': new URL('../../assets/maps/Scanned_20261226-1528-04.jpg', import.meta.url).href,
};

function preloadMaps(scene, ...keys) {
  for (const key of keys) {
    if (!scene.textures.exists(key)) scene.load.image(key, scans[key]);
  }
  if (!scene.textures.exists('lee-smile')) {
    scene.load.image('lee-smile', new URL('../../assets/Lee/LeeEmoji/LeeSmile.webp', import.meta.url).href);
  }
}

export function preloadReturnMap(scene) {
  preloadMaps(scene, 'yanmen-map-01', 'yanmen-map-02');
}

export function preloadHuoyiApproach(scene) {
  preloadMaps(scene, 'yanmen-map-02', 'yanmen-map-03');
}

export function preloadChanganApproach(scene) {
  preloadMaps(scene, 'yanmen-map-03', 'yanmen-map-04');
}

export default class YanmenMap extends Phaser.Scene {
  constructor(key = 'YanmenMap') {
    super(key);
  }

  preload() {
    preloadMaps(this, 'yanmen-map-01');
  }

  create() {
    this.navigation = useYanmenNavigation(this);
    const { map } = this.showMap('yanmen-map-01', START);
    this.markCross(map, YANMEN, () => {
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('YanmenWall'));
      this.cameras.main.fadeOut(550);
    });
    this.cameras.main.fadeIn(600);
  }

  showMap(key, [startX, startY]) {
    const { width, height } = this.scale;
    const map = this.add.image(width / 2, height / 2, key);
    // Trim the scan's uneven white margins without stretching the map.
    const scale = Math.max(width / (map.width - 128), height / (map.height - 52));
    map.setScale(scale);
    const corner = map.getTopLeft();

    // Downsample the visible head once so the smile stays clear at marker size.
    if (!this.textures.exists('lee-smile-marker')) {
      const face = this.textures.createCanvas('lee-smile-marker', 52, 56);
      const context = face.getContext();
      context.imageSmoothingQuality = 'high';
      context.drawImage(this.textures.get('lee-smile').getSourceImage(), 344, 324, 1300, 1408, 0, 0, 52, 56);
      face.refresh();
    }
    const marker = this.add.image(corner.x + startX * scale, corner.y + startY * scale, 'lee-smile-marker')
      .setScale(scale).setDepth(1);
    return { map, marker };
  }

  markCross(map, cross, onSelect) {
    const corner = map.getTopLeft();
    // The dotted road runs directly above 長安. Point from the side to keep it visible.
    const fromRight = cross === CHANGAN;
    const x = corner.x + (cross.x + (fromRight ? cross.radius : 0)) * map.scaleX;
    const y = corner.y + (cross.y - (fromRight ? 0 : cross.radius)) * map.scaleY;
    // Clear the neighbouring crosses, especially the western one on the road to 霍邑.
    const hintY = y - (cross === HUOYI ? 64 : 48);
    const hint = label(this, x, hintY, `點擊進入第${chapterByCross.get(cross)}關`, '23px')
      .setOrigin(fromRight ? 0 : 0.5, 0.5)
      .setColor('#792717').setStroke('#ffedbe', 3);
    const arrow = this.add.graphics({ x, y });
    if (fromRight) arrow.setAngle(90);
    arrow.fillStyle(0x73351d).fillTriangle(-14, -16, 14, -16, 0, 1);
    arrow.fillStyle(0xffdb84).fillTriangle(-11, -15, 11, -15, 0, -2);
    arrow.fillStyle(0xa32217).fillTriangle(-7, -13, 7, -13, 0, -6);
    this.tweens.add({
      targets: arrow, ...(fromRight ? { x: '+=8' } : { y: '-=8' }),
      duration: 850, ease: 'Sine.easeInOut', yoyo: true, repeat: -1,
    });

    map.setInteractive({ hitArea: cross, hitAreaCallback: Phaser.Geom.Circle.Contains, useHandCursor: true });
    map.on('pointerover', () => arrow.setScale(1.2));
    map.on('pointerout', () => arrow.setScale(1));
    const select = () => {
      if (!map.input?.enabled) return;
      if (this.navigation) this.navigation.advance = null;
      map.disableInteractive();
      this.tweens.killTweensOf(arrow);
      this.tweens.add({ targets: [arrow, hint], alpha: 0, duration: 180 });
      onSelect();
    };
    map.once('pointerdown', select);
    if (this.navigation) this.navigation.advance = select;
  }

  showRoute(from, to, journey) {
    if (resumePoint(this).step === 'arrival') {
      const { map } = this.showMap(to, journey.points.at(-1));
      this.cameras.main.fadeIn(600);
      return this.offerDestination(map, journey);
    }
    const { map, marker } = this.showMap(from, journey.points[0]);
    const revealRoute = () => {
      const route = this.add.image(map.x, map.y, to).setScale(map.scaleX).setAlpha(0);
      this.tweens.add({
        targets: route, alpha: 1, delay: 500, duration: 900, ease: 'Sine.easeInOut',
        onComplete: () => {
          map.destroy();
          this.followRoute(route, marker, journey);
        },
      });
    };
    if (this.sys.isTransitionIn()) {
      this.cameras.main.setAlpha(0);
      this.events.once(Phaser.Scenes.Events.TRANSITION_COMPLETE, revealRoute);
    } else {
      this.cameras.main.once('camerafadeincomplete', revealRoute);
      this.cameras.main.fadeIn(600);
    }
  }

  followRoute(map, marker, { points, duration, cross, next }) {
    const path = new Phaser.Curves.Spline(points);
    const corner = map.getTopLeft();
    const p = new Phaser.Math.Vector2();
    this.tweens.addCounter({
      from: 0, to: 1, duration, ease: 'Sine.easeInOut',
      onUpdate: tween => {
        path.getPointAt(tween.getValue(), p);
        marker.setPosition(corner.x + p.x * map.scaleX, corner.y + p.y * map.scaleY);
      },
      onComplete: () => this.offerDestination(map, { cross, next }),
    });
  }

  offerDestination(map, { cross, next }) {
    checkpoint(this, { step: 'arrival' });
    this.markCross(map, cross, () => {
      whenPrepared(this, () => dissolveToScene(this, next, 1000));
    });
  }
}

export class JinyangReturn extends YanmenMap {
  constructor() {
    super('JinyangReturn');
  }

  preload() {
    preloadReturnMap(this);
  }

  create() {
    this.navigation = useYanmenNavigation(this);
    prepareTransition(this, preloadJinyangGathering);
    this.showRoute('yanmen-map-01', 'yanmen-map-02', {
      points: [START, [YANMEN.x, YANMEN.y], [993, 234], [945, 259], [899, 288],
        [JINYANG.x, JINYANG.y], JINYANG_STOP],
      duration: 2100, cross: JINYANG, next: 'JinyangGathering',
    });
  }
}

export class HuoyiApproach extends YanmenMap {
  constructor() {
    super('HuoyiApproach');
  }

  preload() {
    preloadHuoyiApproach(this);
  }

  create() {
    // Load the chapter art during the march, without delaying the preceding speech.
    prepareTransition(this, preloadLevel3);
    this.showRoute('yanmen-map-02', 'yanmen-map-03', {
      points: [[JINYANG.x, JINYANG.y], [840, 329],
        [HUOYI.x, HUOYI.y], [HUOYI.x - 66, HUOYI.y]],
      duration: 1650, cross: HUOYI, next: 'Level3',
    });
  }
}

export class ChanganApproach extends YanmenMap {
  constructor() {
    super('ChanganApproach');
  }

  preload() {
    preloadChanganApproach(this);
  }

  create() {
    prepareTransition(this, preloadLevel4);
    this.showRoute('yanmen-map-03', 'yanmen-map-04', {
      points: [[HUOYI.x, HUOYI.y], [818, 392], [822, 419],
        [CHANGAN.x, CHANGAN.y], [CHANGAN.x - 66, CHANGAN.y]],
      duration: 1650, cross: CHANGAN, next: 'Level4',
    });
  }
}
