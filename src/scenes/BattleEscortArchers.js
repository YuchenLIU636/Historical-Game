import Phaser from 'phaser';
import { leeArrowFlightTexture } from '../characters/LeeCounterBow.js';
import { createYunMountedBow } from '../characters/YunMountedBow.js';
import { riderHitbox, unhorseRider } from './battleRiderHits.js';

const DRAW_MS = 750;
const GROUND_MS = 320;
const VOLLEYS = [
  { shooter: 'yun-rider-1', release: 2900, hit: true, chestY: 205 },
  { shooter: 'yun-rider-2', release: 5550, hit: false, chestY: 184 },
];

export default class BattleEscortArchers {
  constructor(scene) {
    this.scene = scene;
    this.bounds = new Phaser.Geom.Rectangle();
    this.sweep = new Phaser.Geom.Line();
    this.archers = VOLLEYS.map(cue => {
      const rider = scene.allies.find(ally => ally.name === cue.shooter);
      return { ...cue, rider, bow: createYunMountedBow(scene, rider), released: false };
    });
    // Open ground just short of the foreground archer's galloping horse.
    const front = scene.cavalry.find(enemy => enemy.getData('battleId') === 'A2');
    this.shortMark = { x: front.x - front.displayWidth * 0.36, y: front.y + 22, target: null };
    this.arrow = null;
  }

  getHurtbox(riderName, out) {
    const archer = this.archers.find(member => member.shooter === riderName);
    if (!archer?.rider.active) return null;
    const { rider, chestY } = archer;
    // Upper body in each escort's 512px gallop frames, measured from the painted sprite.
    return out.setTo(
      rider.x + (228 - rider.displayOriginX) * rider.scaleX,
      rider.y + (chestY - 48 - rider.displayOriginY) * rider.scaleY,
      48 * rider.scaleX, 96 * rider.scaleY,
    );
  }

  receiveHit(riderName) {
    const archer = this.archers.find(member => member.shooter === riderName);
    if (!archer?.rider.active) return;
    archer.bow.stow();
    unhorseRider(this.scene, archer.rider, 1);
  }

  aimPoint(archer) {
    if (!archer.hit) return this.shortMark;
    // Prefer a nearby rider in the upper guard's lane. Re-evaluate through the
    // draw: a player can defeat the intended target before the string is loosed.
    let best = Infinity;
    let point = null;
    for (const enemy of this.scene.cavalry) {
      if (!enemy.active) continue;
      const box = riderHitbox(enemy, this.bounds);
      const dx = box.centerX - archer.rider.x;
      const dy = enemy.y - archer.rider.y;
      const score = Math.hypot(dx, dy * 2);
      if (score < best) {
        best = score;
        point = { x: box.centerX, y: box.centerY, target: enemy };
      }
    }
    return point;
  }

  update(elapsed, ms) {
    this.advanceArrow(ms);
    for (const archer of this.archers) {
      if (!archer.rider.active) continue;
      const { bow, release } = archer;
      bow.update(ms);
      if (archer.released || elapsed < release - DRAW_MS) continue;
      const end = this.aimPoint(archer);
      if (!end) continue;
      const lift = archer.hit ? 12 : 36;
      const tip = bow.muzzle();
      const angle = Math.atan2(end.y - tip.y - 4 * lift, end.x - tip.x);
      bow.draw(Math.min(1, (elapsed - release + DRAW_MS) / DRAW_MS), angle);
      if (elapsed < release) continue;

      archer.released = true;
      const start = bow.muzzle();
      bow.release();
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const image = this.scene.add.image(start.x, start.y, leeArrowFlightTexture(this.scene))
        .setName('sortie-ally-arrow').setData('shooter', archer.shooter).setOrigin(1, 0.5)
        .setScale(archer.rider.scaleX).setDepth(this.scene.scale.height + 2)
        .setRotation(Math.atan2(dy - 4 * lift, dx));
      this.arrow = { image, start, dx, dy, lift, target: end.target, age: 0,
        duration: Math.max(320, Math.hypot(dx, dy) / 0.82) };
    }
  }

  advanceArrow(ms) {
    const arrow = this.arrow;
    if (!arrow) return;
    const { image, start, dx, dy, lift, duration, target } = arrow;
    arrow.age += ms;
    const t = Math.min(arrow.age / duration, 1);
    const x = start.x + dx * t;
    const y = start.y + dy * t - 4 * lift * t * (1 - t);
    if (target) {
      this.sweep.setTo(image.x, image.y, x, y);
      if (target.active && Phaser.Geom.Intersects.LineToRectangle(this.sweep, riderHitbox(target, this.bounds))) {
        unhorseRider(this.scene, target, 1);
        this.clearArrow();
        return;
      }
    }
    image.setPosition(x, y).setRotation(Math.atan2(dy + 4 * lift * (2 * t - 1), dx));
    if (t < 1) return;
    const landedMs = arrow.age - duration;
    if (target || landedMs >= GROUND_MS) {
      this.clearArrow();
      return;
    }
    // The missed arrow sticks briefly in the grass and scrolls with the field.
    image.x -= this.scene.scrollingBackground.speed * landedMs / 1000;
    image.setDepth(this.shortMark.y).setAlpha(1 - landedMs / GROUND_MS);
  }

  resolveSwordHit(target) {
    if (this.arrow?.target === target) {
      // A blade and an incoming friendly arrow can reach the same rider within
      // a few frames. Show blade contact now and use one fall at arrow impact.
      target.setTint(0xffbda0);
      this.arrow.meleeContact = true;
    } else {
      unhorseRider(this.scene, target, 1);
    }
  }

  clearArrow() {
    this.arrow?.image.destroy();
    this.arrow = null;
  }

  destroy() {
    if (this.arrow?.meleeContact && this.arrow.target.active && this.scene.sys.isActive()) {
      unhorseRider(this.scene, this.arrow.target, 1);
    }
    this.clearArrow();
    for (const { bow } of this.archers) bow.destroy();
  }
}
