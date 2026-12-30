import Phaser from 'phaser';
import { mountHuoyiRider } from '../characters/HuoyiRider.js';
import { createChallengeRanks, preloadChallengeRanks } from '../characters/huoyiChallengeRanks.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { showSpeech } from '../ui/jinyangStory.js';
import { createParchmentPanel, PARCHMENT_INK, preloadParchment } from '../ui/parchment.js';
import { prepareTypewriterRows } from '../ui/typewriterRows.js';
import { createBlurredBackdrop } from '../utils/createBlurredBackdrop.js';
import { typeAdviceLine } from '../utils/typeAdviceLine.js';
import { horse, huoyiCommanders, preloadHuoyiRiders, prepareChaiShao } from './HuoyiFormation.js';
import { useHuoyiNavigation } from './HuoyiNavigation.js';
import { closeHuoyiGate } from './huoyiGate.js';
import { addJinyangNameplate, preloadJinyangNameplate } from './jinyangNameplate.js';
import { residenceFigures } from './yuanResidenceStage.js';
import { checkpoint, dialogueProgress, resumePoint } from '../progress.js';

const wall = 'huoyi-deploy-wall';
const clearing = 'huoyi-clearing';
const song = {
  key: 'huoyi-song-laosheng', url: new URL('../../assets/3/Songlaosheng.png', import.meta.url).href,
  bounds: [762, 295, 628, 1524],
};

const challenge = ['城中守軍何不出來一戰？', '莫非只敢作甕中之鱉？'];
const sortie = [
  '大丈夫生於天地之間，怎麼可能不敢打你等反賊！',
  '開城門，出兵列陣，背城死戰！',
  '把李淵反賊活捉回去邀功領賞！',
];
const defend = ['爾等想讓我出城跟那麼大軍打，當我是傻子呀，', '趕緊加固城池，死守霍邑。'];

function placeFigure(scene, { key, bounds }, x, feet, height) {
  const texture = scene.textures.get(key);
  if (!texture.has('figure')) texture.add('figure', 0, ...bounds);
  return scene.add.image(x, feet, key, 'figure').setOrigin(0.5, 1)
    .setScale(height / bounds[3]).setName(key);
}

// Feather the empty ground into the original illustration, keeping the painted
// foot soldiers for Li Yuan and removing only the original rider on that route.
function addGround(scene, holdCity) {
  const ground = scene.textures.get(clearing).getSourceImage();
  const left = holdCity ? 0 : 880;
  const top = 530;
  const key = clearing + '-' + left;
  if (!scene.textures.exists(key)) {
    const patch = scene.textures.createCanvas(key, ground.width - left, ground.height - top);
    const ctx = patch.getContext();
    ctx.drawImage(ground, -left, -top);
    ctx.globalCompositeOperation = 'destination-in';
    function feather(dx, dy) {
      const fade = ctx.createLinearGradient(0, 0, dx, dy);
      fade.addColorStop(0, 'transparent');
      fade.addColorStop(1, 'black');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, patch.width, patch.height);
    }
    feather(0, 65);
    if (left) feather(96, 0);
    patch.refresh();
  }
  const scale = scene.scale.width / ground.width;
  scene.add.image(left * scale, top * scale, key).setOrigin(0).setScale(scale);
}

function stageChallenge(scene, holdCity) {
  const scale = scene.scale.width / scene.textures.get(wall).getSourceImage().width;
  scene.add.image(0, 0, wall).setOrigin(0).setScale(scale);
  addGround(scene, holdCity);

  if (holdCity) {
    if (scene.lureCommander === huoyiCommanders.chaishao) prepareChaiShao(scene);
    const ranks = createChallengeRanks(scene);
    const leader = placeFigure(scene, scene.lureCommander, 348, 666, 222);
    const shadow = scene.add.ellipse(leader.x, leader.y - 3, 78, 12, 0x39220c, 0.33);
    const party = scene.add.container(0, 0, [ranks, shadow, leader]);
    return challenge.map(line => [leader, line, party]);
  }

  const commander = placeFigure(scene, song, 472, 262, 146);
  // The front face of the battlement occludes his boots.
  scene.add.image(0, 0, wall).setOrigin(0).setScale(scale).setCrop(719, 369, 86, 67);
  const mount = scene.textures.get(horse).getSourceImage();
  const yuan = mountHuoyiRider(scene, mount, 'yuan', residenceFigures.yuan.key, 790, 682, 304.5);
  addJinyangNameplate(scene, yuan, '李淵', { x: 58, y: 71 });
  addJinyangNameplate(scene, commander, '宋老生', { x: -51, y: 45 });

  // The foot soldiers are painted into the wall art. Anchor both calls between their helmets.
  const soldiers = scene.add.zone(638 * scale, 877 * scale, 218 * scale, 226 * scale)
    .setOrigin(0.5, 0).setName('huoyi-challenge-soldiers');
  return [...challenge.map(line => [soldiers, line]), ...sortie.map(line => [commander, line])];
}

// Defeat is an overlay. Resume the closed-gate sequence with its actual backdrop.
function closeGate(scene) {
  checkpoint(scene, { step: 'gate' });
  closeHuoyiGate(scene, () => {
    scene.scene.pause();
    scene.scene.launch('HuoyiOutcome', { deployment: 3 });
  });
}

function showDefense(scene, navigation, challenger, progress) {
  const { width, height } = scene.scale;
  // Fade to the empty gate so the challenger's boots do not show below the portrait.
  challenger.setVisible(false);
  const backdrop = createBlurredBackdrop(scene, width, height).setAlpha(0);
  challenger.setVisible(true);
  const shade = scene.add.rectangle(width / 2, height / 2, width, height, 0x21191c, 0.3);
  const portrait = placeFigure(scene, song, width / 2, 550, 480);
  const paper = createParchmentPanel(scene, width / 2 - 380, 497, 760, 129);
  const name = gameText(scene, width / 2, 532, '宋老生',
    gameTextStyle(24, { color: '#893729', padding: 3, resolution: 3 })).setOrigin(0.5);
  const group = scene.add.container(0, 0, [shade, portrait, paper, name]).setAlpha(0);
  scene.tweens.add({
    targets: [backdrop, group], alpha: 1, duration: 650, ease: 'Sine.easeInOut',
    onUpdate: () => {
      if (backdrop.blurEffect) backdrop.blurEffect.strength = backdrop.alpha;
    },
    onComplete: () => challenger.setVisible(false),
  });

  function reply(index) {
    progress.show(challenge.length + index);
    const line = defend[index];
    const rows = prepareTypewriterRows(scene, [line],
      gameTextStyle(27, { color: PARCHMENT_INK, resolution: 3, padding: 3 }));
    rows.centerAt(width / 2, 580);
    group.add(rows.labels);
    const finish = typeAdviceLine(scene, line, rows.reveal, undefined, index === 0 ? 650 : 0);
    navigation.advance = () => {
      if (finish()) return;
      if (index + 1 === defend.length) {
        navigation.advance = null;
        scene.scene.stop('HuoyiNavigation');
        scene.tweens.killTweensOf([backdrop, group]);
        challenger.setVisible(false);
        scene.tweens.add({
          targets: [backdrop, group], alpha: 0, duration: 480,
          onComplete: () => closeGate(scene),
        });
        return;
      }
      rows.labels.forEach(label => label.destroy());
      reply(index + 1);
    };
  }
  reply(Math.max(0, progress.index - challenge.length));
}

export default class HuoyiChallenge extends Phaser.Scene {
  constructor(previewDeployment) {
    super('HuoyiChallenge');
    this.previewDeployment = previewDeployment;
  }

  init(data) {
    this.deployment = data?.deployment ?? this.previewDeployment ?? 1;
    // Direct previews and older saves may have no formation data.
    this.lureCommander = huoyiCommanders[data?.positions?.lure] ?? huoyiCommanders.lee;
  }

  preload() {
    preloadParchment(this);
    const images = [
      { key: wall, url: new URL('../../assets/3/huoyi_deploy1:2.png', import.meta.url).href },
      { key: clearing, url: new URL('../../assets/3/huoyi-clearing.png', import.meta.url).href },
      song,
    ];
    if (this.deployment === 3) {
      images.push(this.lureCommander);
      preloadChallengeRanks(this);
    } else {
      preloadHuoyiRiders(this);
      preloadJinyangNameplate(this);
    }
    for (const { key, url } of images) {
      if (!this.textures.exists(key)) this.load.image(key, url);
    }
  }

  create() {
    const holdCity = this.deployment === 3;
    const turns = stageChallenge(this, holdCity);
    if (holdCity && resumePoint(this).step === 'gate') {
      turns[0][2].setVisible(false);
      closeGate(this);
      return;
    }
    const navigation = useHuoyiNavigation(this);
    const progress = dialogueProgress(this, turns.length + (holdCity ? defend.length : 0));
    const showTurn = index => {
      progress.show(index);
      const [speaker, line, party] = turns[index];
      const { bubble, finishTyping } = showSpeech(this, speaker, [line], [speaker]);
      navigation.advance = () => {
        if (finishTyping()) return;
        const last = index + 1 === turns.length;
        navigation.advance = null;
        if (last && !holdCity) {
          const camera = this.cameras.main;
          camera.once('camerafadeoutcomplete', () => this.scene.start('HuoyiSortie', this.sys.settings.data));
          camera.fadeOut(450);
          return;
        }
        this.tweens.killTweensOf(bubble);
        this.tweens.add({
          targets: bubble, alpha: 0, duration: 180,
          onComplete: () => {
            bubble.destroy();
            if (last) showDefense(this, navigation, party, progress);
            else showTurn(index + 1);
          },
        });
      };
    };
    this.cameras.main.once('camerafadeincomplete', () => {
      // Leave the space above the battlements free for Song's speech.
      if (import.meta.env.DEV && !holdCity) {
        const menu = document.getElementById('dev-section-preview');
        if (menu) {
          const { left, right } = menu.style;
          Object.assign(menu.style, { left: 'auto', right: '120px' });
          this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => Object.assign(menu.style, { left, right }));
        }
      }
      if (holdCity && progress.index >= turns.length) showDefense(this, navigation, turns[0][2], progress);
      else showTurn(progress.index);
    });
    this.cameras.main.fadeIn(520);
  }
}
