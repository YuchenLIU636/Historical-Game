import Phaser from 'phaser';

/** Reusable Lee character object with interchangeable outfit states. */
export default class LeeCharacter extends Phaser.GameObjects.Container {
  constructor(scene, x, y, displaySize = 360) {
    super(scene, x, y);

    this.scene = scene;
    this.displaySize = displaySize;
    this.outfit = 'peasant';

    this.peasantSprite = scene.add.image(0, 0, 'lee-peasant')
      .setDisplaySize(displaySize, displaySize);
    this.soldierSprite = scene.add.image(0, 0, 'lee-soldier')
      .setDisplaySize(displaySize, displaySize)
      .setAlpha(0);

    this.add([this.peasantSprite, this.soldierSprite]);
    this.setSize(displaySize, displaySize);
    scene.add.existing(this);
  }

  changeToSoldier(duration = 620) {
    if (this.outfit === 'soldier') return;
    this.outfit = 'soldier';
    this.soldierSprite.setVisible(true).setAlpha(0);

    this.scene.tweens.add({
      targets: this.peasantSprite,
      alpha: 0,
      duration,
      ease: 'Sine.easeInOut',
      onComplete: () => this.peasantSprite.setVisible(false),
    });
    this.scene.tweens.add({
      targets: this.soldierSprite,
      alpha: 1,
      duration,
      ease: 'Sine.easeInOut',
    });
  }

  prepareForRecruitment() {
    this.setVisible(true).setAlpha(1);
    this.peasantSprite.setVisible(true).setAlpha(1);
    this.soldierSprite.setVisible(true).setAlpha(0);
    this.outfit = 'peasant';
  }
}
