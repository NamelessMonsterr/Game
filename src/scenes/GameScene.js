/**
 * Core gameplay:
 * - Parallax background with day/night cycle
 * - Player movement, jump, dash
 * - Spawning obstacles, chasers, shooters, items, power-ups
 * - Power-up effects: shield, speed, score multiplier, slow-mo
 * - Scoring, difficulty progression, music tempo
 * - UI (score, lives)
 * - Particles on enemy death
 */
export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init() {
    this.score = 0;
    this.multiplier = 1;
    this.powerUps = { shield: false, speed: false };
    this.spawnDelay = 2000;
  }

  create() {
    const { width, height } = this.scale;

    // Parallax background
    this.bgDay = this.add.tileSprite(0, 0, width, height, 'background-day').setOrigin(0);
    this.bgClouds = this.add.tileSprite(0, 0, width, height, 'clouds').setOrigin(0);
    this.nightOverlay = this.add
      .rectangle(0, 0, width, height, 0x000033, 0)
      .setOrigin(0)
      .setDepth(10);

    // Player setup
    this.player = this.physics.add.sprite(100, height - 100, 'player').setCollideWorldBounds(true);
    this.player.body.setSize(28, 28).setOffset(2, 2);

    // Groups
    this.obstacles = this.physics.add.group();
    this.chasers = this.physics.add.group();
    this.shooters = this.physics.add.group();
    this.bullets = this.physics.add.group();
    this.items = this.physics.add.group();
    this.powerUpsGroup = this.physics.add.group();

    // Particle emitter for enemy death
    this.explosion = this.add.particles('explode').createEmitter({
      speed: { min: -100, max: 100 },
      lifespan: 500,
      scale: { start: 1, end: 0 },
      quantity: 10,
      on: false
    });

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,SPACE');

    // Collisions & overlaps
    this.physics.add.overlap(this.player, this.obstacles, this.onPlayerHit, null, this);
    this.physics.add.overlap(this.player, this.bullets, this.onPlayerHit, null, this);
    this.physics.add.overlap(this.player, this.chasers, this.onPlayerHit, null, this);
    this.physics.add.overlap(this.player, this.shooters, this.onPlayerHit, null, this);
    this.physics.add.overlap(this.player, this.items, this.collectItem, null, this);
    this.physics.add.overlap(this.player, this.powerUpsGroup, this.collectPowerUp, null, this);

    // Additional overlap: dash kills enemies
    this.physics.add.overlap(this.player, this.chasers, this.onEnemyDash, null, this);
    this.physics.add.overlap(this.player, this.shooters, this.onEnemyDash, null, this);

    // UI
    this.scoreText = this.add.text(10, 10, 'Score: 0', { fontSize: '24px', fill: '#fff' });
    this.lives = 3;
    this.livesText = this.add
      .text(width - 10, 10, 'Lives: 3', { fontSize: '24px', fill: '#fff' })
      .setOrigin(1, 0);

    // Timers & events
    this.time.addEvent({ delay: 1000, callback: this.tickScore, callbackScope: this, loop: true });
    this.spawnTimer = this.time.addEvent({ delay: this.spawnDelay, callback: this.spawnEntity, callbackScope: this, loop: true });
    this.time.addEvent({ delay: 30000, callback: this.increaseDifficulty, callbackScope: this, loop: true });
    this.time.addEvent({ delay: 60000, callback: this.toggleDayNight, callbackScope: this, loop: true });

    // Audio
    this.music = this.sound.add('music', { loop: true, volume: 0.5 }).play();
    this.sfx = {
      jump: this.sound.add('jump'),
      collect: this.sound.add('collect'),
      damage: this.sound.add('damage'),
      explode: this.sound.add('explode'),
      gameover: this.sound.add('gameover')
    };
  }

  update(time, delta) {
    // Parallax scroll
    this.bgDay.tilePositionX += 0.5 * (delta / 16);
    this.bgClouds.tilePositionX += 1 * (delta / 16);

    // Player movement
    const moveSpeed = this.powerUps.speed ? 300 : 200;
    if (this.cursors.left.isDown || this.keys.A.isDown) {
      this.player.setVelocityX(-moveSpeed);
    } else if (this.cursors.right.isDown || this.keys.D.isDown) {
      this.player.setVelocityX(moveSpeed);
    } else {
      this.player.setVelocityX(0);
    }
    if ((Phaser.Input.Keyboard.JustDown(this.cursors.up) || Phaser.Input.Keyboard.JustDown(this.keys.W)) && this.player.body.blocked.down) {
      this.player.setVelocityY(-350);
      this.sfx.jump.play();
    }
    // Dash
    if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) {
      this.powerUps.speed = true;
      this.sfx.jump.play();
      this.time.delayedCall(500, () => (this.powerUps.speed = false));
    }

    // Chasers follow
    this.chasers.children.iterate(c => {
      this.physics.moveToObject(c, this.player, 100);
    });
    // Shooters fire bullets
    this.shooters.children.iterate(s => {
      if (!s.lastShot || time - s.lastShot > 2000) {
        const b = this.bullets.create(s.x, s.y, 'bullet');
        this.physics.moveToObject(b, this.player, 200);
        s.lastShot = time;
      }
    });

    // Cleanup off-screen
    [this.obstacles, this.chasers, this.shooters, this.bullets, this.items, this.powerUpsGroup].forEach(group => {
      group.children.iterate(o => {
        if (o.x < -50 || o.x > this.scale.width + 50 || o.y > this.scale.height + 50) {
          o.destroy();
        }
      });
    });

    // Update UI
    this.scoreText.setText(`Score: ${this.score}`);
    this.livesText.setText(`Lives: ${this.lives}`);
  }

  // +1 per second
  tickScore() {
    this.score += 1 * this.multiplier;
  }

  // Spawn logic: obstacle, chaser, shooter, power-up, or item
  spawnEntity() {
    const rnd = Phaser.Math.Between(0, 100);
    const x = this.scale.width + 50;
    if (rnd < 35) {
      // Obstacle
      const y = this.scale.height - Phaser.Math.Between(50, 150);
      this.obstacles.create(x, y, 'obstacle').setVelocityX(-200);
    } else if (rnd < 55) {
      // Chaser
      const y = Phaser.Math.Between(50, this.scale.height - 50);
      this.chasers.create(x, y, 'chaser');
    } else if (rnd < 75) {
      // Shooter
      const y = Phaser.Math.Between(50, this.scale.height - 50);
      this.shooters.create(x, y, 'shooter');
    } else if (rnd < 90) {
      // Power-up
      const types = ['shield', 'speed', 'mult', 'slow'];
      const type = Phaser.Utils.Array.GetRandom(types);
      const pu = this.powerUpsGroup.create(x, Phaser.Math.Between(50, this.scale.height - 50), `powerup-${type}`);
      pu.setData('type', type).setVelocityX(-150);
    } else {
      // Item
      const item = this.items.create(x, Phaser.Math.Between(50, this.scale.height - 50), 'item');
      item.setVelocityX(-180);
    }
  }

  // Gradually increase spawn rate & music tempo
  increaseDifficulty() {
    this.spawnTimer.delay = Math.max(500, this.spawnTimer.delay * 0.9);
    this.music.setRate(this.music.rate + 0.05);
  }

  // Toggle day/night overlay
  toggleDayNight() {
    this.nightOverlay.alpha = this.nightOverlay.alpha === 0 ? 0.5 : 0;
  }

  // Player hit by obstacle/enemy/bullet
  onPlayerHit(player, obj) {
    if (this.powerUps.shield) return;
    obj.destroy();
    this.lives -= 1;
    this.sfx.damage.play();
    if (this.lives <= 0) this.endGame();
  }

  // Dash kills enemies for +20 pts + particles
  onEnemyDash(player, enemy) {
    if (this.powerUps.speed && player.body.velocity.x !== 0) {
      this.sfx.explode.play();
      this.explosion.explode(10, enemy.x, enemy.y);
      enemy.destroy();
      this.score += 20;
    }
  }

  // Collect generic item (+10 pts + popup)
  collectItem(player, item) {
    this.sfx.collect.play();
    this.score += 10 * this.multiplier;
    const popup = this.add
      .text(item.x, item.y, '+10', { fontSize: '16px', fill: '#ff0' })
      .setOrigin(0.5);
    this.tweens.add({
      targets: popup,
      y: popup.y - 20,
      alpha: 0,
      duration: 800,
      onComplete: () => popup.destroy()
    });
    item.destroy();
  }

  // Apply power-up effects
  collectPowerUp(player, pu) {
    this.sfx.collect.play();
    const type = pu.getData('type');
    pu.destroy();
    switch (type) {
      case 'shield':
        this.powerUps.shield = true;
        this.time.delayedCall(10000, () => (this.powerUps.shield = false));
        break;
      case 'speed':
        this.powerUps.speed = true;
        this.time.delayedCall(10000, () => (this.powerUps.speed = false));
        break;
      case 'mult':
        this.multiplier = 2;
        this.time.delayedCall(10000, () => (this.multiplier = 1));
        break;
      case 'slow':
        this.chasers.setVelocityX(-50);
        this.shooters.setVelocityX(-50);
        this.time.delayedCall(5000, () => {
          this.chasers.clear(true, true);
          this.shooters.clear(true, true);
        });
        break;
    }
  }

  // Transition to GameOverScene
  endGame() {
    this.music.stop();
    this.sfx.gameover.play();
    this.scene.start('GameOverScene', { score: this.score });
  }
}