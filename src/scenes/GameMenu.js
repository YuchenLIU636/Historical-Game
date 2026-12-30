import Phaser from 'phaser';
import { menuToggle, unrollMenu } from '../ui/gameMenuArt.js';
import { confirmRestart } from '../ui/titleArt.js';
import { openTitleInfo } from '../ui/titleInfo.js';
import { preloadParchment } from '../ui/parchment.js';

// A separate HUD camera keeps the menu out of the game's zooms and blur captures.
export default class GameMenu extends Phaser.Scene {
  constructor() {
    super('GameMenu');
    this.pausedByMenu = new Set();
  }

  preload() {
    preloadParchment(this);
  }

  create() {
    this.toggle = menuToggle(this).setDepth(10).setVisible(false);
    this.toggle.on('pointerdown', () => {
      this.input.stopPropagation();
      if (this.scroll) this.choose('continue');
      else this.open();
    });
    const handled = new WeakSet();
    this.input.keyboard?.on('keydown', event => {
      if (!this.toggle.visible || handled.has(event) || event.target.closest?.('#dev-section-preview')) return;
      handled.add(event);
      if (this.modal) return this.modal.keydown(event);
      if (event.repeat) return;
      if (this.scroll) this.scroll.keydown(event);
      else if (event.key === 'Escape') this.open();
    });
  }

  update() {
    const manager = this.game.scene;
    if (manager.scenes.at(-1) !== this) this.scene.bringToTop();
    if (this.scroll) {
      // A queued scene launch (e.g. the advice or navigation layer) may
      // finish on the frame after the player opened the scroll.
      this.pauseRunningScenes();
      if (this.destination && !manager.scenes.some(s => s.sys.isTransitioning())) this.leave();
    } else {
      const title = this.scene.get('TitleMenu').sys;
      this.toggle.setVisible(!title.isActive() && title.settings.status !== Phaser.Scenes.LOADING);
    }
  }

  pauseRunningScenes() {
    for (const scene of this.game.scene.getScenes(true)) {
      if (scene === this) continue;
      this.pausedByMenu.add(scene);
      this.game.scene.pause(scene);
    }
  }

  open() {
    if (this.scroll || !this.toggle.visible) return;
    this.pauseRunningScenes();
    this.scroll = unrollMenu(this, id => this.choose(id));
  }

  choose(id) {
    if (this.modal || this.destination || !this.scroll) return;
    this.input.stopPropagation();
    if (id === 'continue') {
      this.close();
      // Resume on the next frame so the selecting key or click cannot
      // also advance a line, fire an arrow or accept a choice underneath.
      for (const scene of this.pausedByMenu) {
        if (scene.sys.isPaused()) this.scene.resume(scene.scene.key);
      }
      this.pausedByMenu.clear();
      return;
    }
    if (id === 'home') {
      this.destination = 'TitleMenu';
      return;
    }

    this.scroll.setVisible(false);
    const back = () => {
      this.modal = null;
      this.scroll.setVisible(true);
    };
    if (id === 'restart') {
      this.modal = confirmRestart(this, restart => {
        back();
        if (restart) this.destination = 'RecruitmentScene';
      });
    } else {
      this.modal = openTitleInfo(this, id, back);
    }
  }

  close() {
    this.scroll.destroy();
    this.scroll = null;
    this.toggle.setScale(1);
  }

  leave() {
    // Include sleeping parent scenes and the already-paused gate underneath
    // the defeat screen. Neither should have been resumed by Continue.
    for (const scene of this.game.scene.scenes) {
      if (scene !== this && (scene.sys.isPaused() || scene.sys.isSleeping() ||
        scene.sys.settings.status === Phaser.Scenes.LOADING)) {
        this.scene.stop(scene.scene.key);
      }
    }
    this.close();
    this.pausedByMenu.clear();
    this.toggle.setVisible(false);
    this.scene.launch(this.destination);
    this.destination = null;
  }
}
