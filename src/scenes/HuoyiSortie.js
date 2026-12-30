import Phaser from 'phaser';
import { gameTextStyle } from '../ui/gameFont.js';
import { useHuoyiNavigation } from './HuoyiNavigation.js';

const field = 'huoyi-sortie-field';
const clearing = 'huoyi-sortie-clearing';
const road = 'huoyi-sortie-road';
const rider = 'huoyi-song-mounted';
const cloth = 'huoyi-banner-cloth';
const banner = 'huoyi-sui-banner';

// Both banners carry the same typeset character. Only cover the old lettering,
// leaving the original stitched hems, poles and flag silhouettes in place.
function addSuiBanners(scene, scale) {
  const { fontFamily, fontSize } = gameTextStyle(180);
  // Rasterise at each flag's display size to keep fine strokes antialiased.
  for (const [x, y, width] of [[599, 316, 36], [1437, 153, 63]]) {
    const key = banner + '-' + width;
    const w = Math.round(width * scale);
    if (!scene.textures.exists(key)) {
      const texture = scene.textures.createCanvas(key, w, w * 1.5);
      const ctx = texture.getContext();
      ctx.scale(w / 240, w / 240);
      ctx.filter = 'blur(' + w / 24 + 'px)';
      ctx.fillRect(15, 15, 210, 330);
      ctx.filter = 'none';
      ctx.globalCompositeOperation = 'source-in';
      ctx.drawImage(scene.textures.get(cloth).getSourceImage(), 119, 181, 117, 183, 0, 0, 240, 360);
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = fontSize + ' ' + fontFamily + ', serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.transform(1.04, 0.07, 0, 1.22, 120, 180);
      ctx.fillStyle = ctx.strokeStyle = '#ffe5a3';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 6;
      ctx.strokeText('隋', 0, 0);
      ctx.fillText('隋', 0, 0);
      texture.refresh();
    }
    scene.add.image((x - 64) * scale, y * scale, key);
  }
}

// Patch only the painted rider and his shadow. Keep the original ranks, flag
// lettering and stonework, including the first shield just beyond the horse.
function prepareRoad(scene) {
  if (scene.textures.exists(road)) return;
  const patch = scene.textures.createCanvas(road, 300, 270);
  const ctx = patch.getContext();
  ctx.translate(-720, -720);
  ctx.filter = 'blur(5px)';
  ctx.fill(new Path2D('M 747 837 L 809 815 L 829 772 L 865 737 L 898 737 L 901 801 L 938 812 L 934 924 L 1001 941 L 1001 976 L 750 976 Z'));
  ctx.filter = 'none';
  ctx.globalCompositeOperation = 'source-in';
  ctx.drawImage(scene.textures.get(clearing).getSourceImage(), 0, 0, 2048, 1152);
  patch.refresh();
}

export default class HuoyiSortie extends Phaser.Scene {
  constructor() {
    super('HuoyiSortie');
  }

  preload() {
    const images = [
      [field, new URL('../../assets/3/seg8.png', import.meta.url).href],
      [cloth, new URL('../../assets/3/huoyi-banner-cloth.png', import.meta.url).href],
      [clearing, new URL('../../assets/3/seg8-clearing.png', import.meta.url).href],
      [rider, new URL('../../assets/3/Songlaosheng-mounted.png', import.meta.url).href],
    ];
    for (const [key, url] of images) {
      if (!this.textures.exists(key)) this.load.image(key, url);
    }
  }

  create() {
    const background = this.textures.get(field);
    if (!background.has('view')) background.add('view', 0, 64, 0, 1920, 1080);
    const scale = this.scale.width / 1920;
    this.add.image(0, 0, field, 'view').setOrigin(0).setScale(scale);
    addSuiBanners(this, scale);
    prepareRoad(this);
    this.add.image((720 - 64) * scale, 720 * scale, road).setOrigin(0).setScale(scale);

    // Anchor the rearing horse between the rear hooves on the road ahead of both ranks.
    const x = 495;
    const feet = 671;
    this.add.ellipse(x + 12, feet - 3, 150, 19, 0x402915, 0.22);
    this.add.ellipse(x, feet - 2, 91, 10, 0x321e12, 0.23);
    this.add.image(x, feet, rider).setName(rider)
      .setOrigin(708 / 1303, 1191 / 1207).setScale(260 / 1180);

    const navigation = useHuoyiNavigation(this);
    let leaving = false;
    const charge = () => {
      if (leaving) return;
      leaving = true;
      navigation.advance = null;
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.stop('HuoyiNavigation');
        this.scene.start('HuoyiBattle', this.sys.settings.data);
      });
      this.cameras.main.fadeOut(450);
    };
    this.cameras.main.once('camerafadeincomplete', () => {
      navigation.advance = charge;
      this.time.delayedCall(2500, charge);
    });
    this.cameras.main.fadeIn(520);
  }
}
