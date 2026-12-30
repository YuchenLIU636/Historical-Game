import Phaser from 'phaser';
import { createCivilianWalk, preloadCivilianWalk } from '../characters/civilianWalk.js';
import { residenceFigures } from './yuanResidenceStage.js';
import { createGateDispatch } from './jinyangGateDispatch.js';
import { playGateDialogue } from './jinyangGateDialogue.js';
import { playGateArrest } from './jinyangGateArrest.js';
import { addJinyangNameplate, preloadJinyangNameplate } from './jinyangNameplate.js';
import { resumePoint } from '../progress.js';

const extraArt = [
  ['PanicWei', new URL('../../assets/2/WangWei/PanicWei-cutout.png', import.meta.url).href],
  ['AngryGao', new URL('../../assets/2/GaoJunYa/AngryGao-cutout.png', import.meta.url).href],
];

const fronts = {
  wei: { key: 'city-wei-front', url: new URL('../../assets/2/WangWei/WangWei.png', import.meta.url).href, bounds: [774, 274, 560, 1545] },
  gao: { key: 'city-gao-front', url: new URL('../../assets/2/GaoJunYa/GaoJunya.png', import.meta.url).href, bounds: [774, 274, 562, 1545] },
  yuan: residenceFigures.yuan,
  pei: residenceFigures.pei,
  liu: residenceFigures.liu,
};

// Leave a strip beside each head for the vertical plaque. Liu's is on his
// left so it stays out of the gap between him and Li Yuan during the handoff.
const cast = [
  ['wei', 472, 617, 217, '王威', { x: -56, y: 48 }],
  ['gao', 586, 602, 197, '高君雅', { x: -52, y: 46 }],
  ['liu', 690, 550, 194, '劉文靜', { x: -53, y: 45 }],
  ['yuan', 790, 604, 215, '李淵', { x: 54, y: 46 }],
  ['pei', 902, 572, 192, '裴寂', { x: 51, y: 41 }],
];

export function preloadGateHearing(scene) {
  preloadJinyangNameplate(scene);
  preloadCivilianWalk(scene, 'liuFront');
  for (const { key, url } of Object.values(fronts)) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
  for (const [key, url] of extraArt) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

function pose(actor, texture, frame) {
  const height = actor.displayHeight;
  actor.setTexture(texture, frame).setScale(height / actor.height);
}

function react(scene, actor, shadow, texture, step, lean, instant) {
  pose(actor, texture);
  const start = actor.x;
  if (instant) {
    actor.setX(start + step);
    shadow.setX(actor.x);
    return;
  }
  scene.tweens.addCounter({ from: 0, to: 1, duration: 580, onUpdate: tween => {
    const t = tween.getValue();
    const weight = Phaser.Math.SmoothStep(t / 0.64, 0, 1);
    actor.setX(start + step * weight).setAngle(lean * Math.sin(Math.PI * t));
    shadow.setX(actor.x);
  } });
}

function giveOrder(scene, actor, dispatch) {
  dispatch.signal(0);
  scene.time.delayedCall(150, () => {
    scene.tweens.addCounter({ from: 0, to: 1, duration: 520, onUpdate: tween => {
      const t = tween.getValue();
      const raise = Phaser.Math.SmoothStep(t / 0.72, 0, 1);
      actor.setAngle(-1.7 * Math.sin(t * Math.PI));
      dispatch.signal(raise - 0.13 * Phaser.Math.SmoothStep((t - 0.72) / 0.28, 0, 1));
    } });
  });
}

// The inner doorposts on the 110% LeeWall3 shot enclose the distant road.
// Hide Liu behind the right post until he steps into that opening.
function prepareGateEntrance(scene, liu, shadow, walkTo, dispatch) {
  if (Number.isInteger(resumePoint(scene).dialogue)) {
    dispatch.rest();
    return onArrived => onArrived();
  }
  const mark = { x: liu.x, y: liu.y, height: liu.displayHeight };
  const arch = scene.add.graphics().setVisible(false);
  arch.fillStyle(0xffffff).beginPath().moveTo(581, 481).lineTo(581, 376)
    .lineTo(584, 365).lineTo(592, 356).lineTo(606, 351).lineTo(668, 351)
    .lineTo(683, 355).lineTo(692, 364).lineTo(695, 376).lineTo(695, 481)
    .lineTo(718, 520).lineTo(1280, 520).lineTo(1280, 720)
    .lineTo(0, 720).lineTo(0, 520).lineTo(555, 520).closePath().fillPath();
  const doorway = arch.createGeometryMask();
  const masked = [liu, shadow, dispatch.paper];
  for (const object of masked) object.setMask(doorway);
  function clearDoorway() {
    for (const object of masked) object.clearMask();
    doorway.destroy();
    arch.destroy();
    scene.events.off('shutdown', clearDoorway);
  }
  scene.events.once('shutdown', clearDoorway);

  function walkIn(p) {
    const ground = {
      x: Phaser.Math.Interpolation.CubicBezier(p, 710, 638, 665, mark.x),
      y: Phaser.Math.Linear(435, mark.y, p),
      height: Phaser.Math.Linear(36, mark.height, p),
    };
    walkTo(ground, 1);
    liu.setDepth(ground.y);
    shadow.setPosition(ground.x, ground.y - 1).setScale(ground.height / mark.height);
    dispatch.carry();
    // Past the threshold his hat and sleeves can overlap the gate masonry.
    if (liu.mask && ground.y >= 507) clearDoorway();
  }
  walkIn(0);
  return onArrived => scene.tweens.addCounter({
    from: 0, to: 1, duration: 2900, ease: 'Sine.easeInOut',
    onUpdate: tween => walkIn(tween.getValue()),
    onComplete: () => {
      walkTo(mark, 0);
      liu.setDepth(mark.y);
      shadow.setPosition(mark.x, mark.y - 1).setScale(1);
      dispatch.rest();
      onArrived();
    },
  });
}

export function createGateHearing(scene, gate) {
  const layer = scene.add.layer().setDepth(1);
  layer.add(gate);
  const actors = {};
  const shadows = {};
  const plates = {};
  for (const [id, x, feet, height, name, headOffset] of cast) {
    const { key, bounds } = fronts[id];
    const texture = scene.textures.get(key);
    if (!texture.has('figure')) texture.add('figure', 0, ...bounds);
    const actor = id === 'liu' ? scene.add.sprite(x, feet, key, 'figure') : scene.add.image(x, feet, key, 'figure');
    actor.setName('gate-' + id).setOrigin(0.5, 1).setDepth(feet);
    actor.setScale(height / actor.height);
    const shadow = scene.add.ellipse(x, feet - 1, actor.displayWidth * 0.77, 9, 0x503b26, 0.24).setDepth(1);
    plates[id] = addJinyangNameplate(scene, actor, name, headOffset).setDepth(scene.scale.height);
    layer.add([shadow, actor, plates[id]]);
    actors[id] = actor;
    shadows[id] = shadow;
  }
  const walkTo = createCivilianWalk(scene, actors.liu, 'liuFront');
  const dispatch = createGateDispatch(scene, layer, actors, shadows, walkTo);
  const enter = prepareGateEntrance(scene, actors.liu, shadows.liu, walkTo, dispatch);
  plates.liu.setAlpha(0);
  function onCue(cue, instant = false) {
    switch (cue) {
      case 'present':
        dispatch.to(1, instant ? 0 : 820);
        return 820;
      case 'receive':
        dispatch.to(2, instant ? 0 : 1060);
        break;
      case 'read':
        dispatch.to(3, instant ? 0 : 860);
        break;
      case 'panic':
        react(scene, actors.wei, shadows.wei, 'PanicWei', -8, -3, instant);
        break;
      case 'rebuke':
        dispatch.to(4, instant ? 0 : 620);
        break;
      case 'angry':
        react(scene, actors.gao, shadows.gao, 'AngryGao', 9, 3.5, instant);
        break;
      case 'arrest':
        if (instant) dispatch.signal(0.87);
        else giveOrder(scene, actors.liu, dispatch);
        return 190;
    }
    return 0;
  }
  function finishHearing() {
    plates.wei.destroy();
    plates.gao.destroy();
    playGateArrest(scene, layer, actors, shadows, () => {
      const camera = scene.cameras.main;
      camera.once('camerafadeoutcomplete', () => scene.scene.start('JinyangUprising'));
      camera.fadeOut(400);
    });
  }
  function begin() {
    enter(() => {
      scene.tweens.add({ targets: plates.liu, alpha: 1, duration: 250 });
      playGateDialogue(scene, actors, onCue, finishHearing);
    });
  }
  return { layer, begin };
}
