import Phaser from 'phaser';
import { makeWhiteBackgroundTransparent, inspectCharacterImage, makeNightMatchedCharacterTexture,
  makeInteriorCharacterTexture } from './campCharacterTextures.js';

const WIDTH = 1280;
const HEIGHT = 720;
export const SOLDIER_DISPLAY_SIZE = 390 * 0.58;
export const LEE_SIZE_RELATIVE_TO_TALLER_GUARD = 1.15;
export const LEE_MOVE_SPEED = 220;
export const WALK_FRAME_DURATION = 170;
export const WALK_FRAME_SIZE = 512;
export const WALK_FRAME_COUNT = 8;
export const WALK_VISIBLE_HEIGHT = 360;
export const WALK_FOOT_BASELINE = 450;

const LEE_WALK_SHEETS = {
  right: new URL('../../assets/Lee/night-walk/right.png', import.meta.url).href,
  left: new URL('../../assets/Lee/night-walk/left.png', import.meta.url).href,
  up: new URL('../../assets/Lee/night-walk/up.png', import.meta.url).href,
  down: new URL('../../assets/Lee/night-walk/down.png', import.meta.url).href,
};

export function preloadCampLeeAssets(scene) {
  if (!scene.textures.exists('camp-out-intro-lee-soldier')) {
    scene.load.image(
      'camp-out-intro-lee-soldier',
      new URL('../../assets/Lee/LeeNight.png', import.meta.url).href,
    );
  }
  if (!scene.textures.exists('camp-out-intro-lee-back')) {
    scene.load.image(
      'camp-out-intro-lee-back',
      new URL('../../assets/Lee/LeeBack.png', import.meta.url).href,
    );
  }
  if (!scene.textures.exists('camp-out-intro-lee-right')) {
    scene.load.image(
      'camp-out-intro-lee-right',
      new URL('../../assets/Lee/LeeRight.png', import.meta.url).href,
    );
  }
  if (!scene.textures.exists('camp-out-intro-lee-left')) {
    scene.load.image(
      'camp-out-intro-lee-left',
      new URL('../../assets/Lee/LeeLeft.png', import.meta.url).href,
    );
  }
  Object.entries(LEE_WALK_SHEETS).forEach(([direction, url]) => {
    const textureKey = `camp-out-intro-lee-${direction}-walk-sheet`;
    if (!scene.textures.exists(textureKey)) scene.load.image(textureKey, url);
  });
  if (!scene.textures.exists('camp-out-intro-yun-left')) {
    scene.load.image(
      'camp-out-intro-yun-left',
      new URL('../../assets/YunSoldier/leftNight.jpg', import.meta.url).href,
    );
  }
  if (!scene.textures.exists('camp-out-intro-yun-right')) {
    scene.load.image(
      'camp-out-intro-yun-right',
      new URL('../../assets/YunSoldier/rightNight.jpg', import.meta.url).href,
    );
  }
}

export function prepareCampLee(scene, { sizeMultiplier = 1, lightingReferenceKey = null } = {}) {
  makeWhiteBackgroundTransparent(scene, 'camp-out-intro-lee-back', 'camp-out-intro-lee-back-cutout');
  makeWhiteBackgroundTransparent(scene, 'camp-out-intro-lee-right', 'camp-out-intro-lee-right-cutout');
  makeWhiteBackgroundTransparent(scene, 'camp-out-intro-lee-left', 'camp-out-intro-lee-left-cutout');
  makeWhiteBackgroundTransparent(scene, 'camp-out-intro-yun-left', 'camp-out-intro-yun-left-cutout');
  makeWhiteBackgroundTransparent(scene, 'camp-out-intro-yun-right', 'camp-out-intro-yun-right-cutout');

  const leeNightSource = scene.textures.get('camp-out-intro-lee-soldier').getSourceImage();
  const leeNightMetrics = inspectCharacterImage(leeNightSource);
  const lightingReference = lightingReferenceKey
    ? scene.textures.get(lightingReferenceKey).getSourceImage() : null;
  // Compare visible silhouettes, not the transparent 2000px source canvases.
  // Keep the player's approved size adjustment separate from both guards.
  const guardVisibleHeights = ['left', 'right'].map((side) => {
    const source = scene.textures.get(`camp-out-intro-yun-${side}-cutout`).getSourceImage();
    const metrics = inspectCharacterImage(source);
    return SOLDIER_DISPLAY_SIZE * metrics.visibleHeight / metrics.height;
  });
  const targetVisibleLeeHeight = Math.max(...guardVisibleHeights)
    * LEE_SIZE_RELATIVE_TO_TALLER_GUARD * sizeMultiplier;
  const leeStaticScale = targetVisibleLeeHeight / leeNightMetrics.visibleHeight;
  const frontKey = lightingReference ? 'camp-interior-lee-front' : 'camp-out-intro-lee-soldier';
  if (lightingReference) {
    makeInteriorCharacterTexture(scene, 'camp-out-intro-lee-soldier', frontKey, lightingReference);
  }
  const appearances = {
    down: {
      textureKey: frontKey,
      displayWidth: leeNightMetrics.width * leeStaticScale,
      displayHeight: leeNightMetrics.height * leeStaticScale,
      originX: (leeNightMetrics.bounds.left + leeNightMetrics.bounds.right) / 2 / leeNightMetrics.width,
      originY: leeNightMetrics.bounds.bottom / leeNightMetrics.height,
    },
  };
  [
    { direction: 'up', sourceKey: 'camp-out-intro-lee-back-cutout', textureKey: 'camp-out-intro-lee-back-night' },
    { direction: 'right', sourceKey: 'camp-out-intro-lee-right-cutout', textureKey: 'camp-out-intro-lee-right-night' },
    { direction: 'left', sourceKey: 'camp-out-intro-lee-left-cutout', textureKey: 'camp-out-intro-lee-left-night' },
  ].forEach(({ direction, sourceKey, textureKey: nightKey }) => {
    const textureKey = lightingReference ? nightKey.replace(/-night$/, '-interior') : nightKey;
    const metrics = lightingReference
      ? makeInteriorCharacterTexture(scene, sourceKey, textureKey, lightingReference)
      : makeNightMatchedCharacterTexture(scene, sourceKey, textureKey, leeNightMetrics);
    const displayHeight = targetVisibleLeeHeight / (metrics.visibleHeight / metrics.height);
    appearances[direction] = {
      textureKey,
      displayWidth: metrics.width * displayHeight / metrics.height,
      displayHeight,
      originX: (metrics.bounds.left + metrics.bounds.right) / 2 / metrics.width,
      originY: metrics.bounds.bottom / metrics.height,
    };
  });
  Object.keys(LEE_WALK_SHEETS).forEach((direction) => {
    const sourceKey = `camp-out-intro-lee-${direction}-walk-sheet`;
    const textureKey = `${sourceKey}-${lightingReference ? 'interior' : 'night'}`;
    // Match brightness once per sheet; keep the approved RGBA poses and their
    // shared alignment. Never resize or recenter individual animation frames.
    if (lightingReference) {
      makeInteriorCharacterTexture(scene, sourceKey, textureKey, lightingReference, WALK_FRAME_SIZE);
    } else {
      makeNightMatchedCharacterTexture(scene, sourceKey, textureKey, leeNightMetrics);
    }
    const texture = scene.textures.get(textureKey);
    const displaySize = WALK_FRAME_SIZE * targetVisibleLeeHeight / WALK_VISIBLE_HEIGHT;
    appearances[direction].walkFrames = Array.from({ length: WALK_FRAME_COUNT }, (_, frame) => {
      if (!texture.has(frame)) {
        texture.add(frame, 0, (frame % 4) * WALK_FRAME_SIZE,
          Math.floor(frame / 4) * WALK_FRAME_SIZE, WALK_FRAME_SIZE, WALK_FRAME_SIZE);
      }
      return {
        textureKey,
        frame,
        displayWidth: displaySize,
        displayHeight: displaySize,
        originX: 0.5,
        originY: WALK_FOOT_BASELINE / WALK_FRAME_SIZE,
      };
    });
  });
  // All approved frames share this silhouette envelope. Ignore transparent
  // sheet padding when constraining movement, with no per-frame edge changes.
  const walkScale = targetVisibleLeeHeight / WALK_VISIBLE_HEIGHT;
  const movementBounds = {
    minX: (WALK_FRAME_SIZE / 2 - 185) * walkScale + 4,
    maxX: WIDTH - (327 - WALK_FRAME_SIZE / 2) * walkScale - 4,
    minY: (WALK_FOOT_BASELINE - 89) * walkScale + 2,
    maxY: HEIGHT - 2,
  };
  return { appearances, movementBounds, visibleHeight: targetVisibleLeeHeight };
}

// A scene-local walker using the same prepared frames and timing as the camp
// exterior. Position is always the character's visible feet, never canvas padding.
export default class CampLee {
  constructor(scene, { x, y, facing = 'right', bounds, obstacles = [],
    sizeMultiplier = 1, lightingReferenceKey = null }) {
    this.scene = scene;
    const setup = prepareCampLee(scene, { sizeMultiplier, lightingReferenceKey });
    this.appearances = setup.appearances;
    this.visibleHeight = setup.visibleHeight;
    this.bounds = bounds ?? setup.movementBounds;
    this.obstacles = obstacles;
    this.facing = facing;
    this.walking = false;
    this.elapsed = 0;
    this.frameIndex = 0;
    this.sprite = scene.add.image(x, y, this.appearances[facing].textureKey);
    this.applyAppearance(this.appearances[facing]);
    scene.input.keyboard.enabled = true;
    this.keys = scene.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      Object.values(this.keys).forEach((key) => scene.input.keyboard.removeKey(key, true, true));
      scene.input.keyboard.removeCapture(['W', 'A', 'S', 'D']);
    });
  }

  applyAppearance(appearance) {
    this.sprite.setTexture(appearance.textureKey, appearance.frame)
      .setOrigin(appearance.originX, appearance.originY)
      .setDisplaySize(appearance.displayWidth, appearance.displayHeight)
      .setDepth(1 + this.sprite.y / HEIGHT);
  }

  canStandAt(x, y) {
    return !this.obstacles.some((area) =>
      x > area.left && x < area.right && y > area.top && y < area.bottom);
  }

  update(delta) {
    let dx = Number(this.keys.right.isDown) - Number(this.keys.left.isDown);
    let dy = Number(this.keys.down.isDown) - Number(this.keys.up.isDown);
    const direction = this.keys.up.isDown ? 'up'
      : this.keys.down.isDown ? 'down'
        : this.keys.left.isDown ? 'left'
          : this.keys.right.isDown ? 'right' : null;
    if (direction && direction !== this.facing) {
      this.facing = direction;
      this.elapsed = 0;
      this.frameIndex = 0;
      this.applyAppearance(this.walking
        ? this.appearances[direction].walkFrames[0] : this.appearances[direction]);
    }
    if (dx === 0 && dy === 0) {
      this.stopWalking();
      return;
    }

    const step = LEE_MOVE_SPEED * Math.min(delta, 100) / 1000 / Math.hypot(dx, dy);
    dx *= step;
    dy *= step;
    const oldX = this.sprite.x;
    const oldY = this.sprite.y;
    const nextX = Phaser.Math.Clamp(oldX + dx, this.bounds.minX, this.bounds.maxX);
    if (this.canStandAt(nextX, oldY)) this.sprite.x = nextX;
    const nextY = Phaser.Math.Clamp(oldY + dy, this.bounds.minY, this.bounds.maxY);
    if (this.canStandAt(this.sprite.x, nextY)) this.sprite.y = nextY;
    this.sprite.setDepth(1 + this.sprite.y / HEIGHT);
    if (this.sprite.x === oldX && this.sprite.y === oldY) {
      this.stopWalking();
      return;
    }

    const frames = this.appearances[this.facing].walkFrames;
    if (!this.walking) {
      this.walking = true;
      this.elapsed = 0;
      this.frameIndex = 0;
      this.applyAppearance(frames[0]);
      return;
    }
    this.elapsed += delta;
    while (this.elapsed >= WALK_FRAME_DURATION) {
      this.elapsed -= WALK_FRAME_DURATION;
      this.frameIndex = (this.frameIndex + 1) % frames.length;
      this.applyAppearance(frames[this.frameIndex]);
    }
  }

  stopWalking() {
    if (!this.walking) return;
    this.walking = false;
    this.elapsed = 0;
    this.frameIndex = 0;
    this.applyAppearance(this.appearances[this.facing]);
  }
}
