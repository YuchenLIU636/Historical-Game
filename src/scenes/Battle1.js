import Phaser from 'phaser';
import { checkpoint, resumePoint } from '../progress.js';
import { advanceAfter, useYanmenNavigation } from './YanmenNavigation.js';
import HorizontalScrollingBackground from '../backgrounds/HorizontalScrollingBackground.js';
import { preloadTujueCavalry, createTujueCavalry } from '../characters/TujueCavalry.js';
import { preloadYunCavalry, createYunCavalry } from '../characters/YunCavalry.js';
import { preloadLeeMounted, createLeeMounted } from '../characters/LeeMounted.js';
import { showPursuitDialogue } from './battlePursuitPrompt.js';
import { showBattlePausePrompt } from './battlePausePrompt.js';
import { preloadTujueAttacks } from '../characters/TujueAttackArt.js';
import BattleDodgePhase from './BattleDodgePhase.js';
import { preloadLeeCounterBow } from '../characters/LeeCounterBow.js';
import BattleCounterPhase from './BattleCounterPhase.js';
import { preloadLeeMountedSword } from '../characters/LeeMountedSword.js';
import BattleSortiePhase from './BattleSortiePhase.js';
import { createBattleButton, label } from './battleHudElements.js';
import { fadeToResults } from './ResultsScene.js';
import { preloadParchment } from '../ui/parchment.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';

const WIDTH = 1280;
const HEIGHT = 720;
const WATERMARK_CROP_BOTTOM = 88;
const BACKGROUND_SCROLL_DURATION = 30000;
const BACKGROUND_SCROLL_SPEED = 360;
const BATTLE_FADE_MS = 220;
const BATTLE_BLACK_HOLD_MS = 500;
const SORTIE_TRANSITION = 4;
const JOINT_PURSUIT = 5;
const PURSUIT_COMPLETE = 6;
const RETREAT_MS = 2000;
const RIDER_SCALE = 0.81;
const LEE_MOVE_SPEED = 310;
// World positions use the hoof baseline, so riders at different depths can overlap naturally.
const LEE_PLACEMENT = { x: 286, y: 522, height: 231 * RIDER_SCALE };

const ALLIED_FORMATION = [
  { name: 'yun-rider-1', kind: 'first', x: 156, y: 440, height: 185 * RIDER_SCALE, startFrame: 4 },
  { name: 'yun-rider-2', kind: 'second', x: 121, y: 584, height: 215 * RIDER_SCALE, startFrame: 9 },
];

const REINFORCEMENT_FORMATION = [
  { name: 'reinforcement-left', x: 350, y: 301, height: 190 * RIDER_SCALE, startFrame: 0 },
  { name: 'reinforcement-rear', x: 425, y: 259, height: 181 * RIDER_SCALE, startFrame: 5 },
  { name: 'reinforcement-right', x: 505, y: 306, height: 194 * RIDER_SCALE, startFrame: 9 },
];

const PURSUIT_POSITIONS = {
  'lee-mounted': { x: 728, y: 491 },
  'yun-rider-1': { x: 604, y: 442 },
  'yun-rider-2': { x: 575, y: 563 },
  'reinforcement-left': { x: 432, y: 434 },
  'reinforcement-rear': { x: 518, y: 368 },
  'reinforcement-right': { x: 456, y: 529 },
};

const CAVALRY_FORMATION = [
  { battleId: 'S1', name: 'tujue-qiang-rear', kind: 'qiang', x: 925, y: 350, height: 198 * RIDER_SCALE, startFrame: 0 },
  { battleId: 'N1', name: 'tujue-bow-unarmed-rear', kind: 'bowUnarmed', x: 853, y: 411, height: 198 * RIDER_SCALE, startFrame: 5 },
  { battleId: 'A1', name: 'tujue-bow-rear', kind: 'bow', x: 1140, y: 445, height: 198 * RIDER_SCALE, startFrame: 3 },
  { battleId: 'N2', name: 'tujue-bow-unarmed-middle', kind: 'bowUnarmed', x: 969, y: 495, height: 212 * RIDER_SCALE, startFrame: 12 },
  { battleId: 'A2', name: 'tujue-bow-front', kind: 'bow', x: 910, y: 563, height: 231 * RIDER_SCALE, startFrame: 7 },
  { battleId: 'S2', name: 'tujue-qiang-front', kind: 'qiang', x: 1030, y: 635, height: 231 * RIDER_SCALE, startFrame: 10 },
];

export default class Battle1 extends Phaser.Scene {
  constructor(enterPreview) {
    super('Battle1');
    this.enterPreview = enterPreview;
  }

  preload() {
    preloadParchment(this);
    this.load.image(
      'battle-one-background',
      new URL('../../assets/backgrounds/War1.webp', import.meta.url).href,
    );
    preloadTujueCavalry(this);
    preloadTujueAttacks(this);
    preloadLeeMounted(this);
    preloadLeeCounterBow(this);
    preloadLeeMountedSword(this);
    preloadYunCavalry(this);
  }

  create() {
    this.navigation = useYanmenNavigation(this);
    this.battlePhase = 0;
    this.firstPhase = null;
    this.counterPhase = null;
    this.sortiePhase = null;
    this.reinforcements = null;
    this.cameras.main.setBackgroundColor('#d8d3c2');
    this.cameras.main.setScroll(0, 0);

    this.scrollingBackground = new HorizontalScrollingBackground(this, {
      textureKey: 'battle-one-background',
      width: WIDTH,
      height: HEIGHT,
      cropBottom: WATERMARK_CROP_BOTTOM,
      speed: BACKGROUND_SCROLL_SPEED,
      duration: BACKGROUND_SCROLL_DURATION,
    }).setDepth(0);

    this.leeRider = createLeeMounted(this, LEE_PLACEMENT);
    this.leeKeys = this.input.keyboard?.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D', guard: 'J' }, false);
    // The padded riding frame is larger than the rider's torso.
    this.leeHurtbox = new Phaser.Geom.Rectangle(0, 0, 48 * this.leeRider.scaleX, 108 * this.leeRider.scaleY);
    this.moveLee(0);
    this.allies = ALLIED_FORMATION.map((placement) => createYunCavalry(this, placement));
    this.cavalry = CAVALRY_FORMATION.map((placement) =>
      createTujueCavalry(this, placement).setData('battleId', placement.battleId));

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.firstPhase?.destroy();
      this.firstPhase = null;
      this.counterPhase?.destroy();
      this.counterPhase = null;
      this.sortiePhase?.destroy();
      this.sortiePhase = null;
    });

    if (import.meta.env.DEV && this.enterPreview) {
      const enter = this.enterPreview;
      this.enterPreview = null;
      enter(this);
      return;
    }
    // Rebuild each phase with its own fresh clock, attacks and HUD. Never
    // restore the flight of a projectile or spend time in a preceding phase.
    const saved = resumePoint(this);
    switch (saved.step) {
      case 'dodge': return this.startDodgePhase();
      case 'counter':
        if (Number.isFinite(saved.y)) this.leeRider.y = saved.y;
        this.moveLee(0);
        return this.startCounterPhase();
      case 'reinforcements': return this.startReinforcements();
      case 'sortie':
        this.createReinforcements();
        return this.beginSortie();
    }
    this.cameras.main.fadeIn(700, 0, 0, 0);
    this.cameras.main.once('camerafadeincomplete', () => {
      showPursuitDialogue(this, LEE_PLACEMENT.height, () => this.startDodgePhase());
    });
  }

  moveLee(ms, fourDirections = false) {
    const rider = this.leeRider;
    const dy = Number(!!this.leeKeys?.down.isDown) - Number(!!this.leeKeys?.up.isDown);
    const dx = fourDirections ? Number(!!this.leeKeys?.right.isDown) - Number(!!this.leeKeys?.left.isDown) : 0;
    const step = LEE_MOVE_SPEED * ms / 1000 * (dx && dy ? Math.SQRT1_2 : 1);
    const { width, height } = this.scale;
    if (dx) {
      const left = rider.displayOriginX * rider.scaleX;
      rider.x = Phaser.Math.Clamp(rider.x + dx * step, left, width - rider.displayWidth + left);
    }
    rider.y = Phaser.Math.Clamp(rider.y + dy * step, height * 0.43, height - 16);
    rider.setDepth(rider.y);
    this.leeHurtbox.centerX = rider.x;
    this.leeHurtbox.centerY = rider.y - 244 * rider.scaleY;
  }

  startDodgePhase() {
    this.battlePhase = 1;
    this.firstPhase = new BattleDodgePhase(this);
    checkpoint(this, { step: 'dodge' });
  }

  startCounterPhase() {
    this.battlePhase = 2;
    this.scrollingBackground.duration = Infinity;
    this.counterPhase = new BattleCounterPhase(this);
    checkpoint(this, { step: 'counter', y: this.leeRider.y });
  }

  finishDodgePhase(hp) {
    if (hp > 0) {
      this.startCounterPhase();
      this.events.emit('battle-phase-two-start', { hp });
      return;
    }
    this.fadeToDefeat('dodge');
  }

  fadeToDefeat(outcome) {
    this.battlePhase = -1;
    this.scrollingBackground.pause();
    [this.leeRider, ...this.allies, ...this.cavalry, ...(this.reinforcements ?? [])]
      .forEach(rider => rider.anims.pause());
    fadeToResults(this, outcome, 180);
  }

  finishCounterPhase() {
    if (this.battlePhase !== 2) return;
    this.battlePhase = 3;
    this.afterBattleBlackout(() => {
      this.counterPhase.destroy();
      this.counterPhase = null;
      this.startReinforcements();
    });
  }

  afterBattleBlackout(whenBlack) {
    const camera = this.cameras.main;
    camera.once('camerafadeoutcomplete', () => {
      this.time.delayedCall(BATTLE_BLACK_HOLD_MS, whenBlack);
    });
    camera.fadeOut(BATTLE_FADE_MS, 0, 0, 0);
  }

  createReinforcements() {
    this.scrollingBackground.duration = Infinity;
    this.leeRider.setPosition(LEE_PLACEMENT.x, LEE_PLACEMENT.y);
    this.moveLee(0);
    this.cavalry.forEach((rider, index) => {
      if (rider.active) return;
      const { x, y, startFrame } = CAVALRY_FORMATION[index];
      rider.setPosition(x, y).setAngle(0).setAlpha(1).clearTint().setActive(true).setVisible(true);
      rider.data.remove(['counterDamage', 'lastCounterPower']);
      rider.play({ key: rider.anims.getName(), startFrame });
    });
    this.reinforcements = REINFORCEMENT_FORMATION.map((placement) =>
      createYunCavalry(this, { ...placement, kind: 'reinforcements' }));
  }

  startReinforcements() {
    if (this.reinforcements) return;
    this.battlePhase = 3;
    this.createReinforcements();
    checkpoint(this, { step: 'reinforcements' });
    this.cameras.main.once('camerafadeincomplete', () => {
      advanceAfter(this, this.navigation, 1000, () => this.showReinforcementAnnouncement());
    });
    this.cameras.main.fadeIn(BATTLE_FADE_MS, 0, 0, 0);
  }

  showReinforcementAnnouncement() {
    const xs = REINFORCEMENT_FORMATION.map(rider => rider.x);
    const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
    // Formation height is measured from hoof to head, excluding sprite padding.
    const headY = Math.min(...REINFORCEMENT_FORMATION.map(rider => rider.y - rider.height));
    const message = '援軍來了';
    const heading = label(this, centerX, headY - 12, message, '26.4px')
      .setName('reinforcement-sortie-heading').setDepth(1002).setOrigin(0.5, 1)
      .setColor('#38291d').setStroke('#f8edd2', 3);
    heading.setFixedSize(heading.width, heading.height).setAlign('left');
    this.navigation.advance = typeAdviceLine(this, message, prefix => heading.setText(prefix), () => {
      advanceAfter(this, this.navigation, 120, () => this.showSortieButton(heading));
    });
  }

  showSortieButton(heading) {
    createBattleButton(this, 'reinforcement-sortie-button', '按空格配合援軍出擊', (control) => {
      heading.destroy();
      control.destroy();
      this.startJointPursuit();
    }, { navigation: this.navigation }).setScale(1.25).setPosition(this.scale.width / 2, this.scale.height / 2);
  }

  startJointPursuit() {
    if (this.battlePhase !== 3 || !this.reinforcements) return;
    this.battlePhase = SORTIE_TRANSITION;
    showBattlePausePrompt(this, 'sortie-backdrop', 'sortie', () => {
      this.events.emit('reinforcement-sortie');
      this.afterBattleBlackout(() => this.beginSortie());
    });
  }

  beginSortie() {
    for (const rider of [this.leeRider, ...this.allies, ...this.reinforcements]) {
      const { x, y } = PURSUIT_POSITIONS[rider.name];
      rider.setPosition(x, y).setDepth(y);
    }
    this.moveLee(0);
    this.battlePhase = JOINT_PURSUIT;
    this.sortiePhase = new BattleSortiePhase(this);
    checkpoint(this, { step: 'sortie' });
    this.cameras.main.fadeIn(BATTLE_FADE_MS, 0, 0, 0);
  }

  finishSortiePhase(hp) {
    if (this.battlePhase !== JOINT_PURSUIT) return;
    if (hp === 0) {
      this.fadeToDefeat('sortie');
      return;
    }
    this.battlePhase = PURSUIT_COMPLETE;
    const survivors = this.cavalry.filter(rider => rider.active);
    const showVictory = () => fadeToResults(this, 'survived');
    if (!survivors.length) {
      this.sortiePhase.destroy();
      this.sortiePhase = null;
      showVictory();
      return;
    }

    // Travel as one formation until the rearmost horse has cleared the right edge.
    const travel = this.scale.width - Math.min(...survivors.map(rider => rider.getBounds().left)) + 8;
    for (const rider of survivors) rider.anims.timeScale = 1.35;
    this.tweens.add({
      targets: survivors, x: '+=' + travel, duration: RETREAT_MS, ease: 'Quad.easeIn',
      onComplete: showVictory,
    });
    // Keep the final 00:00 legible during the first half-second of the retreat.
    this.time.delayedCall(500, () => {
      this.sortiePhase.destroy();
      this.sortiePhase = null;
    });
  }

  update(_time, delta) {
    if (this.battlePhase === 1) {
      this.firstPhase.update(delta);
    } else if (this.battlePhase === 2) {
      if (this.counterPhase.mode !== 'select') this.moveLee(delta);
      this.counterPhase.update(delta);
    } else if (this.battlePhase === JOINT_PURSUIT && !this.cameras.main.fadeEffect.isRunning) {
      this.sortiePhase.update(delta);
    } else if (this.battlePhase === PURSUIT_COMPLETE && !this.cameras.main.fadeEffect.isRunning) {
      this.moveLee(delta, true);
    } else if (this.battlePhase === 3 && !this.counterPhase && !this.cameras.main.fadeEffect.isRunning) {
      this.moveLee(delta);
    }
    this.scrollingBackground?.update(delta);
  }
}
