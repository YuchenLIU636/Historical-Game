import Phaser from 'phaser';
import { createFrontArmPose } from './jinyangUprisingGestures.js';

const mix = Phaser.Math.Linear;
const ease = value => Phaser.Math.SmoothStep(value, 0, 1);
// Right palm, folded at the belt in the front-facing 256 × 400 walk cells.
const carryingHand = [[112, 231], [111, 236], [112, 240], [112, 237],
  [112, 233], [111, 235], [113, 242], [112, 236]];

// Liu uses his folded, screen-left arm for the letter and for the command.
// The belt and tunic behind that sleeve are sampled from his original drawing.
const liuArmLandmarks = {
  shoulder: [43, 194], elbow: [25, 254], wrist: [69, 255],
  cut: [[12, 182], [55, 182], [56, 199], [47, 219], [43, 229], [69, 237],
    [82, 242], [82, 263], [75, 271], [65, 271], [65, 277], [36, 277], [14, 270]],
  torso: [[48, 192], [66, 190], [84, 219], [85, 279], [36, 279], [39, 237]],
  sample: 88,
};

function drawLetter(paper, open) {
  const width = mix(23, 62, open);
  const height = mix(21, 31, open);
  paper.clear().lineStyle(1.1, 0x715037);
  // Three folded leaves open towards Liu while the opposite edge stays in Li Yuan's hand.
  for (let leaf = 0; leaf < 3; leaf++) {
    const x = leaf * width / 3;
    const ridge = leaf % 2 ? 2 * open : 0;
    const nextRidge = leaf % 2 ? 0 : 2 * open;
    const points = [{ x, y: ridge }, { x: x + width / 3, y: nextRidge },
      { x: x + width / 3, y: height + nextRidge }, { x, y: height + ridge }];
    paper.fillStyle([0xead19b, 0xf7e5bb, 0xeed7a6][leaf]).fillPoints(points, true);
    if (open > 0.02) {
      paper.lineStyle(0.8, 0xab8756, open).lineBetween(x, ridge + 1, x, height + ridge - 1);
      for (let row = 0; row < 4; row++) {
        const start = x + width * 0.19;
        const y = 5 + row * 4 + ridge;
        paper.lineStyle(1.2, 0x514032, open).lineBetween(start - (row % 2), y, start + 1, y + 2);
      }
    }
  }
  paper.lineStyle(1.1, 0x83613c).strokeRect(0, 0, width, height);
  if (open < 1) {
    paper.lineStyle(0.9, 0xa38451, 1 - open).lineBetween(0, 1, width / 2, height * 0.52)
      .lineBetween(width / 2, height * 0.52, width, 1);
    paper.fillStyle(0x9c352d, 1 - open).fillRect(width / 2 - 2.5, height * 0.52 - 2.5, 5, 5);
  }
  return { width, height };
}

export function createGateDispatch(scene, layer, actors, shadows, walkTo) {
  const { liu, yuan } = actors;
  const home = { x: liu.x, y: liu.y, height: liu.displayHeight };
  const front = { x: yuan.x - 77, y: yuan.y - 12, height: 205 };
  const standingFrame = liu.frame;
  const yuanHeight = yuan.displayHeight;
  const liuWidth = Math.round(400 * liu.width / liu.height);
  const yuanWidth = Math.round(400 * yuan.width / yuan.height);
  const liuPose = createFrontArmPose(scene, liu, 'liu', liuArmLandmarks);
  const yuanPose = createFrontArmPose(scene, yuan, 'yuan');
  const paper = scene.add.graphics().setName('gate-dispatch');
  layer.add(paper);
  const liuMatrix = new Phaser.GameObjects.Components.TransformMatrix();
  const yuanMatrix = new Phaser.GameObjects.Components.TransformMatrix();

  // The rig's coordinates are measured on the trimmed, 400-pixel-high original art.
  function bodyMatrix(matrix, actor, width, height) {
    return matrix.applyITRS(actor.x, actor.y, actor.rotation, height / 400, height / 400)
      .translate(-width / 2, -400);
  }

  let previousOpen;
  let previousHolder;
  let gripX;
  let gripY;
  function placeLetter(holder, grip, open, scale = 1) {
    if (open !== previousOpen || holder !== previousHolder) {
      const { width, height } = drawLetter(paper, open);
      gripX = holder === yuan ? width - 2 : 2;
      gripY = height - 5;
      const thumbX = gripX + (holder === yuan ? 0.8 : -0.8);
      paper.fillStyle(0xae7965).fillEllipse(thumbX, gripY, 8, 5.2)
        .fillStyle(0xf6cfb6).fillEllipse(thumbX, gripY - 0.3, 7, 4.3);
      previousOpen = open;
      previousHolder = holder;
    }
    const angle = mix(-0.12, -0.035, open);
    paper.setDepth(holder.depth + 0.1).setScale(scale).setRotation(angle).setPosition(
      grip.x - scale * (gripX * Math.cos(angle) - gripY * Math.sin(angle)),
      grip.y - scale * (gripX * Math.sin(angle) + gripY * Math.cos(angle)),
    );
  }

  function carry() {
    let grip;
    if (typeof liu.frame.name === 'number') {
      const [x, y] = carryingHand[liu.frame.name];
      grip = liu.getWorldTransformMatrix().transformPoint(x - liu.displayOriginX, y - liu.displayOriginY);
      placeLetter(liu, grip, 0, liu.scaleY * 384 / home.height);
    } else {
      bodyMatrix(liuMatrix, liu, liuWidth, liu.displayHeight);
      grip = liuMatrix.transformPoint(...liuArmLandmarks.wrist);
      placeLetter(liu, grip, 0, liu.displayHeight / home.height);
    }
  }

  function draw(beat) {
    const reach = ease((beat - 1) / 0.45);
    const drawBack = ease((beat - 1.53) / 0.47);
    const lower = ease(beat - 3);
    const open = ease(beat - 2) * (1 - lower);
    if (beat <= 1) {
      const travel = ease(beat);
      walkTo({ x: mix(home.x, front.x, travel), y: mix(home.y, front.y, travel),
        height: mix(home.height, front.height, travel) }, travel > 0 && travel < 1 ? 1 : 0);
      shadows.liu.setPosition(liu.x, liu.y - 1);
      liu.setAngle(2.4 * ease((travel - 0.9) / 0.1));
    } else {
      liu.setAngle(2.4 * (1 - drawBack));
    }

    if (beat < 1) {
      carry();
      return;
    }
    bodyMatrix(liuMatrix, liu, liuWidth, front.height);
    const liuGrip = liuMatrix.transformPoint(mix(69, 138, reach), mix(255, 244, reach));
    // Once the letter changes hands only the presenting arm withdraws.
    const armReach = reach * (1 - drawBack);
    if (armReach > 0) {
      liuPose.paint(front.height, [mix(25, 60, armReach), mix(254, 270, armReach)],
        [mix(69, 138, armReach), mix(255, 244, armReach)], true);
    } else if (liu.frame !== standingFrame) {
      liu.setTexture(standingFrame.texture.key, standingFrame.name).setOrigin(0.5, 1)
        .setScale(front.height / standingFrame.height);
    }

    if (reach === 0) {
      placeLetter(liu, liuGrip, 0);
      return;
    }
    yuan.setAngle(-2.8 * reach * (1 - drawBack) - 3 * open);
    bodyMatrix(yuanMatrix, yuan, yuanWidth, yuanHeight);
    // Meet opposite ends of the same tilted envelope at the handoff.
    const offered = yuanMatrix.applyInverse(liuGrip.x + 19 * Math.cos(-0.12),
      liuGrip.y + 19 * Math.sin(-0.12));
    const yuanWrist = [
      mix(mix(23, offered.x, reach), 55 + 10 * lower, drawBack),
      mix(mix(285, offered.y, reach), 250 - 24 * open + 9 * lower, drawBack),
    ];
    yuanPose.paint(yuanHeight, [mix(31, 21, reach), mix(238, 255 - 14 * open, reach)], yuanWrist, true);
    if (beat < 1.53) placeLetter(liu, liuGrip, 0);
    else placeLetter(yuan, yuanMatrix.transformPoint(...yuanWrist), open);
  }

  let active;
  let lastBeat = 0;
  function to(beat, duration) {
    // Resolve a skipped cue before beginning the next gesture.
    active?.stop();
    draw(lastBeat);
    if (duration === 0) {
      lastBeat = beat;
      draw(beat);
      return;
    }
    active = scene.tweens.addCounter({ from: lastBeat, to: beat, duration,
      onUpdate: tween => draw(tween.getValue()), onComplete: () => draw(beat) });
    lastBeat = beat;
  }
  function signal(raised) {
    liuPose.paint(front.height, [mix(25, 18, raised), mix(254, 207, raised)],
      [mix(69, 14, raised), mix(255, 166, raised)], false);
  }
  layer.once('destroy', () => {
    active?.stop();
    liuPose.release();
    yuanPose.release();
  });
  return { to, signal, paper, carry, rest: () => draw(0) };
}
