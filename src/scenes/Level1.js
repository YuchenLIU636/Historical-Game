import ChapterTitle from './ChapterTitle.js';
import { advanceAfter, useYanmenNavigation } from './YanmenNavigation.js';

export default class Level1 extends ChapterTitle {
  constructor() {
    super('Level1', '第一關：雁門之圍');
  }

  create() {
    super.create();
    advanceAfter(this, useYanmenNavigation(this), 2400, () => {
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('YanmenMap'));
      this.cameras.main.fadeOut(700, 0, 0, 0);
    });
  }
}
