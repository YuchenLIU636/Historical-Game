import { purplePrince, recliningPrince, seatPrince } from '../characters/gaozhiPrince.js';
import { checkpoint, dialogueProgress, resumePoint } from '../progress.js';
import { preloadGaozhiWalk } from '../characters/gaozhiWalk.js';
import { showNextArrow, showSpeech } from '../ui/jinyangStory.js';
import { leaveGaozhiTent } from './gaozhiDeparture.js';

const artwork = [
  { key: 'gaozhi-tent', url: new URL('../../assets/5/bg.5.1.png', import.meta.url).href },
  { key: 'gaozhi-salute', url: new URL('../../assets/5/GaozhiSalute.png', import.meta.url).href },
  { key: 'camp-out-intro-background', url: new URL('../../assets/backgrounds/YunCampOut.jpg', import.meta.url).href },
  purplePrince,
  recliningPrince,
];

const officers = [
  { id: 'liu', x: 911, feet: 556, height: 303, frame: [142, 218, 323, 927] },
  { id: 'yin', x: 684, feet: 609, height: 326, frame: [762, 227, 347, 919] },
];
const orders = [
  { lines: ['薛舉遠道而來，', '孤軍深入利在急戰，', '現在難與爭鋒。'] },
  { lines: ['我們與他打持久戰，', '拖到他們糧草耗盡，', '士卒疲憊，便能破之。'] },
  { reply: true, lines: ['是！'] },
  { lines: ['若他來挑戰，萬萬不可應戰。', '等我病好，自帶領諸位破之！'] },
  { reply: true, lines: ['謹遵大王軍令！'] },
  { lines: ['好！一定不可冒進，', '下去吧。'] },
];

export function preloadGaozhiTent(scene) {
  preloadGaozhiWalk(scene);
  for (const { key, url } of artwork) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

function standAtBed(scene, stage, officer) {
  const { id, x, feet, height, frame } = officer;
  const sheet = scene.textures.get('gaozhi-salute');
  if (!sheet.has(id)) sheet.add(id, 0, ...frame);
  const actor = scene.add.image(x, feet, sheet.key, id).setOrigin(0.5, 1)
    .setName('gaozhi-' + id).setScale(height / frame[3]).setTint(0xffedd6);
  const shadow = scene.add.ellipse(x + 5, feet - 3, actor.displayWidth * 0.98, 14, 0x241310, 0.35);
  stage.add([shadow, actor]);
  return { ...officer, actor, shadow };
}

function giveOrders(scene, prince, listeners, onLeave) {
  checkpoint(scene, { step: 'tent' });
  const progress = dialogueProgress(scene, orders.length);
  let index = progress.index;
  let speeches;
  let restTimer;
  const arrow = showNextArrow(scene, advance, { persistent: true });

  function speak() {
    progress.show(index);
    const { reply, lines } = orders[index];
    const speakers = reply ? listeners.map(person => person.actor) : [prince.head];
    if (reply) {
      scene.tweens.add({
        targets: speakers, angle: -2.5, duration: 280, hold: 250, yoyo: true, ease: 'Sine.easeInOut',
      });
    }
    speeches = speakers.map(speaker => showSpeech(scene, speaker, lines, speakers, {
      fontSize: reply ? 21 : 24, paddingX: reply ? 24 : 32, paddingY: 19,
      onComplete: () => {
        if (index === orders.length - 1) restTimer = scene.time.delayedCall(1500, advance);
      },
    }));
  }

  function advance() {
    if (!speeches) return;
    // Both officers finish their shared response on the same keypress.
    const skipped = speeches.map(speech => speech.finishTyping());
    if (skipped.some(Boolean)) return;
    restTimer?.remove(false);
    const bubbles = speeches.map(speech => speech.bubble);
    speeches = null;
    scene.tweens.add({
      targets: bubbles, alpha: 0, duration: 180, ease: 'Sine.easeIn',
      onComplete: () => {
        bubbles.forEach(bubble => bubble.destroy());
        if (++index < orders.length) return speak();
        arrow.destroy();
        checkpoint(scene, { step: 'departure' });
        prince.fallAsleep(onLeave);
      },
    });
  }
  speak();
}

export function createGaozhiTent(scene) {
  const texture = scene.textures.get('gaozhi-tent');
  if (!texture.has('view')) texture.add('view', 0, 64, 0, 1920, 1080);
  const tent = scene.add.image(0, 0, texture.key, 'view').setOrigin(0)
    .setScale(scene.scale.width / 1920).setName('gaozhi-tent');
  const stage = scene.add.container(0, 0, [tent]).setName('gaozhi-stage');
  const prince = seatPrince(scene, stage);
  const listeners = officers.map(officer => standAtBed(scene, stage, officer));
  function begin() {
    const leave = () => leaveGaozhiTent(scene, tent, listeners);
    if (resumePoint(scene).step === 'departure') return prince.fallAsleep(leave);
    scene.time.delayedCall(420, () => giveOrders(scene, prince, listeners, leave));
  }
  return { stage, begin };
}
