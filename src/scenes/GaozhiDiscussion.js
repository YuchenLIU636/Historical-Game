import Phaser from 'phaser';
import { dialogueProgress } from '../progress.js';
import { createGaozhiWalker, preloadGaozhiWalk, showTurn, stepGaozhiWalker } from '../characters/gaozhiWalk.js';
import { showNextArrow, showSpeech } from '../ui/jinyangStory.js';
import { preloadParchment } from '../ui/parchment.js';

const artwork = {
  'gaozhi-outside': new URL('../../assets/5/bg.5.2.png', import.meta.url).href,
  'gaozhi-discussion': new URL('../../assets/5/GaozhiDiscussion.png', import.meta.url).href,
};

// Each row is aligned at the boots. The command gesture extends well left of Liu's body.
const officers = {
  yin: {
    height: 302, centres: [225, 609, 1019], top: 23, frameHeight: 578,
    route: [300, 470, 328, 512, 358, 551, 430, 605],
  },
  liu: {
    height: 296, centres: [234, 625, 1039], top: 642, frameHeight: 593,
    route: [430, 537, 518, 568, 616, 586, 715, 596],
  },
};

const turns = [
  ['yin', 1, ['秦王現在身體不好，', '這是擔心你能力不足，', '才說不許我們進攻。']],
  ['liu', 1, ['我認為大王說的並不無道理，', '敵方遠道而來，', '糧草運輸困難，']],
  ['liu', 1, ['持久疲敵的作戰策略', '應該沒有問題。']],
  ['liu', 0, ['軍令已下，', '我們還是別主動出擊了吧。']],
  ['yin', 1, ['我軍統帥生病，', '我擔心敵軍若知道此狀況，', '必定會輕視我們。']],
  ['yin', 2, ['不如我們出兵展示軍威', '以震懾他們。']],
  ['liu', 2, ['有道理，傳軍令，', '讓大軍在高墌西南列陣', '以威懾薛舉的西秦軍隊。']],
];

export function preloadDiscussionArt(scene) {
  for (const [key, url] of Object.entries(artwork)) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

function setPose(actor, id, pose) {
  const { height, centres, top, frameHeight } = officers[id];
  const sheet = actor.scene.textures.get('gaozhi-discussion');
  const name = id + pose;
  if (!sheet.has(name)) sheet.add(name, 0, centres[pose] - 210, top, 420, frameHeight);
  actor.setTexture(sheet.key, name).setScale(height / frameHeight);
}

function walkFromTent(scene, id, done, arrived) {
  const { height, route } = officers[id];
  const path = new Phaser.Curves.Spline(route);
  const length = path.getLength();
  const startHeight = id === 'yin' ? 228 : 266;
  const shadow = scene.add.ellipse(route[0], route[1], 114, 14, 0x160d11, 0.43);
  const actor = createGaozhiWalker(scene, id, route[0], route[1], startHeight);
  // Warm light from the entrance and brazier, cooler shadows towards the road.
  if (id === 'yin') actor.setTint(0xd1b9af, 0xffd3a4, 0xa59594, 0xd4ad8d);
  else actor.setTint(0xf5c9a0, 0xb1abba, 0xb29284, 0x91889a);
  const stand = () => {
    actor.setName('outside-' + id);
    setPose(actor, id, 0);
    done();
  };
  if (arrived) {
    const [x, y] = route.slice(-2);
    actor.setPosition(x, y);
    shadow.setPosition(x, y - 3);
    stand();
    return actor;
  }
  scene.tweens.addCounter({
    from: 0, to: 1, duration: length / 0.178, delay: id === 'yin' ? 285 : 0,
    onUpdate: tween => {
      const t = tween.getValue();
      const point = path.getPointAt(t);
      const size = Phaser.Math.Linear(startHeight, height, t);
      actor.setPosition(point.x, point.y).setScale(size / actor.height);
      stepGaozhiWalker(actor, length * t);
      shadow.setPosition(point.x, point.y - 3).setScale(size / height);
    },
    onComplete: () => {
      if (id === 'yin') return stand();
      // Liu walked out first. Turn back towards Yin before they speak.
      showTurn(scene, actor, id, 1, height);
      scene.time.delayedCall(140, () => showTurn(scene, actor, id, 0, height));
      scene.time.delayedCall(290, stand);
    },
  });
  return actor;
}

function discuss(scene, actors, progress) {
  let index = progress.index;
  let speech;
  const next = showNextArrow(scene, advance, { persistent: true });
  function speak() {
    progress.show(index);
    const [speaker, pose, lines] = turns[index];
    const actor = actors[speaker];
    for (const [id, person] of Object.entries(actors)) {
      setPose(person, id, id === speaker ? pose : 0);
    }
    speech = showSpeech(scene, actor, lines, Object.values(actors), {
      fontSize: 24, paddingX: 30, paddingY: 18,
      fallbackFont: '"Kaiti TC", STKaiti, KaiTi, "Songti TC", "PingFang TC", serif',
      onComplete: () => {
        if (index === turns.length - 1) next.destroy();
      },
    });
  }
  function advance() {
    if (!speech || speech.finishTyping() || index === turns.length - 1) return;
    const { bubble } = speech;
    speech = null;
    scene.tweens.killTweensOf(bubble);
    scene.tweens.add({
      targets: bubble, alpha: 0, duration: 175, ease: 'Sine.easeIn',
      onComplete: () => {
        bubble.destroy();
        index++;
        speak();
      },
    });
  }
  speak();
}

export default class GaozhiDiscussion extends Phaser.Scene {
  constructor() {
    super('GaozhiDiscussion');
  }

  preload() {
    preloadParchment(this);
    preloadGaozhiWalk(this);
    preloadDiscussionArt(this);
  }

  create() {
    // Bring the walkers in with the scenery during the dissolve.
    if (this.sys.isTransitionIn()) this.cameras.main.setAlpha(0);
    const outside = this.textures.get('gaozhi-outside');
    if (!outside.has('view')) outside.add('view', 0, 64, 0, 1920, 1080);
    this.add.image(0, 0, outside.key, 'view').setOrigin(0).setScale(this.scale.width / 1920);

    const progress = dialogueProgress(this, turns.length);
    let arrived = 0;
    const ready = () => {
      if (++arrived === 2) this.time.delayedCall(270, () => discuss(this, actors, progress));
    };
    const actors = {
      liu: walkFromTent(this, 'liu', ready, progress.resuming),
      yin: walkFromTent(this, 'yin', ready, progress.resuming),
    };
  }
}
