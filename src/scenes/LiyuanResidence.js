import Phaser from 'phaser';
import { createResidencePortrait, createYuanResidenceStage, preloadYuanResidence } from './yuanResidenceStage.js';
import { residenceSpeakerNames, residenceSpeech } from './liyuanResidenceSpeech.js';
import { beginPortraitConversation } from '../ui/portraitConversation.js';

export default class LiyuanResidence extends Phaser.Scene {
  constructor() {
    super('LiyuanResidence');
  }

  preload() {
    preloadYuanResidence(this);
  }

  create() {
    const stage = createYuanResidenceStage(this);
    this.cameras.main.fadeIn(520);
    beginPortraitConversation(this, {
      stage, murmurs: stage.getByName('estate-murmurs'),
      pages: residenceSpeech, speakerNames: residenceSpeakerNames, createPortrait: createResidencePortrait,
      onFinished: () => {
        const camera = this.cameras.main;
        camera.once('camerafadeoutcomplete', () => this.scene.start('JinyangCityConversation'));
        camera.fadeOut(550);
      },
    });
  }
}
