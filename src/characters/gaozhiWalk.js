// Each pair is the head centre and sole baseline on the original sheet.
// Fixed windows keep the character still relative to the feet as the hem swings.
const walks = {
  liu: {
    key: 'gaozhi-liu-walk',
    url: new URL('../../assets/5/LiuWenjingRight-walk.png', import.meta.url).href,
    width: 224, height: 464, stride: 0.59, start: 5,
    frames: [[283, 482], [763, 482], [1244, 482],
      [283, 995], [763, 995], [1243, 994]],
  },
  yin: {
    key: 'gaozhi-yin-walk',
    url: new URL('../../assets/5/YinKaishanRight-walk.png', import.meta.url).href,
    width: 224, height: 458, stride: 0.59, start: 5,
    frames: [[284, 481], [772, 482], [1266, 482],
      [283, 991], [775, 992], [1269, 988]],
  },
};

// The intermediate poses are shared by the exit and the turn outside.
const turns = {
  liu: [[190, 40, 232, 666], [187, 749, 241, 663]],
  yin: [[650, 50, 243, 656], [651, 765, 249, 649]],
};

export function showTurn(scene, actor, id, index, height) {
  const texture = scene.textures.get('gaozhi-turn');
  const frame = id + index;
  if (!texture.has(frame)) texture.add(frame, 0, ...turns[id][index]);
  actor.setTexture(texture.key, frame).setScale(height / actor.height);
}

export function preloadGaozhiWalk(scene) {
  if (!scene.textures.exists('gaozhi-turn')) {
    scene.load.image('gaozhi-turn', new URL('../../assets/5/GaozhiTurn.png', import.meta.url).href);
  }
  for (const { key, url } of Object.values(walks)) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

export function createGaozhiWalker(scene, id, x, feetY, height) {
  const walk = walks[id];
  const sheet = scene.textures.get(walk.key);
  walk.frames.forEach(([cx, bottom], index) => {
    const frame = String(index);
    if (!sheet.has(frame)) {
      sheet.add(frame, 0, cx - walk.width / 2, bottom - walk.height, walk.width, walk.height);
    }
  });
  return scene.add.image(x, feetY, walk.key, String(walk.start))
    .setName(walk.key).setOrigin(0.5, 1).setScale(height / walk.height)
    .setData('gait', { walk, lastDistance: 0, phase: walk.start });
}

// Use cumulative distance along the path so a changing perspective or pause
// at the curtain never makes the boots keep cycling in place.
export function stepGaozhiWalker(sprite, distance) {
  const gait = sprite.getData('gait');
  const { walk, lastDistance } = gait;
  const stride = Math.max(1, sprite.displayHeight * walk.stride);
  gait.phase += (distance - lastDistance) * walk.frames.length / stride;
  gait.lastDistance = distance;
  const frame = String(Math.round(gait.phase) % walk.frames.length);
  if (frame !== sprite.frame.name) sprite.setFrame(frame);
}
