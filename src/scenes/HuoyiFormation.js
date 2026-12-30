import Phaser from 'phaser';
import { armouredLee } from './huoyiRainCamp.js';
import { residenceFigures } from './yuanResidenceStage.js';
import { mountHuoyiRider } from '../characters/HuoyiRider.js';
import { useHuoyiNavigation } from './HuoyiNavigation.js';

const field = 'huoyi-formation';
export const horse = 'huoyi-front-horse';
export const jiancheng = {
  key: 'huoyi-jiancheng', url: new URL('../../assets/3/LiJiancheng.png', import.meta.url).href,
  bounds: [797, 210, 544, 1606],
};

const chaishao = {
  key: 'huoyi-chaishao', url: new URL('../../assets/3/柴紹.jpg', import.meta.url).href,
  bounds: [790, 355, 533, 1484],
};
export const huoyiCommanders = { yuan: residenceFigures.yuan, lee: armouredLee, jiancheng, chaishao };

// The JPEG's black backdrop is almost the same colour as the hat and boots.
// Trace the silhouette once, keeping the original coordinates for the saddle pose.
export function prepareChaiShao(scene) {
  const { key, bounds } = chaishao;
  const source = scene.textures.get(key).getSourceImage();
  if (source instanceof HTMLCanvasElement) return;
  const cutout = document.createElement('canvas');
  cutout.width = source.width;
  cutout.height = source.height;
  const ctx = cutout.getContext('2d');
  ctx.clip(new Path2D(`
    M 891 465 Q 912 351 971 365 Q 1034 374 1107 368
    Q 1176 359 1181 406 L 1194 472 Q 1286 503 1279 563
    L 1295 698 Q 1297 721 1275 730 Q 1326 783 1211 831
    Q 1171 914 1106 935 L 1135 950 Q 1233 977 1279 1140
    Q 1319 1178 1241 1171 L 1280 1302 Q 1321 1342 1272 1380
    L 1291 1430 L 1254 1458 L 1316 1719 Q 1289 1770 1284 1828
    L 1086 1830 L 1077 1726 L 1053 1726 L 1041 1830 L 845 1830
    Q 840 1778 815 1718 Q 839 1587 877 1454 L 856 1432 L 866 1391
    Q 794 1354 854 1295 L 877 1244 L 866 1211 Q 793 1221 846 1167
    L 828 1122 Q 843 1107 874 1104 Q 914 968 1005 955 L 1022 937
    Q 936 927 882 844 Q 761 814 813 743 Q 792 725 796 693
    L 815 571 Q 801 510 891 465 Z`));
  ctx.drawImage(source, 0, 0);
  scene.textures.remove(key);
  scene.textures.addCanvas(key, cutout).add('figure', 0, ...bounds);
}

export function preloadHuoyiRiders(scene) {
  const images = [
    { key: horse, url: new URL('../../assets/war/reinforcements.jpeg', import.meta.url).href },
    ...Object.values(huoyiCommanders),
  ];
  for (const { key, url } of images) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

export default class HuoyiFormation extends Phaser.Scene {
  constructor() {
    super('HuoyiFormation');
  }

  preload() {
    if (!this.textures.exists(field)) {
      this.load.image(field, new URL('../../assets/3/bg3.4.png', import.meta.url).href);
    }
    preloadHuoyiRiders(this);
  }

  create() {
    prepareChaiShao(this);
    // Match the framing of the four preceding illustrations.
    const texture = this.textures.get(field);
    if (!texture.has('view')) texture.add('view', 0, 64, 0, 1920, 1080);
    this.add.image(0, 0, field, 'view').setOrigin(0).setScale(this.scale.width / 1920);

    // The middle block's front rank spans x=396–880, with feet at y=671.
    // Anchor the four mounts by the front hooves, just ahead of that rank.
    const mount = this.textures.get(horse).getSourceImage();
    const riderScale = 1.5;
    mountHuoyiRider(this, mount, 'chaishao', chaishao.key, 852, 675, 180 * riderScale);
    mountHuoyiRider(this, mount, 'lee', armouredLee.key, 532, 685, 184 * riderScale);
    mountHuoyiRider(this, mount, 'jiancheng', jiancheng.key, 748, 685, 184 * riderScale);
    mountHuoyiRider(this, mount, 'yuan', residenceFigures.yuan.key, 640, 705, 203 * riderScale);
    const navigation = useHuoyiNavigation(this);
    const camera = this.cameras.main;
    camera.once('camerafadeincomplete', () => {
      navigation.advance = () => {
        navigation.advance = null;
        camera.once('camerafadeoutcomplete', () => this.scene.start('HuoyiCouncil', {}));
        camera.fadeOut(450);
      };
    });
    camera.fadeIn(520);
  }
}
