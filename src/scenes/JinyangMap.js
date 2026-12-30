import Phaser from 'phaser';
import { preloadLevel3 } from './Level3.js';

// Locations in the original 1960 × 1080 scans.
const CROSS = new Phaser.Geom.Circle(870, 298, 31);
const RED_DOT = new Phaser.Geom.Circle(814, 362, 25);
const CHANGAN = new Phaser.Geom.Circle(823, 453, 40);
const FRAME_MS = 500;

export function preloadChanganMarch(scene) {
  if (!scene.textures.exists('changan-march')) {
    scene.load.image('changan-march', new URL('../../assets/maps/Scanned_20261224-0107-05.jpg', import.meta.url).href);
  }
}

function preloadArrival(scene) {
  if (!scene.textures.exists('jinyang-arrival')) {
    scene.load.image('jinyang-arrival', new URL('../../assets/maps/Scanned_20261224-0107-03.jpg', import.meta.url).href);
  }
}

export default class JinyangMap extends Phaser.Scene {
  constructor(key = 'JinyangMap') {
    super(key);
  }

  preload() {
    if (!this.textures.exists('jinyang-map')) {
      this.load.image('jinyang-map', new URL('../../assets/maps/Scanned_20261224-0107-01.jpg', import.meta.url).href);
    }
  }

  create() {
    this.markDestination(this.addMap(), CROSS, () => this.fadeTo('YanmenWall'));
    this.cameras.main.fadeIn(600);
  }

  addMap(key = 'jinyang-map') {
    const { width, height } = this.scale;
    const map = this.add.image(width / 2, height / 2, key);
    // Trim only the uneven white margins of the scan, keeping the map proportional.
    map.setScale(Math.max(width / (map.width - 128), height / (map.height - 52)));
    return map;
  }

  blendMap(previous, key, duration, done) {
    // Keep the old scan opaque so the aligned terrain stays steady as the route fades in.
    const next = this.addMap(key).setAlpha(0);
    this.tweens.add({
      targets: next, alpha: 1, duration, ease: 'Sine.easeInOut',
      onComplete: () => {
        previous.destroy();
        done(next);
      },
    });
  }

  fadeTo(nextScene) {
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(nextScene));
    this.cameras.main.fadeOut(550);
  }

  markDestination(map, target, onSelect) {
    // The route runs directly above 長安, so point to it from the left.
    const fromLeft = target === CHANGAN;
    const x = map.getLeftCenter().x + target.x * map.scaleX;
    const y = map.getTopCenter().y + target.y * map.scaleY;
    const gap = target.radius * map.scaleX + 5;
    const pointer = this.add.graphics({ x: fromLeft ? x - gap : x, y: fromLeft ? y : y - gap });
    if (fromLeft) pointer.setAngle(-90);
    pointer.fillStyle(0x73351d).fillTriangle(-14, -16, 14, -16, 0, 1);
    pointer.fillStyle(0xffdb84).fillTriangle(-11, -15, 11, -15, 0, -2);
    pointer.fillStyle(0xa32217).fillTriangle(-7, -13, 7, -13, 0, -6);
    this.tweens.add({
      targets: pointer, [fromLeft ? 'x' : 'y']: '-=8', duration: 850, ease: 'Sine.easeInOut', yoyo: true, repeat: -1,
    });

    const advance = () => {
      map.disableInteractive();
      pointer.disableInteractive();
      onSelect(pointer);
    };
    map.setInteractive({ hitArea: target, hitAreaCallback: Phaser.Geom.Circle.Contains, useHandCursor: true });
    map.on('pointerover', () => pointer.setScale(1.2));
    map.on('pointerout', () => pointer.setScale(1));
    map.once('pointerdown', advance);
    if (target !== CROSS) {
      pointer.setInteractive({
        hitArea: new Phaser.Geom.Rectangle(-16, -18, 32, 22),
        hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true,
      }).once('pointerdown', advance);
    }
  }
}

export class JinyangReturnMap extends JinyangMap {
  constructor() {
    super('JinyangReturnMap');
  }

  preload() {
    super.preload();
    this.load.image('jinyang-route', new URL('../../assets/maps/Scanned_20261224-0107-02.jpg', import.meta.url).href);
    preloadArrival(this);
  }

  create() {
    const map = this.addMap();
    this.cameras.main.fadeIn(250);
    const reveal = (previous, key, done) => {
      this.time.delayedCall(FRAME_MS, () => this.blendMap(previous, key, 650, done));
    };
    reveal(map, 'jinyang-route', route => {
      reveal(route, 'jinyang-arrival', arrival => {
        this.markDestination(arrival, RED_DOT, () => this.fadeTo('JinyangGathering'));
      });
    });
  }
}

export class ChanganMap extends JinyangMap {
  constructor() {
    super('ChanganMap');
  }

  preload() {
    preloadArrival(this);
    this.load.image('changan-route', new URL('../../assets/maps/Scanned_20261224-0107-04.jpg', import.meta.url).href);
    preloadChanganMarch(this);
    preloadLevel3(this);
  }

  create() {
    const map = this.addMap('jinyang-arrival');
    this.cameras.main.fadeIn(250);
    this.time.delayedCall(FRAME_MS, () => {
      map.setTexture('changan-route');
      this.markDestination(map, CHANGAN, pointer => {
        pointer.setVisible(false);
        map.setTexture('changan-march');
        this.time.delayedCall(1000, () => {
          // Keep 05 opaque beneath the chapter opening throughout the dissolve.
          const chapter = this.scene.get('Level3');
          this.scene.transition({
            target: 'Level3', moveAbove: true, duration: 1200,
            onUpdate: progress => chapter.cameras.main.setAlpha(Phaser.Math.Easing.Sine.InOut(progress)),
          });
        });
      });
    });
  }
}
