import Phaser from 'phaser';
import { checkpoint, resumePoint } from '../progress.js';
import { preloadParchment } from '../ui/parchment.js';
import { beginPortraitConversation, createConversationMurmurs } from '../ui/portraitConversation.js';
import { playJinyangDialogue } from '../ui/jinyangStory.js';
import { huoyiCommanders } from './HuoyiFormation.js';
import { residenceFigures } from './yuanResidenceStage.js';
import { messengerWalkImages } from '../characters/TangMessengerWalk.js';
import { createMessenger, messengerFront } from './hedongMessenger.js';
import { councilNames, question, report, strategy, officersReply } from './hedongCouncilSpeech.js';

const roomKey = 'hedong-command-tent';
const portraits = {
  yuan: huoyiCommanders.yuan, lee: huoyiCommanders.lee, jiancheng: huoyiCommanders.jiancheng,
  pei: residenceFigures.pei, soldier: messengerFront,
};

export function preloadHedongCouncil(scene) {
  preloadParchment(scene);
  const images = [
    { key: roomKey, url: new URL('../../assets/4/bg.4.13.png', import.meta.url).href },
    ...messengerWalkImages,
    ...Object.values(portraits),
  ];
  for (const { key, url } of images) {
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

function portrait(scene, id, x, height) {
  const actor = scene.add.image(x, scene.scale.height, portraits[id].key, 'figure')
    .setOrigin(0.5, 1).setName('hedong-portrait-' + id);
  return actor.setScale(height / actor.height);
}

function createPortrait(scene, speaker) {
  return portrait(scene, speaker, 249, scene.scale.height * 0.6);
}

function placeOfficer(scene, stage, id, x, floor, height) {
  const actor = portrait(scene, id, x, height).setY(floor)
    .setName('hedong-' + id).setTint(0xfff0dc);
  const shadow = scene.add.ellipse(x, floor - 2, actor.displayWidth * 0.89, 12, 0x311c16, 0.32);
  stage.add([shadow, actor]);
  return actor;
}

export default class HedongCouncil extends Phaser.Scene {
  constructor() {
    super('HedongCouncil');
  }

  preload() {
    preloadHedongCouncil(this);
  }

  create() {
    for (const { key, bounds } of Object.values(portraits)) {
      const texture = this.textures.get(key);
      if (!texture.has('figure')) texture.add('figure', 0, ...bounds);
    }
    const room = this.add.image(0, 0, roomKey).setOrigin(0);
    room.setScale(this.scale.width / room.width);
    const stage = this.add.container(0, 0, [room]).setName('hedong-council-stage');
    placeOfficer(this, stage, 'pei', 890, 566, 269);
    placeOfficer(this, stage, 'jiancheng', 650, 572, 269);
    const yuan = placeOfficer(this, stage, 'yuan', 408, 606, 304);
    const lee = placeOfficer(this, stage, 'lee', 765, 606, 326);
    const messenger = createMessenger(this, stage, room, yuan.displayHeight);
    const murmurs = createConversationMurmurs(this, [[yuan, 18]]);
    stage.add(murmurs);

    const conversation = { stage, speakerNames: councilNames, createPortrait };
    const reply = () => {
      checkpoint(this, { step: 'reply' });
      // One shared reply above the officers, with Li Shimin in the middle.
      playJinyangDialogue(this, [[lee, officersReply]], () => {
        const camera = this.cameras.main;
        camera.once('camerafadeoutcomplete', () => this.scene.start('JingyangMarch'));
        camera.fadeOut(480);
      }, { paddingX: 38, paddingY: 14 });
    };
    const deliberate = () => {
      checkpoint(this, { step: 'strategy' });
      beginPortraitConversation(this, {
        ...conversation, pages: strategy, startImmediately: true,
        onReturnToStage: reply,
      });
    };
    const hearReport = () => {
      checkpoint(this, { step: 'report' });
      beginPortraitConversation(this, {
        ...conversation, pages: report, startImmediately: true,
        createPortrait: (scene, speaker) => {
          // Turn during Li Yuan's close-up, while the wide shot is out of view.
          if (speaker === 'yuan') messenger.faceExit();
          return createPortrait(scene, speaker);
        },
        onReturnToStage: () => messenger.leave(deliberate),
      });
    };
    const start = () => {
      const { step } = resumePoint(this);
      if (step === 'report' || step === 'strategy' || step === 'reply') {
        murmurs.setVisible(false);
        if (step === 'reply') return reply();
        if (step === 'strategy') return deliberate();
        messenger.stand();
        return hearReport();
      }
      beginPortraitConversation(this, {
        ...conversation, murmurs, pages: question,
        onReturnToStage: () => messenger.enter(hearReport),
      });
    };
    if (this.sys.isTransitionIn()) {
      this.cameras.main.setAlpha(0);
      this.events.once(Phaser.Scenes.Events.TRANSITION_COMPLETE, start);
    } else {
      start();
    }
  }
}
