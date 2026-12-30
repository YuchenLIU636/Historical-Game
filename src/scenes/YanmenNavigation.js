import Phaser from 'phaser';
import { showNextArrow } from '../ui/jinyangStory.js';
import { preloadParchment } from '../ui/parchment.js';

// Keep the arrow out of the camp zoom, the night pan and blurred snapshots.
export default class YanmenNavigation extends Phaser.Scene {
  constructor() {
    super('YanmenNavigation');
  }

  preload() {
    preloadParchment(this);
  }

  create() {
    this.arrow = showNextArrow(this, () => this.controls?.advance?.(), {
      persistent: true, instant: true,
    });
  }

  update() {
    if (!this.controls) {
      // Stop immediately. A queued stop can run after the next page takes ownership.
      this.game.scene.stop(this);
      return;
    }
    // A choice, movement objective or live fight must still be played.
    this.arrow.setAlpha(this.controls.advance ? 1 : 0.55);
  }
}

export function useYanmenNavigation(scene) {
  const overlay = scene.scene.get('YanmenNavigation');
  const controls = { advance: null };
  overlay.controls = controls;
  if (!overlay.scene.isActive()) scene.scene.launch('YanmenNavigation');
  scene.scene.bringToTop('YanmenNavigation');
  // A dissolve or a sleeping camp scene can hand over before the old scene stops.
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    if (overlay.controls === controls) overlay.controls = null;
  });
  return controls;
}

// Let a manual advance and an existing auto-play delay share a single action.
export function advanceAfter(scene, navigation, delay, callback) {
  const advance = () => {
    if (navigation.advance !== advance) return;
    navigation.advance = null;
    timer.remove(false);
    callback();
  };
  const timer = scene.time.delayedCall(delay, advance);
  navigation.advance = advance;
}
