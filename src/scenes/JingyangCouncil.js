import Phaser from 'phaser';
import { huoyiCommanders, prepareChaiShao } from './HuoyiFormation.js';
import { map, markPalace, preloadJingyang, princess } from './JingyangMarch.js';
import { playJinyangDialogue } from '../ui/jinyangStory.js';
import { beginJingyangOrders } from './jingyangOrders.js';
import { addJinyangNameplate, preloadJinyangNameplate } from './jinyangNameplate.js';
import { resumePoint } from '../progress.js';

const tent = 'hedong-command-tent';
const scrollSource = 'huoyi-map';

const conversation = [
  ['lee', ['姐，好久不見！', '最新的關中局勢如何？']],
  ['pingyang', ['現在我們唐軍在關中', '名聲大震，每日都有', '前來歸附的民眾。']],
  ['lee', ['是的，其中還有不少門客、', '武將投靠入我門下，']],
  ['lee', ['最近來投靠的房玄齡', '我覺得是個可堪重任的大才。']],
  ['chaishao', ['合軍後，我們的兵力', '已經擴大到了九萬，']],
  ['chaishao', ['其中有一萬是平陽公主', '所統領，在民間被稱為', '「娘子軍」。']],
  ['pingyang', ['長安周圍大多的城縣', '都已歸附，僅有西面的', '盩厔和司竹還未攻破。']],
  ['pingyang', ['據情報，長安城內的', '左武衛大將軍衛玄臥病在床，']],
  ['pingyang', ['屈突通被圍困於河東，', '隋廷在長安城內無可用大將。']],
];

function showTent(scene) {
  const key = 'jingyang-tent';
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, 1280, 720);
    const ctx = texture.getContext();
    ctx.filter = 'blur(3px)';
    ctx.drawImage(scene.textures.get(tent).getSourceImage(), -12, -7, 1304, 734);
    ctx.filter = 'none';
    const shade = ctx.createLinearGradient(0, 0, 0, 720);
    shade.addColorStop(0, 'rgba(42, 20, 12, 0.45)');
    shade.addColorStop(1, 'rgba(42, 20, 12, 0.15)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 1280, 720);
    texture.refresh();
  }
  scene.add.image(640, 360, key);
}

function makeRoller(scene) {
  const key = 'jingyang-roller';
  if (!scene.textures.exists(key)) {
    // Trace just the painted spindle and wound paper on the Huoyi scroll.
    const texture = scene.textures.createCanvas(key, 124, 941);
    const ctx = texture.getContext();
    ctx.clip(new Path2D(`
      M46 29 L46 18 Q65 -4 90 18 L89 29 Q108 33 118 44
      Q96 297 104 603 Q106 777 118 899 Q115 908 90 913
      L88 926 Q67 941 46 926 L45 913 Q17 910 15 898
      Q34 712 32 495 Q42 188 20 44 Q27 34 46 29 Z`));
    ctx.drawImage(scene.textures.get(scrollSource).getSourceImage(), 0, 0);
    texture.refresh();
  }
  return scene.add.image(0, 0, key).setOrigin(68 / 124, 0.5);
}

function createMapScroll(scene) {
  const cx = 674, cy = 352;
  const sheet = scene.add.image(0, 0, map.key);
  const scale = 748 / sheet.width;
  sheet.setScale(scale);
  const { displayWidth: width, displayHeight: height } = sheet;
  const shadow = scene.add.rectangle(0, 10, width, height, 0x251008, 0.36);
  const palace = scene.add.container(-width / 2, -height / 2, markPalace(scene)).setScale(width / 1280);
  const left = makeRoller(scene).setScale(scale * 1.08);
  const right = makeRoller(scene).setScale(scale * 1.08).setFlipX(true);
  const scroll = scene.add.container(cx, cy, [shadow, sheet, palace, left, right]).setName('jingyang-scroll');

  // Uncover the original map from its centre without stretching any city or road.
  return progress => {
    const half = Math.round(25 + (width / 2 - 25) * progress);
    const halfSource = Math.round(half / scale);
    sheet.setCrop(sheet.width / 2 - halfSource, 0, 2 * halfSource, sheet.height);
    shadow.displayWidth = 2 * half;
    left.x = -half;
    right.x = half;
    palace.setAlpha(Phaser.Math.Clamp((half - 90) / 24, 0, 1));
    scroll.y = cy - 10 * (1 - progress);
  };
}

function stand(scene, id, figure, x, feet, height) {
  const texture = scene.textures.get(figure.key);
  if (!texture.has('figure')) texture.add('figure', 0, ...figure.bounds);
  const scale = height / figure.bounds[3];
  scene.add.ellipse(x, feet - 2, figure.bounds[2] * scale, 15, 0x301609, 0.35);
  return scene.add.image(x, feet, figure.key, 'figure').setName('jingyang-' + id)
    .setOrigin(0.5, 1).setScale(scale).setTint(0xfff3e2);
}

export default class JingyangCouncil extends Phaser.Scene {
  constructor(enterPreview) {
    super('JingyangCouncil');
    this.enterPreview = enterPreview;
  }

  startOrders() {
    beginJingyangOrders(this);
  }

  preload() {
    preloadJingyang(this);
    preloadJinyangNameplate(this);
    if (!this.textures.exists(tent)) this.load.image(tent, new URL('../../assets/4/bg.4.13.png', import.meta.url).href);
    if (!this.textures.exists(scrollSource)) this.load.image(scrollSource, new URL('../../assets/3/disscussMap.png', import.meta.url).href);
  }

  create() {
    prepareChaiShao(this);
    showTent(this);
    const unroll = createMapScroll(this);
    unroll(0);
    const actors = {
      chaishao: stand(this, 'chaishao', huoyiCommanders.chaishao, 92, 602, 332),
      pingyang: stand(this, 'pingyang', princess, 224, 631, 361),
      lee: stand(this, 'lee', huoyiCommanders.lee, 1151, 605, 381),
    };
    // Keep Chai Shao's short plaque in the gap between the two headdresses.
    addJinyangNameplate(this, actors.chaishao, '柴紹', { x: 67, y: 36 }).setScale(0.9);
    addJinyangNameplate(this, actors.pingyang, '平陽公主', { x: 76, y: 76 });
    addJinyangNameplate(this, actors.lee, '李世民', { x: 94, y: 111 });
    if (resumePoint(this).step === 'orders') {
      unroll(1);
      this.startOrders();
      this.cameras.main.fadeIn(300);
      return;
    }
    if (import.meta.env.DEV && this.enterPreview) {
      unroll(1);
      this.enterPreview(this);
      this.enterPreview = null;
      this.cameras.main.fadeIn(300);
      return;
    }
    const turns = conversation.map(([id, lines]) => [actors[id], lines]);
    const finish = () => {
      const bubble = this.children.getByName('jinyang-dialogue');
      this.tweens.killTweensOf(bubble);
      this.tweens.add({
        targets: bubble, alpha: 0, duration: 200,
        onComplete: () => {
          bubble.destroy();
          this.startOrders();
        },
      });
    };
    this.cameras.main.fadeIn(480);
    this.tweens.addCounter({
      from: 0, to: 1, delay: 300, duration: 1150, ease: 'Sine.easeInOut',
      onUpdate: tween => unroll(tween.getValue()),
      onComplete: () => playJinyangDialogue(this, turns, finish, {
        paddingX: 28, paddingY: 19,
        // The two characters in 盩厔 are absent from both bundled calligraphy faces.
        fallbackFont: '"Kaiti TC", STKaiti, KaiTi, "Songti TC", serif',
      }),
    });
  }
}
