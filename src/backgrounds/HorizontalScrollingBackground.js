import Phaser from 'phaser';

// Only this background moves; future characters, hitboxes and UI stay independent.
export default class HorizontalScrollingBackground extends Phaser.GameObjects.Container {
  constructor(scene, { textureKey, width, height, cropBottom = 0, speed = 48, duration = 30000 }) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.speed = speed; // Screen pixels per second, independent of source resolution.
    this.duration = duration;
    this.elapsed = 0;
    this.distance = 0;
    this.playing = true;
    this.complete = false;

    const source = scene.textures.get(textureKey).getSourceImage();
    const visibleHeight = Math.max(1, source.height - cropBottom);
    const scale = Math.max(width / source.width, height / visibleHeight);
    const displayWidth = source.width * scale;
    const featherWidth = Math.min(48, displayWidth * 0.05);
    const featherSourceWidth = featherWidth / scale;
    const loopKey = `${textureKey}-scroll-${cropBottom}`;
    if (!scene.textures.exists(loopKey)) {
      // Runtime copy only: keep the original image and bottom crop untouched.
      // Fade the incoming tile's left edge over the outgoing tile's right edge.
      const texture = scene.textures.createCanvas(loopKey, source.width, visibleHeight);
      const context = texture.getContext();
      context.drawImage(source, 0, 0, source.width, visibleHeight,
        0, 0, source.width, visibleHeight);
      const edge = context.createLinearGradient(0, 0, featherSourceWidth, 0);
      edge.addColorStop(0, 'rgba(255,255,255,0)');
      edge.addColorStop(1, 'rgba(255,255,255,1)');
      context.globalCompositeOperation = 'destination-in';
      context.fillStyle = edge;
      context.fillRect(0, 0, source.width, visibleHeight);
      context.globalCompositeOperation = 'source-over';
      texture.refresh();
    }

    this.stride = displayWidth - featherWidth;
    this.initialOffset = (displayWidth - width) / 2;
    // The preceding copy also fills the transparent edge at the left viewport.
    // Keep copies ordered left to right so each incoming edge blends on top.
    this.tiles = [-1, 0, 1].map(() => {
      const tile = scene.add.image(0, 0, loopKey).setOrigin(0).setScale(scale);
      this.add(tile);
      return tile;
    });
    this.placeTiles();
  }

  placeTiles() {
    const offset = (this.initialOffset + this.distance) % this.stride;
    this.tiles.forEach((tile, index) => {
      tile.x = (index - 1) * this.stride - offset;
    });
  }

  pause() {
    this.playing = false;
  }

  resume() {
    if (!this.complete) this.playing = true;
  }

  update(delta) {
    if (!this.playing || this.complete) return;
    const step = Math.min(Math.max(0, delta), this.duration - this.elapsed);
    this.elapsed += step;
    this.distance += this.speed * step / 1000;
    this.placeTiles();
    if (this.elapsed >= this.duration) {
      this.complete = true;
      this.playing = false;
      // Future battle logic can react without an automatic scene transition.
      this.emit('complete');
    }
  }
}
