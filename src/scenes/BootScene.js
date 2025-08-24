/**
 * Preloads all assets (images, spritesheets, audio).
 * Then transitions to the MenuScene.
 */
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }
  preload() {
    // --- Images & Tiles ---
    this.load.image('background-day', 'assets/images/background-day.png');
    this.load.image('background-night', 'assets/images/background-night.png');
    this.load.image('clouds', 'assets/images/clouds.png');
    this.load.spritesheet('player', 'assets/images/player.png', { frameWidth: 32, frameHeight: 32 });
    this.load.image('obstacle', 'assets/images/obstacle.png');
    this.load.image('chaser', 'assets/images/chaser.png');
    this.load.image('shooter', 'assets/images/shooter.png');
    this.load.image('bullet', 'assets/images/bullet.png');
    this.load.image('powerup-shield', 'assets/images/powerup-shield.png');
    this.load.image('powerup-speed', 'assets/images/powerup-speed.png');
    this.load.image('powerup-mult', 'assets/images/powerup-mult.png');
    this.load.image('powerup-slow', 'assets/images/powerup-slow.png');
    this.load.image('item', 'assets/images/item.png');
    // --- Audio ---
    this.load.audio('music', 'assets/audio/music.mp3');
    this.load.audio('jump', 'assets/audio/jump.wav');
    this.load.audio('collect', 'assets/audio/collect.wav');
    this.load.audio('damage', 'assets/audio/damage.wav');
    this.load.audio('explode', 'assets/audio/explode.wav');
    this.load.audio('gameover', 'assets/audio/gameover.wav');
  }
  create() {
    this.scene.start('MenuScene');
  }
}