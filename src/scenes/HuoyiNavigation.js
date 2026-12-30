import Phaser from 'phaser';
import { showNextArrow } from '../ui/jinyangStory.js';
import { preloadParchment } from '../ui/parchment.js';

// A separate camera keeps the same button sharp during fades and backdrop captures.
export default class HuoyiNavigation extends Phaser.Scene {
  constructor() {
    super('HuoyiNavigation');
  }

  preload() {
    preloadParchment(this);
  }

  create() {
    showNextArrow(this, () => this.advance?.(), { persistent: true, instant: true });
  }
}

export function useHuoyiNavigation(scene) {
  const navigation = scene.scene.get('HuoyiNavigation');
  if (!scene.scene.isActive('HuoyiNavigation')) scene.scene.launch('HuoyiNavigation');
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { navigation.advance = null; });
  return navigation;
}
