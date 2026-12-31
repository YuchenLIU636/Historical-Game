import Phaser from 'phaser';
import { prepareTransition, whenPrepared } from '../loading.js';
import { makeWhiteBackgroundTransparent } from '../characters/campCharacterTextures.js';
import { huoyiCommanders, prepareChaiShao } from './HuoyiFormation.js';
import { beginHedongNarration, beginHedongAftermath } from './hedongNarration.js';
import { preloadHedongCouncil } from './HedongCouncil.js';
import { gameText, gameTextStyle } from '../ui/gameFont.js';
import { preloadParchment } from '../ui/parchment.js';
import { beginPortraitConversation, createConversationMurmurs } from '../ui/portraitConversation.js';

const RAMPART = 'guanzhong-rampart';
const HEDONG_MAP = 'hedong-map';
const AFTERMATH = 'hedong-aftermath';
const PLAQUE = 'liu-wenjing-sandalwood';
export const npc = {
  key: 'guanzhong-npc', url: new URL('../../assets/4/NPC.png', import.meta.url).href,
  bounds: [838, 358, 488, 1479],
};
const YUAN_BACK = 'guanzhong-yuan-back';
const yuanCommand = { key: 'guanzhong-yuan-command', bounds: [558, 238, 406, 1106] };
const figures = { ...huoyiCommanders, chai: huoyiCommanders.chaishao, sun: npc, wang: npc };
const names = { jiancheng: '李建成', yuan: '李淵', chai: '柴紹', sun: '孫華', wang: '王長諧' };

const orders = [
  { speaker: 'jiancheng', lines: [
    '此處與河東相距不過50里，屈突通精兵不少卻不敢出戰，',
    '大概是他的部下不願為他效命了，',
    '但他受命於代王楊侑的軍令，不敢不出兵攻打我軍。',
  ] },
  { speaker: 'yuan', lines: [
    '若真是如此，則只有兩種可能。孫華、王長諧',
    '先行渡過黃河紮營，如果屈突通親自渡河攻打你們，我們大軍',
    '會趁河東城內空虛立刻發動進攻拿下此城；若他選擇不出城，',
    '那你們就將他們渡河的橋拆毀，讓他無法回援長安。',
  ] },
  { speaker: 'wang', lines: ['是！我們現在就出發！'] },
];

// The officers face Li Yuan across an open semicircle, seen from behind him.
const positions = [
  { id: 'chai', x: 745, feet: 497, height: 222, badge: true },
  { id: 'jiancheng', x: 450, feet: 503, height: 233 },
  { id: 'sun', x: 908, feet: 525, height: 231, badge: true },
  { id: 'lee', x: 279, feet: 567, height: 258 },
  { id: 'wang', x: 1066, feet: 575, height: 248, badge: true },
  { id: 'yuan', x: 590, feet: 678, height: 318 },
];

function preloadAftermath(scene) {
  preloadParchment(scene);
  if (!scene.textures.exists(AFTERMATH)) {
    scene.load.image(AFTERMATH, new URL('../../assets/4/bg.4.12.2-wide.webp', import.meta.url).href);
  }
}

function preloadHedongMap(scene) {
  preloadParchment(scene);
  if (!scene.textures.exists(HEDONG_MAP)) {
    scene.load.image(HEDONG_MAP, new URL('../../assets/4/bg.4.12.1-wide.webp', import.meta.url).href);
  }
}

export function preloadLevel4(scene) {
  preloadParchment(scene);
  for (const { key, url } of [
    { key: RAMPART, url: new URL('../../assets/4/bg4.11.png', import.meta.url).href },
    { key: PLAQUE, url: new URL('../../assets/ui/liu-wenjing-sandalwood.png', import.meta.url).href },
    { key: YUAN_BACK, url: new URL('../../assets/2/LeeYuan/YuanBack.png', import.meta.url).href },
    npc,
    ...Object.values(huoyiCommanders),
  ]) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

function placeFigure(scene, { key, bounds }, x, feet, height) {
  const texture = scene.textures.get(key);
  if (!texture.has('figure')) texture.add('figure', 0, ...bounds);
  return scene.add.image(x, feet, key, 'figure').setOrigin(0.5, 1).setScale(height / bounds[3]);
}

function createPortrait(scene, id) {
  const { height } = scene.scale;
  return placeFigure(scene, figures[id], 249, height, height * 0.60).setName('guanzhong-portrait-' + id);
}

function officerBadge(scene, actor, name) {
  // Reuse the unlettered caps and wood grain of the chapter-two sandalwood plaque.
  const key = 'guanzhong-plaque-' + name.length;
  const height = 126 + 56 * name.length;
  if (!scene.textures.exists(key)) {
    const source = scene.textures.get(PLAQUE).getSourceImage();
    const texture = scene.textures.createCanvas(key, source.width, height);
    const ctx = texture.getContext();
    ctx.drawImage(source, 0, 0, source.width, 60, 0, 0, source.width, 60);
    ctx.drawImage(source, 0, 60, source.width, 10, 0, 60, source.width, height - 120);
    ctx.drawImage(source, 0, source.height - 60, source.width, 60, 0, height - 60, source.width, 60);
    texture.refresh();
  }
  const bounds = actor.getBounds();
  const badge = scene.add.container(bounds.left - 33, bounds.top + 18 + height / 4)
    .setName('guanzhong-badge-' + name);
  badge.add(scene.add.image(0, 0, key).setScale(0.5));
  const style = gameTextStyle(22, { color: '#ffdfac', padding: 2, resolution: 3 });
  Array.from(name).forEach((letter, index) => {
    const y = (index - (name.length - 1) / 2) * 28;
    badge.add(gameText(scene, 0, y, letter, style).setOrigin(0.5));
  });
  return badge;
}

function dissolveTo(scene, key) {
  const next = scene.scene.get(key);
  whenPrepared(scene, () => scene.scene.transition({
    target: key, moveAbove: true, duration: 800,
    onUpdate: progress => next.cameras.main.setAlpha(Phaser.Math.Easing.Sine.InOut(progress)),
  }));
}

export default class Level4 extends Phaser.Scene {
  constructor() {
    super('Level4');
  }

  preload() {
    preloadLevel4(this);
  }

  create() {
    prepareTransition(this, preloadHedongMap);
    prepareChaiShao(this);
    const { width, height } = this.scale;
    const wall = this.add.image(width / 2, height / 2, RAMPART);
    wall.setScale(Math.max(width / wall.width, height / wall.height));
    const stage = this.add.container(0, 0, [wall]).setName('guanzhong-stage');
    makeWhiteBackgroundTransparent(this, YUAN_BACK, yuanCommand.key, { cleanWhiteFringe: true });
    for (const { id, x, feet, height: size, badge } of positions) {
      const figure = id === 'yuan' ? yuanCommand : figures[id];
      const actor = placeFigure(this, figure, x, feet, size).setName('guanzhong-' + id).setTint(0xfff5e9);
      const shadow = this.add.ellipse(x + 4, feet - 2, actor.displayWidth * 0.9, 11, 0x482a19, 0.32);
      stage.add([shadow, actor]);
      if (badge) stage.add(officerBadge(this, actor, names[id]));
    }
    const murmurs = createConversationMurmurs(this, [[stage.getByName('guanzhong-yuan'), -18]]);
    stage.add(murmurs);
    const startDialogue = () => beginPortraitConversation(this, {
      stage, murmurs, pages: orders, speakerNames: names, createPortrait,
      onFinished: () => dissolveTo(this, 'HedongMap'),
    });
    if (this.sys.isTransitionIn()) {
      this.cameras.main.setAlpha(0);
      this.events.once(Phaser.Scenes.Events.TRANSITION_COMPLETE, startDialogue);
    } else {
      startDialogue();
    }
  }
}

function showMap(scene, key, narrate) {
  const { width, height } = scene.scale;
  const map = scene.add.image(width / 2, height / 2, key);
  map.setScale(Math.max(width / map.width, height / map.height));
  if (scene.sys.isTransitionIn()) {
    scene.cameras.main.setAlpha(0);
    scene.events.once(Phaser.Scenes.Events.TRANSITION_COMPLETE, narrate);
  } else {
    narrate();
  }
}

export class HedongMap extends Phaser.Scene {
  constructor() {
    super('HedongMap');
  }

  preload() {
    preloadHedongMap(this);
  }

  create() {
    prepareTransition(this, preloadAftermath);
    showMap(this, HEDONG_MAP, () => {
      beginHedongNarration(this, () => dissolveTo(this, 'HedongAftermath'));
    });
  }
}

export class HedongAftermath extends Phaser.Scene {
  constructor() {
    super('HedongAftermath');
  }

  preload() {
    preloadAftermath(this);
  }

  create() {
    prepareTransition(this, preloadHedongCouncil);
    showMap(this, AFTERMATH, () => {
      beginHedongAftermath(this, () => dissolveTo(this, 'HedongCouncil'));
    });
  }
}
