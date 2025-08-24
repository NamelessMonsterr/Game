/**
 * Displays the game title and a Play button.
 * On click, starts GameScene.
 */
export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }
  create() {
    const { width, height } = this.scale;
    this.add
      .text(width / 2, height / 2 - 60, 'Endless Survival', { fontSize: '48px', fill: '#fff' })
      .setOrigin(0.5);
    const playBtn = this.add
      .text(width / 2, height / 2 + 20, 'Play', { fontSize: '32px', fill: '#0f0' })
      .setOrigin(0.5)
      .setInteractive();
    playBtn.on('pointerdown', () => this.scene.start('GameScene'));
  }
}