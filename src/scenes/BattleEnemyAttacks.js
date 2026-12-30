import Phaser from 'phaser';
import { enemyArrowFlightTexture, TUJUE_ATTACKS } from '../characters/TujueAttackArt.js';

const WINDUP_MS = 1000;
const SHOT_SPEED = { bow: 1040, spear: 1160 };
const DODGE_VOLLEYS = [
  { id: 'A1', kind: 'bow', start: 1000 },
  { id: 'S1', kind: 'spear', start: 3000 },
  { id: 'A2', kind: 'bow', start: 5000 },
  { id: 'S2', kind: 'spear', start: 7000 },
];

function prepareVolley(scene, { id, kind, start, target = scene.leeRider.name }) {
  const actor = scene.cavalry.find((rider) => rider.getData('battleId') === id);
  const art = TUJUE_ATTACKS[kind];
  // One second to draw; the release and recovery keep the reviewed frame durations.
  const drawTime = art.durations.slice(0, art.releaseFrame).reduce((sum, ms) => sum + ms, 0);
  let time = 0;
  const frameEnds = art.durations.map((ms, i) => {
    time += ms;
    return start + (i < art.releaseFrame ? WINDUP_MS * time / drawTime : WINDUP_MS + time - drawTime);
  });
  return { id, kind, actor, art, start, frameEnds, target, rideKey: actor.anims.currentAnim.key };
}

export default class BattleEnemyAttacks {
  constructor(scene, { duration, onHit, volleys = DODGE_VOLLEYS, projectileEnd = duration,
    getTargetBounds = () => scene.leeHurtbox }) {
    this.scene = scene;
    this.duration = duration;
    this.onHit = onHit;
    this.getTargetBounds = getTargetBounds;
    this.projectileEnd = projectileEnd;
    this.elapsed = 0;
    this.volleys = volleys.map(volley => prepareVolley(scene, volley));
    this.nextVolley = 0;
    this.activeVolley = null;
    this.projectiles = [];
    this.hurtbox = scene.leeHurtbox;
    this.sweep = new Phaser.Geom.Line();
    this.stopped = false;
  }

  update(delta, advancePlayer) {
    const end = Math.min(this.elapsed + delta, this.duration);
    // Step both sides together so a dropped frame cannot skip a release or a collision.
    while (!this.stopped && this.elapsed < end) {
      const previous = this.elapsed;
      const nextSecond = (Math.floor(previous / 1000) + 1) * 1000;
      this.elapsed = Math.min(end, nextSecond, previous + 16);
      const ms = this.elapsed - previous;
      const { centerX, centerY } = this.hurtbox;
      advancePlayer(ms);
      this.stepProjectiles(ms, this.hurtbox.centerX - centerX, this.hurtbox.centerY - centerY);
      if (!this.stopped) this.stepVolley(previous);
    }
  }

  stepVolley(previous) {
    const volley = this.volleys[this.nextVolley];
    if (!volley || this.elapsed < volley.start) return;
    const { actor, art, frameEnds, start, rideKey } = volley;
    if (!actor.active) {
      this.activeVolley = null;
      this.nextVolley++;
      return;
    }
    if (previous < start) {
      this.activeVolley = volley;
      actor.anims.stop();
      actor.setTexture(art.texture, 0);
    }
    const frame = frameEnds.findIndex((end) => this.elapsed < end);
    if (frame < 0) {
      actor.play(rideKey);
      this.activeVolley = null;
      this.nextVolley++;
      return;
    }
    if (actor.frame.name !== frame) actor.setFrame(frame);
    const release = start + WINDUP_MS;
    if (previous < release && this.elapsed >= release) this.fire(volley);
  }

  fire({ id, kind, actor, art, target }) {
    const bounds = this.getTargetBounds(target);
    if (!bounds) return;
    const x = actor.x + (art.muzzle[0] - actor.displayOriginX) * actor.scaleX;
    const y = actor.y + (art.muzzle[1] - actor.displayOriginY) * actor.scaleY;
    const direction = new Phaser.Math.Vector2(bounds.centerX - x, bounds.centerY - y).normalize();
    // The painted wake extends past the feathers; the collision span ends at the shaft.
    const physicalWidth = art.projectileWidth * actor.scaleX;
    const tip = physicalWidth * art.projectileOriginX;
    const tail = physicalWidth - tip;
    const sourceWidth = this.scene.textures.getFrame(art.projectileTexture).realWidth;
    const texture = kind === 'bow' ? enemyArrowFlightTexture(this.scene) : art.projectileTexture;
    const image = this.scene.add.image(x, y, texture);
    image.setOrigin(art.projectileOriginX * sourceWidth / image.width, 0.5)
      .setName(kind === 'bow' ? 'battle-arrow' : 'battle-spear').setData({ shooter: id, target })
      .setDepth(this.scene.scale.height + 1)
      .setRotation(Math.atan2(-direction.y, -direction.x));
    image.setScale(physicalWidth / sourceWidth);
    this.projectiles.push({ image, direction, speed: SHOT_SPEED[kind], tail, tip, target });
  }

  stepProjectiles(ms, playerDX, playerDY) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const shot = this.projectiles[i];
      const { image, direction, speed, tail, tip, target } = shot;
      // Only Lee moves relative to the formation. Escort shots stay in their own lane.
      const followsPlayerMotion = target === this.scene.leeRider.name;
      const oldTailX = image.x - direction.x * tail + (followsPlayerMotion ? playerDX : 0);
      const oldTailY = image.y - direction.y * tail + (followsPlayerMotion ? playerDY : 0);
      image.x += direction.x * speed * ms / 1000;
      image.y += direction.y * speed * ms / 1000;
      this.sweep.setTo(oldTailX, oldTailY, image.x + direction.x * tip, image.y + direction.y * tip);
      const bounds = this.getTargetBounds(target);
      const hit = bounds && Phaser.Geom.Intersects.LineToRectangle(this.sweep, bounds);
      if (hit || !bounds || image.x < -(tip + tail) || this.elapsed >= this.projectileEnd) {
        this.projectiles.splice(i, 1);
        if (hit && this.onHit(shot) === false) this.stopped = true;
        image.destroy();
        if (this.stopped) break;
      }
    }
  }

  clearProjectiles() {
    for (const shot of this.projectiles) shot.image.destroy();
    this.projectiles.length = 0;
  }

  destroy() {
    this.stopped = true;
    this.clearProjectiles();
    if (this.activeVolley?.actor.active) this.activeVolley.actor.play(this.activeVolley.rideKey);
    this.activeVolley = null;
  }
}
