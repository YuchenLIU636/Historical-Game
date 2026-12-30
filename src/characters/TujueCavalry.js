import { preloadMountedCavalry, createMountedCavalry } from './MountedCavalry.js';
import rideData from '../../assets/war/animations/tujue-ride.json';

const RIDERS = {
  qiang: {
    ...rideData.qiang,
    texture: 'tujue-qiang-ride',
    url: new URL('../../assets/war/animations/tujue-qiang-ride.png', import.meta.url).href,
  },
  bow: {
    ...rideData.bow,
    texture: 'tujue-bow-ride',
    url: new URL('../../assets/war/animations/tujue-bow-ride.png', import.meta.url).href,
  },
  bowUnarmed: {
    ...rideData.bow,
    texture: 'tujue-bow-unarmed-ride',
    url: new URL('../../assets/war/animations/tujue-bow-unarmed-ride.png', import.meta.url).href,
  },
};

export function preloadTujueCavalry(scene) {
  preloadMountedCavalry(scene, RIDERS);
}

export function createTujueCavalry(scene, placement) {
  return createMountedCavalry(scene, RIDERS[placement.kind], placement);
}
