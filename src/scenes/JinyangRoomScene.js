import Phaser from 'phaser';
import { createJinyangRoom, preloadJinyangRoom } from './jinyangRoomStage.js';
import { preloadParchment } from '../ui/parchment.js';
import { playJinyangDialogue } from '../ui/jinyangStory.js';
import { addJinyangNameplate, preloadJinyangNameplate } from './jinyangNameplate.js';

export default class JinyangRoomScene extends Phaser.Scene {
  constructor() {
    super('JinyangRoomScene');
  }

  preload() {
    preloadJinyangRoom(this);
    preloadJinyangNameplate(this);
    preloadParchment(this);
  }

  create() {
    const { lee, escort, enter } = createJinyangRoom(this);
    addJinyangNameplate(this, lee, '李世民');
    this.cameras.main.fadeIn(450);
    const dialogue = [
      [escort, ['聽說有一人曾與李密共事，', '叫劉文靜']],
      [escort, ['現犯了死罪被捕入獄，', '此人大才，可共謀大事']],
      [lee, ['善哉，去看看']],
    ];
    enter(() => playJinyangDialogue(this, dialogue, () => {
      const camera = this.cameras.main;
      camera.once('camerafadeoutcomplete', () => this.scene.start('JinyangNextScene'));
      camera.fadeOut(550);
    }));
  }
}
