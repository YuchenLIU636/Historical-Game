import Phaser from 'phaser';
import JinyangMap, { preloadChanganMarch } from './JinyangMap.js';
import { preloadLevel4 } from './Level4.js';
import { preloadLevel5 } from './Level5.js';

// Red crosses in the original 1960 × 1080 scans, before the map margin is trimmed.
const NEAR_GANSU = new Phaser.Geom.Circle(688, 274, 37);
const NORTH_OF_LUOYANG = new Phaser.Geom.Circle(1046, 210, 37);
const maps = {
  'map-06': new URL('../../assets/maps/Scanned_20261226-1528-06.jpg', import.meta.url).href,
  'map-07': new URL('../../assets/maps/Scanned_20261226-1528-07.jpg', import.meta.url).href,
  'map-08': new URL('../../assets/maps/Scanned_20261226-1528-08.jpg', import.meta.url).href,
};

function preloadMaps(scene, ...keys) {
  for (const key of keys) {
    if (!scene.textures.exists(key)) scene.load.image(key, maps[key]);
  }
}

export function preloadGuanzhongMap(scene) {
  preloadChanganMarch(scene);
  preloadMaps(scene, 'map-06', 'map-07');
  preloadLevel4(scene);
}

export function preloadNorthernMap(scene) {
  preloadMaps(scene, 'map-07', 'map-08');
  preloadLevel5(scene);
}

// Leave the outgoing scene opaque while the incoming camera fades up over it.
export function dissolveToScene(scene, target, duration = 1200) {
  const next = scene.scene.get(target);
  scene.scene.transition({
    target, moveAbove: true, duration,
    onUpdate: progress => next.cameras.main.setAlpha(Phaser.Math.Easing.Sine.InOut(progress)),
  });
}

class RouteMap extends JinyangMap {
  showRoute(start, route, target, onSelect) {
    const initial = this.addMap(start);
    const reveal = () => this.time.delayedCall(500, () => {
      this.blendMap(initial, route, 650, map => {
        this.markDestination(map, target, pointer => {
          this.tweens.killTweensOf(pointer);
          pointer.destroy();
          onSelect(map);
        });
      });
    });
    if (this.sys.isTransitionIn()) {
      this.cameras.main.setAlpha(0);
      this.events.once(Phaser.Scenes.Events.TRANSITION_COMPLETE, reveal);
    } else {
      reveal();
    }
  }

}

export class GuanzhongMap extends RouteMap {
  constructor() {
    super('GuanzhongMap');
  }

  preload() {
    preloadGuanzhongMap(this);
  }

  create() {
    this.showRoute('changan-march', 'map-06', NEAR_GANSU, map => {
      this.blendMap(map, 'map-07', 1600, () => {
        this.time.delayedCall(1000, () => dissolveToScene(this, 'Level4'));
      });
    });
  }
}

export class NorthernMap extends RouteMap {
  constructor() {
    super('NorthernMap');
  }

  preload() {
    preloadNorthernMap(this);
  }

  create() {
    this.showRoute('map-07', 'map-08', NORTH_OF_LUOYANG, () => dissolveToScene(this, 'Level5', 1600));
  }
}

