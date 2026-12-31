import Phaser from 'phaser';
import { titleAssets } from '../ui/titleAssets.js';
import { warmNext } from '../preloadNext.js';
import { paintTitle, titleChoice, confirmRestart, promptForControls } from '../ui/titleArt.js';
import { openTitleInfo } from '../ui/titleInfo.js';
import { continueGame, readProgress, hasSeenControls, markControlsSeen } from '../progress.js';

const mainOptions = [
  ['archive', '遊戲檔案'],
  ['controls', '操作說明'],
  ['start', '開始遊戲'],
];

export default class TitleMenu extends Phaser.Scene {
  constructor() {
    super('TitleMenu');
  }

  preload() {
    // Direct chapter previews can still return to a previously unvisited menu.
    for (const [key, url] of Object.entries(titleAssets)) {
      if (!this.textures.exists(key)) this.load.image(key, url);
    }
  }

  create() {
    paintTitle(this);
    const save = readProgress(this);
    if (!save) this.events.once('render', () => warmNext(this, 'RecruitmentScene'));
    const options = save ? [...mainOptions, ['continue', '繼續遊戲']] : mainOptions;
    const choices = options.map(([id, label], i) => titleChoice(this, id, label, save ? 408 + 82 * i : 462 + 86 * i));
    let focused = -1;
    let pressed = null;
    let modal = null;
    let leaving = false;
    const focus = index => {
      if (leaving || modal || focused === index) return;
      focused = index;
      choices.forEach(({ highlight }, i) => highlight(i === focused));
    };
    const enter = resume => {
      leaving = true;
      this.cameras.main.once('camerafadeoutcomplete', () => {
        if (resume) continueGame(this, save);
        else this.scene.start('RecruitmentScene');
      });
      this.cameras.main.fadeOut(520);
    };
    const close = () => {
      modal = null;
      choices.forEach(({ button }) => button.setInteractive());
    };
    const showInfo = id => {
      modal = openTitleInfo(this, id, close);
      if (id === 'controls') markControlsSeen();
    };
    const select = () => {
      if (leaving || modal) return;
      pressed = null;
      choices.forEach(({ button }) => button.setScale(1).disableInteractive());
      const [id] = options[focused];
      if (id === 'start' && save) {
        modal = confirmRestart(this, restart => restart ? enter(false) : close());
      } else if (id === 'start' && !hasSeenControls()) {
        modal = promptForControls(this, read => read ? showInfo('controls') : close());
      } else if (id === 'start' || id === 'continue') {
        enter(id === 'continue');
      } else {
        showInfo(id);
      }
    };

    choices.forEach(({ button }, index) => {
      button.on('pointerover', () => focus(index));
      button.on('pointerdown', pointer => {
        focus(index);
        pressed = pointer;
        button.setScale(0.96);
      });
      button.on('pointerout', () => {
        pressed = null;
        button.setScale(1);
      });
      button.on('pointerup', pointer => {
        if (pressed === pointer && focused === index) select();
      });
    });
    focus(choices.length - 1);
    const keyboard = this.input.keyboard;
    // Phaser may replay queued events if several presses arrive in a single frame.
    const handled = new WeakSet();
    const navigate = event => {
      if (leaving || handled.has(event) || event.target.closest?.('#dev-section-preview')) return;
      handled.add(event);
      if (modal) return modal.keydown(event);
      if (event.repeat) return;
      if (event.key === 'ArrowUp') focus((focused + choices.length - 1) % choices.length);
      if (event.key === 'ArrowDown') focus((focused + 1) % choices.length);
      if (event.key === 'Enter' || event.key === ' ') select();
    };
    keyboard?.on('keydown', navigate);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => keyboard?.off('keydown', navigate));
    this.cameras.main.fadeIn(520);
  }
}
