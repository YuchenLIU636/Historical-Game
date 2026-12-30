import { createMessengerWalk, journeyDuration } from '../characters/TangMessengerWalk.js';

export const messengerFront = {
  key: 'hedong-tang-soldier', url: new URL('../../assets/4/TangSoldier.png', import.meta.url).href,
  bounds: [821, 313, 611, 1507],
};

// Trace the inside edge of the right-hand curtain in the original 1672 × 941 artwork.
// This thin foreground layer hides the messenger until he clears the doorway.
function curtainEdge(scene, room) {
  const key = 'hedong-tent-curtain';
  const left = 1480;
  if (!scene.textures.exists(key)) {
    const source = room.texture.getSourceImage();
    const texture = scene.textures.createCanvas(key, source.width - left, 666);
    const ctx = texture.getContext();
    ctx.translate(-left, 0);
    ctx.beginPath();
    ctx.moveTo(left, 180);
    ctx.bezierCurveTo(1504, 273, 1573, 370, 1631, 410);
    ctx.lineTo(1628, 434);
    ctx.lineTo(1586, 659);
    ctx.lineTo(source.width, 666);
    ctx.lineTo(source.width, 180);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(source, 0, 0);
    texture.refresh();
  }
  return scene.add.image(room.x + left * room.scaleX, room.y, key)
    .setOrigin(0).setScale(room.scaleX);
}

// The same path in both directions, from behind the curtain to Pei Ji's side.
const route = [[1331, 470], [1272, 484], [1211.5, 501.5], [1149, 523.5], [1083, 547.5], [1035, 561]];

export function createMessenger(scene, stage, room, height) {
  const profile = createMessengerWalk(scene);
  const shadow = scene.add.ellipse(0, 0, 102, 13, 0x311c16, 0.22).setVisible(false);
  stage.add([shadow, profile.actor, curtainEdge(scene, room)]);

  function pose(entering, elapsed) {
    const progress = elapsed / journeyDuration;
    const step = (entering ? progress : 1 - progress) * (route.length - 1);
    const i = Math.min(Math.floor(step), route.length - 2);
    const [ax, ay] = route[i];
    const [bx, by] = route[i + 1];
    const x = ax + (bx - ax) * (step - i);
    const y = ay + (by - ay) * (step - i);
    const scale = 1 - (route.at(-1)[1] - y) * 0.00135;
    profile.pose(x, y, height * scale, entering ? 1 : -1, elapsed);
    shadow.setPosition(x, y - 2).setScale(scale);
  }

  function walk(entering, done) {
    profile.actor.setVisible(true);
    shadow.setVisible(true);
    pose(entering, 0);
    scene.tweens.addCounter({
      from: 0, to: journeyDuration, duration: journeyDuration,
      onUpdate: tween => pose(entering, tween.getValue()),
      onComplete: () => {
        if (entering) {
          profile.acknowledge(done);
        } else {
          profile.actor.setVisible(false);
          shadow.setVisible(false);
          scene.time.delayedCall(320, done);
        }
      },
    });
  }
  return {
    enter: done => walk(true, done),
    stand: () => {
      profile.actor.setVisible(true);
      shadow.setVisible(true);
      pose(true, journeyDuration);
    },
    faceExit: () => pose(false, 0),
    leave: done => scene.time.delayedCall(120, () => walk(false, done)),
  };
}
