import Phaser from 'phaser';
import { dialogueProgress } from '../progress.js';
import { createAdviceVignette } from '../effects/adviceVignette.js';
import { createAdviceTableau, preloadAdviceTableau } from './adviceTableau.js';
import { advanceAfter, useYanmenNavigation } from './YanmenNavigation.js';

const FIRST_LINE = '始畢可汗敢率大軍圍困陛下，必定是認為我軍在倉促間沒有援兵。';
const STRATEGY = '我們只需大張聲勢，白天時引旌旗綿延數十里，晚上時不斷擂響軍鼓，讓敵軍以為我方的大量援軍已至。';
const LAST_LINE = '敵方不知我方虛實，自然會望風而逃。';
const LINES = [FIRST_LINE, STRATEGY, LAST_LINE];
const READ_MS = 1000;

export default class AdviceScene extends Phaser.Scene {
  constructor() {
    super('AdviceScene');
  }

  preload() {
    preloadAdviceTableau(this);
  }

  create() {
    this.navigation = useYanmenNavigation(this);
    this.tableau = createAdviceTableau(this);
    createAdviceVignette(this).setDepth(10);
    const camera = this.cameras.main;
    // Progress belongs to the sleeping scene so Continue can recreate both layers.
    this.progress = dialogueProgress(this.scene.get('CampInScene'), LINES.length);
    if (this.progress.index === 2) this.tableau.setBackground('night', true);
    camera.once('camerafadeincomplete', () => this.showLine(this.progress.index));
    camera.fadeIn(380);
  }

  showLine(index) {
    this.progress.show(index);
    this.navigation.advance = this.tableau.typeLine(LINES[index], {
      onCharacter: visible => {
        // A single reveal may jump past both scene cues.
        if (visible.includes('晚上')) this.tableau.setBackground('night');
        else if (visible.endsWith('白天')) this.tableau.setBackground('day');
      },
      onComplete: () => advanceAfter(this, this.navigation, READ_MS, () => {
        if (index + 1 < LINES.length) this.showLine(index + 1);
        else this.returnToTent();
      }),
    });
  }

  returnToTent() {
    const camera = this.cameras.main;
    camera.once('camerafadeoutcomplete', () => {
      this.scene.wake('CampInScene');
      this.scene.stop();
    });
    camera.fadeOut(400);
  }
}
