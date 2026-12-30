import {
  WALK_FRAME_COUNT, WALK_FRAME_DURATION, WALK_FRAME_SIZE, WALK_FOOT_BASELINE,
} from './CampLee.js';

const uniform = {
  key: 'hedong-tang-unarmed',
  url: new URL('../../assets/4/TangSoldierUnarmed.png', import.meta.url).href,
};
const walk = {
  key: 'camp-out-intro-lee-left-walk-sheet',
  url: new URL('../../assets/Lee/night-walk/left.png', import.meta.url).href,
};
export const messengerWalkImages = [uniform, walk];
export const journeyDuration = 2 * WALK_FRAME_COUNT * WALK_FRAME_DURATION;

const STATURE = 1352;
const TINT = 0xfff0dc;

// Keep the Tang soldier's hat, coat and empty sleeve. Only the white trousers
// and cloth shoes below the coat come from the chapter-one walking poses.
function prepareParts(scene) {
  const key = 'hedong-unarmed-walk';
  if (scene.textures.exists(key)) return key;
  const source = scene.textures.get(uniform.key).getSourceImage();
  const sheet = scene.textures.get(walk.key).getSourceImage();
  const atlas = scene.textures.createCanvas(key, 1024, 1220);
  const ctx = atlas.getContext();

  ctx.save();
  ctx.clip(new Path2D('M100 90H610V1130 Q462 1195 335 1195 Q218 1195 126 1138 H100Z'));
  ctx.drawImage(source, 0, 0);
  ctx.restore();
  atlas.add('head', 0, 110, 90, 500, 555);
  atlas.add('coat', 0, 110, 645, 500, 555);
  ctx.drawImage(source, 740, 560, 200, 460, 640, 0, 200, 460);
  atlas.add('sleeve', 0, 640, 0, 200, 460);

  // Settle both shoes together under the belt instead of freezing mid-step.
  ctx.drawImage(source, 328, 1150, 270, 315, 742, 470, 270, 315);
  ctx.drawImage(source, 60, 1150, 268, 315, 630, 470, 268, 315);
  atlas.add('rest', 0, 630, 470, 382, 315);

  ctx.save();
  ctx.filter = 'brightness(133%)';
  for (let i = 0; i < WALK_FRAME_COUNT; i++) {
    const x = (i % 4) * WALK_FRAME_SIZE + WALK_FRAME_SIZE / 2 - 85;
    const y = Math.floor(i / 4) * WALK_FRAME_SIZE + WALK_FOOT_BASELINE;
    const left = 634 + (i % 2) * 186;
    const top = 810 + Math.floor(i / 2) * 94;
    ctx.drawImage(sheet, x, y - 68, 170, 76, left, top, 170, 76);
    atlas.add('step-' + i, 0, left, top, 170, 76);
  }
  ctx.restore();
  atlas.refresh();
  return key;
}

export function createMessengerWalk(scene) {
  const key = prepareParts(scene);
  const actor = scene.add.container().setName('hedong-messenger-walk').setVisible(false);
  function piece(frame, pivotX, pivotY, tint = TINT) {
    const image = scene.add.image(0, 0, key, frame).setTint(tint);
    actor.add(image);
    return image.setOrigin(pivotX / image.width, pivotY / image.height);
  }
  const farArm = piece('sleeve', 104, 85, 0xd3c1a9);
  const legs = piece('rest', 191, 304);
  const coat = piece('coat', 232, 0);
  const head = piece('head', 232, 555);
  const nearArm = piece('sleeve', 104, 85);

  function pose(x, y, height, direction, elapsed = 0) {
    const scale = height / STATURE;
    actor.setPosition(x, y).setScale(direction * scale, scale);
    const moving = elapsed > 0 && elapsed < journeyDuration;
    const frame = elapsed / WALK_FRAME_DURATION;
    // Frame two is the passing pose. In frame four the near foot is behind
    // the body, so the near hand swings forward from the shoulder.
    const swing = moving ? Math.sin(2 * Math.PI * frame / WALK_FRAME_COUNT) : 0;
    if (moving) {
      legs.setFrame('step-' + (2 + Math.round(frame)) % WALK_FRAME_COUNT)
        .setOrigin(0.5, 68 / 76).setScale(4.45);
    } else {
      legs.setFrame('rest').setOrigin(0.5, 304 / 315).setScale(1);
    }
    const rise = 6 * (1 - swing * swing) * Math.min(1, frame, 2 * WALK_FRAME_COUNT - frame);
    coat.setY(-809 - rise);
    head.setY(coat.y + 1);
    nearArm.setPosition(21, coat.y + 91).setRotation(0.31 * swing);
    farArm.setPosition(-68, coat.y + 91).setRotation(-0.38 * swing);
  }

  function acknowledge(done) {
    scene.tweens.add({
      targets: head, rotation: -0.043, y: head.y + 10, duration: 205,
      ease: 'Sine.easeInOut', yoyo: true, hold: 90, onComplete: done,
    });
  }
  return { actor, pose, acknowledge };
}
