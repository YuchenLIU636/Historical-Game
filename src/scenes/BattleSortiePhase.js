import Phaser from 'phaser';
import { createLeeMountedSword } from '../characters/LeeMountedSword.js';
import BattleEnemyAttacks from './BattleEnemyAttacks.js';
import BattleEscortArchers from './BattleEscortArchers.js';
import { createBattleSortieHud } from './BattleSortieHud.js';
import { riderHitbox } from './battleRiderHits.js';

const DURATION_MS = 15000;
const MAX_HP = 3;
const SWORD_KEYS = { KeyK: 'slash', KeyL: 'thrust', KeyJ: 'guard' };
// Each rider signals the shot one second before release. Lee gets six seconds between shots.
const SORTIE_VOLLEYS = [
  { id: 'A1', kind: 'bow', start: 1000, target: 'lee-mounted' },
  { id: 'S1', kind: 'spear', start: 4000, target: 'yun-rider-1' },
  { id: 'A2', kind: 'bow', start: 7000, target: 'lee-mounted' },
  { id: 'S2', kind: 'spear', start: 10000, target: 'yun-rider-2' },
  { id: 'S1', kind: 'spear', start: 13000, target: 'lee-mounted' },
];

export default class BattleSortiePhase {
  constructor(scene) {
    this.scene = scene;
    this.hp = MAX_HP;
    this.finished = false;
    this.sword = createLeeMountedSword(scene, scene.leeRider);
    this.escorts = new BattleEscortArchers(scene);
    const escortBounds = new Phaser.Geom.Rectangle();
    this.attacks = new BattleEnemyAttacks(scene, {
      duration: DURATION_MS,
      volleys: SORTIE_VOLLEYS,
      getTargetBounds: target => target === scene.leeRider.name
        ? scene.leeHurtbox : this.escorts.getHurtbox(target, escortBounds),
      onHit: shot => {
        if (shot.target === scene.leeRider.name) return this.receiveHit();
        this.escorts.receiveHit(shot.target);
      },
    });
    this.hud = createBattleSortieHud(scene, DURATION_MS / 1000, MAX_HP);
    this.blade = new Phaser.Geom.Line();
    this.tipSweep = new Phaser.Geom.Line();
    this.targetBounds = new Phaser.Geom.Rectangle();
    this.hasPreviousTip = false;
    this.struck = false;
    this.guarding = false;
    this.flashMs = 0;
    this.keyboard = scene.input.keyboard;
    this.keyboard?.on('keydown', this.onKey, this);
  }

  onKey(event) {
    const action = SWORD_KEYS[event.code];
    if (!action || event.repeat || this.finished || this.scene.cameras.main.fadeEffect.isRunning) return;
    if (action !== 'guard' && this.scene.leeKeys?.guard.isDown) return;
    if (this.sword.start(action)) {
      this.struck = false;
      this.hasPreviousTip = false;
    }
  }

  receiveHit() {
    if (!this.guarding) this.hp--;
    this.scene.leeRider.setTint(this.guarding ? 0xffe5a3 : 0xffafa0);
    this.flashMs = 150;
    return this.hp > 0;
  }

  advancePlayer(ms) {
    this.scene.moveLee(ms, true);
    if (this.flashMs > 0) {
      this.flashMs = Math.max(0, this.flashMs - ms);
      if (!this.flashMs) this.scene.leeRider.clearTint();
    }
    const action = this.sword.update(ms, this.scene.leeKeys?.guard.isDown);
    this.guarding = action === 'guard';
    if (this.struck || (action !== 'slash' && action !== 'thrust')) {
      this.hasPreviousTip = false;
      return;
    }
    const oldTipX = this.blade.x2;
    const oldTipY = this.blade.y2;
    if (!this.sword.getBladeLine(this.blade)) {
      this.hasPreviousTip = false;
      return;
    }
    this.tipSweep.setTo(oldTipX, oldTipY, this.blade.x2, this.blade.y2);
    const target = this.scene.cavalry.find(rider => {
      if (!rider.active) return false;
      const bounds = riderHitbox(rider, this.targetBounds);
      return Phaser.Geom.Intersects.LineToRectangle(this.blade, bounds)
        || (this.hasPreviousTip && Phaser.Geom.Intersects.LineToRectangle(this.tipSweep, bounds));
    });
    this.hasPreviousTip = true;
    if (target) {
      this.struck = true;
      this.escorts.resolveSwordHit(target);
    }
  }

  update(delta) {
    if (this.finished) return;
    this.attacks.update(delta, ms => {
      this.advancePlayer(ms);
      this.escorts.update(this.attacks.elapsed, ms);
    });
    const remaining = DURATION_MS - this.attacks.elapsed;
    this.hud.update(Math.ceil(remaining / 1000), this.hp);
    if (this.hp === 0 || remaining === 0 || this.scene.cavalry.every(rider => !rider.active)) {
      this.stopCombat();
      this.scene.finishSortiePhase(this.hp);
    }
  }

  stopCombat() {
    if (this.finished) return;
    this.finished = true;
    this.keyboard?.off('keydown', this.onKey, this);
    this.attacks.destroy();
    this.escorts.destroy();
    this.sword.destroy();
    this.scene.leeRider.clearTint();
  }

  destroy() {
    this.stopCombat();
    this.hud.destroy();
  }
}
