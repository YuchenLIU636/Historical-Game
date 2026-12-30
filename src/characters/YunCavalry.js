import { preloadMountedCavalry, createMountedCavalry } from './MountedCavalry.js';
import firstRider from '../../assets/war/animations/yun-rider-1.json';
import secondRider from '../../assets/war/animations/yun-rider-2.json';
import reinforcements from '../../assets/war/animations/reinforcements2-run.json';

const RIDERS = {
  first: {
    ...firstRider,
    texture: 'yun-rider-1',
    url: new URL('../../assets/war/animations/yun-rider-1.png', import.meta.url).href,
  },
  second: {
    ...secondRider,
    texture: 'yun-rider-2',
    url: new URL('../../assets/war/animations/yun-rider-2.png', import.meta.url).href,
  },
  reinforcements: {
    ...reinforcements,
    texture: 'reinforcements2-run',
    url: new URL('../../assets/war/animations/reinforcements2-run.png', import.meta.url).href,
  },
};

export function preloadYunCavalry(scene) {
  preloadMountedCavalry(scene, RIDERS);
}

export function createYunCavalry(scene, placement) {
  return createMountedCavalry(scene, RIDERS[placement.kind], placement);
}
