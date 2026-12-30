import BattleEnemyAttacks from './BattleEnemyAttacks.js';
import { createBattleDodgeHud } from './BattleDodgeHud.js';

const PHASE_MS = 10000;

export default class BattleDodgePhase {
  constructor(scene) {
    this.scene = scene;
    this.hp = 3;
    this.attacks = new BattleEnemyAttacks(scene, {
      duration: PHASE_MS,
      projectileEnd: 9000,
      onHit: () => {
        this.hp = Math.max(0, this.hp - 1);
        return this.hp > 0;
      },
    });
    this.hud = createBattleDodgeHud(scene);
  }

  get elapsed() {
    return this.attacks.elapsed;
  }

  get projectiles() {
    return this.attacks.projectiles;
  }

  update(delta) {
    if (this.scene.battlePhase !== 1) return;
    this.attacks.update(delta, (ms) => this.scene.moveLee(ms));
    this.hud.update(Math.ceil((PHASE_MS - this.elapsed) / 1000), this.hp);
    if (this.hp === 0 || this.elapsed === PHASE_MS) {
      this.attacks.clearProjectiles();
      if (this.hp > 0) this.hud.destroy();
      this.scene.finishDodgePhase(this.hp);
    }
  }

  destroy() {
    this.attacks.destroy();
    this.hud.destroy();
  }
}
