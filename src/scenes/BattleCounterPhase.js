import Phaser from 'phaser';
import { createLeeCounterBow, leeArrowFlightTexture } from '../characters/LeeCounterBow.js';
import { createBowSelection, createCounterHud } from './BattleCounterHud.js';
import { showBattlePausePrompt } from './battlePausePrompt.js';
import { riderHitbox, unhorseRider } from './battleRiderHits.js';

const FULL_DRAW_MS = 1800;
const STARTING_ARROWS = 5;
const SHOOTING_SECONDS = 15;
const READY_AFTER_RELEASE_MS = 500;
const FLIGHT_DEPTH = 735;

// The arrow tip and the guide sample this same curve in battlefield coordinates.
// Its last point is on Lee's ground plane, even after the player changes lanes.
function arrowFlight({ x, y, heldAngle }, groundY, charge) {
  const range = 205 + 725 * charge;
  const rise = range * Math.min(-0.065, Math.tan(heldAngle));
  const fall = groundY - y - rise;
  return {
    range,
    duration: 470 + 500 * charge,
    point(t) {
      return { x: x + range * t, y: y + rise * t + fall * t * t };
    },
    angle(t) {
      return Math.atan2(rise + 2 * fall * t, range);
    },
  };
}

function drawGuide(graphics, curve, charge) {
  graphics.clear();
  const count = Math.ceil(curve.range / 22);
  // Use the grassland's shaded ochre, with a pale straw edge across darker silhouettes.
  for (const [width, color] of [[7, 0xe4dbc2], [4, charge === 1 ? 0x7e6d44 : 0x928055]]) {
    graphics.lineStyle(width, color, 1).beginPath();
    for (let i = 1; i <= count; i++) {
      const a = curve.point((i - 0.60) / count);
      const b = curve.point(i / count);
      graphics.moveTo(a.x, a.y).lineTo(b.x, b.y);
    }
    graphics.strokePath();
  }
}

export default class BattleCounterPhase {
  constructor(scene) {
    this.scene = scene;
    this.mode = 'select';
    this.ammo = STARTING_ARROWS;
    this.charge = 0;
    this.drawMs = 0;
    this.recoveryMs = 0;
    this.shots = [];
    this.reactions = new Map();
    this.sweep = new Phaser.Geom.Line();
    this.bounds = new Phaser.Geom.Rectangle();
    this.guide = scene.add.graphics().setDepth(FLIGHT_DEPTH - 1).setName('counter-trajectory');
    // Lee may still be moving on the last dodge frame. Capture after his bow and
    // scabbard have followed him, so the frozen pose matches the live battlefield.
    scene.events.once(Phaser.Scenes.Events.POST_UPDATE, () => {
      showBattlePausePrompt(scene, 'counter-backdrop', 'counter', () => this.selectBow(),
        confirm => createBowSelection(scene, STARTING_ARROWS, confirm));
    });
    this.keyboard = scene.input.keyboard;
    this.keyboard?.on('keydown-SPACE', this.startDraw, this);
    this.keyboard?.on('keyup-SPACE', this.looseArrow, this);
    scene.game.events.on(Phaser.Core.Events.BLUR, this.cancelDraw, this);
    scene.game.events.on(Phaser.Core.Events.HIDDEN, this.cancelDraw, this);
    scene.events.on(Phaser.Scenes.Events.PAUSE, this.cancelDraw, this);
  }

  selectBow() {
    if (this.mode !== 'select') return;
    this.mode = 'aim';
    this.bow = createLeeCounterBow(this.scene, this.scene.leeRider);
    this.bow.aim();
    this.remainingMs = SHOOTING_SECONDS * 1000;
    this.hud = createCounterHud(this.scene, SHOOTING_SECONDS, this.ammo);
    this.hud.update(this.ammo, 0, false);
  }

  startDraw(event) {
    if (event.repeat || this.mode !== 'aim' || this.ammo === 0) return;
    this.mode = 'draw';
    this.recoveryMs = 0;
    this.drawMs = 0;
    this.charge = 0;
    this.bow.draw(0);
  }

  flight() {
    return arrowFlight(this.bow.muzzle(), this.scene.leeRider.y, this.charge);
  }

  looseArrow() {
    if (this.mode !== 'draw') return;
    const curve = this.flight();
    const origin = curve.point(0);
    const image = this.scene.add.image(origin.x, origin.y, leeArrowFlightTexture(this.scene))
      .setName('counter-arrow').setOrigin(1, 0.5).setScale(this.scene.leeRider.scaleX)
      .setRotation(curve.angle(0)).setDepth(FLIGHT_DEPTH);
    this.shots.push({ image, curve, power: this.charge, elapsed: 0 });
    this.bow.release();
    this.ammo--;
    this.mode = this.ammo ? 'aim' : 'spent';
    this.recoveryMs = this.ammo ? READY_AFTER_RELEASE_MS : 0;
    this.charge = 0;
    this.drawMs = 0;
    this.guide.clear();
    this.hud.update(this.ammo, 0, false);
  }

  cancelDraw() {
    if (this.mode !== 'draw') return;
    this.mode = 'aim';
    this.charge = 0;
    this.drawMs = 0;
    this.guide.clear();
    this.bow.aim();
    this.hud.update(this.ammo, 0, false);
  }

  update(delta) {
    if (this.mode === 'select') return;
    if (this.remainingMs > 0) {
      this.remainingMs = Math.max(0, this.remainingMs - delta);
      this.hud.setSeconds(Math.ceil(this.remainingMs / 1000));
      if (this.remainingMs === 0 && this.mode !== 'spent') {
        this.cancelDraw();
        this.mode = 'spent';
        // Let a just-released shot finish its follow-through without nocking another arrow.
        if (this.recoveryMs === 0) this.bow.stow();
        this.recoveryMs = 0;
      }
    }
    if (this.recoveryMs > 0) {
      this.recoveryMs = Math.max(0, this.recoveryMs - delta);
      if (this.recoveryMs === 0) this.bow.aim();
    }
    if (this.mode === 'draw') {
      this.drawMs = Math.min(FULL_DRAW_MS, this.drawMs + delta);
      this.charge = this.drawMs / FULL_DRAW_MS;
      this.bow.draw(this.charge);
    }
    this.bow.update(delta);
    if (this.mode === 'draw') {
      drawGuide(this.guide, this.flight(), this.charge);
      this.hud.update(this.ammo, this.charge, true);
    }
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const shot = this.shots[i];
      if (this.advanceShot(shot, delta)) {
        shot.image.destroy();
        this.shots.splice(i, 1);
      }
    }
    if (this.mode === 'spent' && this.shots.length === 0 && this.reactions.size === 0) {
      this.scene.finishCounterPhase();
    }
  }

  advanceShot(shot, delta) {
    const { image, curve } = shot;
    const end = Math.min(curve.duration, shot.elapsed + delta);
    while (shot.elapsed < end) {
      // Short sweeps also catch a thin rider when several frames are dropped.
      shot.elapsed = Math.min(shot.elapsed + 12, end);
      const t = shot.elapsed / curve.duration;
      const next = curve.point(t);
      this.sweep.setTo(image.x, image.y, next.x, next.y);
      const target = this.scene.cavalry.find((rider) =>
        rider.active && Phaser.Geom.Intersects.LineToRectangle(this.sweep, riderHitbox(rider, this.bounds)));
      if (target) {
        this.hit(target, shot.power);
        return true;
      }
      image.setPosition(next.x, next.y).setRotation(curve.angle(t));
    }
    return shot.elapsed >= curve.duration;
  }

  hit(target, power) {
    const strength = 1 + power * 2;
    target.setData('counterDamage', strength);
    target.setData('lastCounterPower', power);
    const defeat = unhorseRider(this.scene, target, strength, () => this.reactions.delete(target));
    this.reactions.set(target, defeat);
  }

  destroy() {
    this.keyboard?.off('keydown-SPACE', this.startDraw, this);
    this.keyboard?.off('keyup-SPACE', this.looseArrow, this);
    this.scene.game.events.off(Phaser.Core.Events.BLUR, this.cancelDraw, this);
    this.scene.game.events.off(Phaser.Core.Events.HIDDEN, this.cancelDraw, this);
    this.scene.events.off(Phaser.Scenes.Events.PAUSE, this.cancelDraw, this);
    for (const tween of this.reactions.values()) tween.stop();
    for (const { image } of this.shots) image.destroy();
    this.guide.destroy();
    this.bow?.destroy();
    this.hud?.destroy();
  }
}
