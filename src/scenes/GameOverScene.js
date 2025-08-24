/**
 * Displays final score and a Restart button.
 */
export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }
  init(data) {
    this.finalScore = data.score;
  }
  create() {
    const { width, height } = this.scale;
    this.add
      .text(width / 2, height / 2 - 60, 'Game Over', { fontSize: '48px', fill: '#fff' })
      .setOrigin(0.5);
    this.add
      .text(width / 2, height / 2, `Score: ${this.finalScore}`, { fontSize: '32px', fill: '#fff' })
      .setOrigin(0.5);
    const btn = this.add
      .text(width / 2, height / 2 + 60, 'Restart', { fontSize: '28px', fill: '#0f0' })
      .setOrigin(0.5)
      .setInteractive();
    btn.on('pointerdown', () => this.scene.start('GameScene'));
  }
}