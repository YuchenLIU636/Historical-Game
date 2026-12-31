import Phaser from 'phaser';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { showSpeech } from '../ui/jinyangStory.js';
import { createParchmentPanel, PARCHMENT_INK, preloadParchment } from '../ui/parchment.js';
import { huoyiCommanders, prepareChaiShao } from './HuoyiFormation.js';
import { dissolveToScene } from '../utils/dissolveToScene.js';
import { preloadChanganApproach } from './YanmenMap.js';

const victory = 'huoyi-occupied-city';
const clearing = 'huoyi-rampart-clearing';
const wallFigureScale = 1.5;
const wallParty = [
  { id: 'lee', x: 585, feet: 640, height: 158 },
  { id: 'jiancheng', x: 774, feet: 640, height: 151 },
  { id: 'chaishao', x: 868, feet: 640, height: 154 },
  { id: 'yuan', x: 680, feet: 649, height: 166 },
];

// Restrict the repair to the painted figures, preserving the original flags,
// mountains and foreground battlements in the 1920 × 1080 chapter framing.
function showRampart(scene) {
  const scale = scene.scale.width / 1920;
  const texture = scene.textures.get(victory);
  if (!texture.has('view')) texture.add('view', 0, 64, 0, 1920, 1080);
  scene.add.image(0, 0, victory, 'view').setOrigin(0).setScale(scale);

  const key = 'huoyi-empty-walkway';
  const left = 914, top = 758;
  if (!scene.textures.exists(key)) {
    const patch = scene.textures.createCanvas(key, 460, 254);
    const ctx = patch.getContext();
    ctx.translate(-left, -top);
    ctx.filter = 'blur(4px)';
    for (const x of [985, 1080, 1184, 1291]) {
      ctx.fillRect(x - 28, 783, 56, 62);
      ctx.fillRect(x - 41, 827, 82, 158);
    }
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(scene.textures.get(clearing).getSourceImage(), 0, 0, 2048, 1152);
    patch.refresh();
  }
  scene.add.image((left - 64) * scale, top * scale, key).setOrigin(0).setScale(scale);
}

// Downsample the full-size portraits once so the small faces and armour don't
// alias when WebGL draws them at about one tenth of their original height.
function placeCommander(scene, { id, x, feet, height }) {
  const { key, bounds } = huoyiCommanders[id];
  const portrait = 'huoyi-wall-' + id;
  const width = Math.round(height * bounds[2] / bounds[3]);
  if (!scene.textures.exists(portrait)) {
    const surface = scene.textures.createCanvas(portrait, width * wallFigureScale * 2, height * wallFigureScale * 2);
    const ctx = surface.getContext();
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(scene.textures.get(key).getSourceImage(), ...bounds, 0, 0, surface.width, surface.height);
    surface.refresh();
  }
  scene.add.ellipse(x + 5, feet - 2, height * wallFigureScale * 0.34, 8, 0x412817, 0.3);
  return scene.add.image(x, feet, portrait).setName(portrait)
    .setOrigin(0.5, 1).setScale(0.5).setTint(0xfff5e9);
}

export default class HuoyiOutcome extends Phaser.Scene {
  constructor(previewDeployment) {
    super('HuoyiOutcome');
    this.previewDeployment = previewDeployment;
  }

  init(data) {
    this.deployment = data?.deployment ?? this.previewDeployment;
    this.positions = data?.positions;
  }

  preload() {
    if (this.deployment === 3) {
      preloadParchment(this);
      return;
    }
    preloadChanganApproach(this);
    preloadParchment(this);
    const images = [
      ...Object.values(huoyiCommanders),
      { key: victory, url: new URL('../../assets/3/seg10end.png', import.meta.url).href },
      { key: clearing, url: new URL('../../assets/3/seg10end-clearing.png', import.meta.url).href },
    ];
    for (const { key, url } of images) {
      if (!this.textures.exists(key)) this.load.image(key, url);
    }
  }

  create() {
    if (this.deployment === 3) {
      this.showDefeat();
      return;
    }
    prepareChaiShao(this);
    showRampart(this);
    const actors = {};
    for (const spot of wallParty) {
      actors[spot.id] = placeCommander(this, spot);
    }
    this.cameras.main.once('camerafadeincomplete', () => {
      showSpeech(this, actors.yuan, ['趁勝進攻河東！', '爭取一舉入長安。'], Object.values(actors), {
        onComplete: bubble => this.tweens.add({
          targets: bubble, alpha: 0, delay: 1500, duration: 320, ease: 'Sine.easeInOut',
          onComplete: () => dissolveToScene(this, 'ChanganApproach'),
        }),
      });
    });
    this.cameras.main.fadeIn(620);
  }

  showDefeat() {
    // The closed gate remains visible in the paused scene below the message.
    const shade = this.add.rectangle(640, 360, 1280, 720, 0x170e0a, 0.28);
    const panel = createParchmentPanel(this, 286, 500, 708, 191);
    const row = (y, message, size, color = PARCHMENT_INK) =>
      gameText(this, 640, y, message, gameTextStyle(size, { color, padding: 3 })).setOrigin(0.5);
    const plate = createParchmentPanel(this, -110, -26, 220, 52).setTint(0x932e21);
    const caption = gameText(this, 0, 0, '點擊重新部署', gameTextStyle(24, {
      // Phaser's Canvas fallback leaves the parchment untinted.
      color: this.game.renderer.type === Phaser.WEBGL ? '#ffedc5' : PARCHMENT_INK, padding: 3,
    })).setOrigin(0.5);
    const retry = this.add.container(640, 644, [plate, caption])
      .setName('huoyi-redeploy').setSize(220, 52).setInteractive({ useHandCursor: true });
    retry.on('pointerover', () => plate.setTint(0xb64329));
    retry.on('pointerout', () => plate.setTint(0x932e21));
    retry.once('pointerdown', () => {
      retry.disableInteractive().setScale(0.96);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.stop('HuoyiChallenge');
        this.scene.start('HuoyiMap');
      });
      this.cameras.main.fadeOut(540);
    });
    const items = [shade, panel,
      row(541, '攻佔霍邑失敗', 34, '#872e1e'),
      row(587, '宋老生閉城不出，為關中爭取了時間。', 25),
      retry,
    ];
    this.tweens.add({ targets: items, alpha: { from: 0, to: 1 }, duration: 420 });
  }
}
