class GameScene extends Phaser.Scene {
  constructor() { super('GameScene'); }

  init() {
    this.playerHP     = 100;
    this.playerAmmo   = 30;
    this.score        = 0;
    this.kills        = 0;
    this.wave         = 1;
    this.zoneRadius   = 380;
    this.zoneMinRadius= 80;
    this.zoneShrinkRate = 0.06;
    this.lastShot     = 0;
    this.fireRate     = 220;
    this.isGameOver   = false;
    this.enemiesAlive = 0;
  }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    this.mapW = 1800; this.mapH = 1800;

    // ── WORLD ──
    this.physics.world.setBounds(0, 0, this.mapW, this.mapH);
    this.cameras.main.setBounds(0, 0, this.mapW, this.mapH);

    // Ground tiles
    for (let x = 0; x < this.mapW; x += 64)
      for (let y = 0; y < this.mapH; y += 64)
        this.add.image(x, y, 'ground').setOrigin(0);

    // ── GROUPS ──
    this.obstacles    = this.physics.add.staticGroup();
    this.enemies      = this.physics.add.group();
    this.bullets      = this.physics.add.group();
    this.enemyBullets = this.physics.add.group();
    this.loot         = this.physics.add.staticGroup();
    this.particles    = this.add.particles(0, 0, 'spark', {
      speed: { min: 60, max: 180 },
      lifespan: 350,
      quantity: 10,
      scale: { start: 1, end: 0 },
      blendMode: 'ADD',
      emitting: false
    });

    // ── OBSTACLES ──
    this.spawnObstacles();

    // ── PLAYER ──
    this.player = this.physics.add.sprite(this.mapW / 2, this.mapH / 2, 'player');
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(10);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    // ── LOOT ──
    this.spawnLoot();

    // ── ENEMIES ──
    this.spawnWave();

    // ── SAFE ZONE ──
    this.zoneGraphics = this.add.graphics();
    this.zoneCenterX = this.mapW / 2;
    this.zoneCenterY = this.mapH / 2;
    this.drawZone();

    // ── COLLISIONS ──
    this.physics.add.collider(this.player,  this.obstacles);
    this.physics.add.collider(this.enemies, this.obstacles);
    this.physics.add.collider(this.enemies, this.enemies);

    this.physics.add.overlap(this.bullets, this.obstacles, (b) => { this.destroyBullet(b); });
    this.physics.add.overlap(this.enemyBullets, this.obstacles, (b) => { this.destroyBullet(b); });
    this.physics.add.overlap(this.bullets, this.enemies, this.hitEnemy, null, this);
    this.physics.add.overlap(this.player,  this.enemyBullets, this.hitPlayer, null, this);
    this.physics.add.overlap(this.player,  this.loot, this.collectLoot, null, this);

    // ── INPUT ──
    this.keys = this.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.W,
      down:  Phaser.Input.Keyboard.KeyCodes.S,
      left:  Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      upArr:    Phaser.Input.Keyboard.KeyCodes.UP,
      downArr:  Phaser.Input.Keyboard.KeyCodes.DOWN,
      leftArr:  Phaser.Input.Keyboard.KeyCodes.LEFT,
      rightArr: Phaser.Input.Keyboard.KeyCodes.RIGHT,
    });
    this.input.on('pointerdown', (ptr) => {
      if (ptr.leftButtonDown()) this.tryShoot();
    });
    this.input.on('pointermove', () => {});

    // ── UI SCENE ──
    this.scene.launch('UIScene', { gameScene: this });
    this.uiScene = this.scene.get('UIScene');

    // ── ZONE DAMAGE TIMER ──
    this.time.addEvent({ delay: 500, loop: true, callback: this.applyZoneDamage, callbackScope: this });

    // ── WAVE TIMER ──
    this.time.addEvent({ delay: 1000, loop: true, callback: this.checkWave, callbackScope: this });

    this.cameras.main.fadeIn(600);
  }

  // ────────────────────────────────────────────
  spawnObstacles() {
    const positions = [];
    const margin = 150;

    const tryPlace = (type, count, w, h) => {
      for (let i = 0; i < count; i++) {
        let x, y, ok, tries = 0;
        do {
          x = Phaser.Math.Between(margin, this.mapW - margin);
          y = Phaser.Math.Between(margin, this.mapH - margin);
          // Keep center clear for player spawn
          ok = Phaser.Math.Distance.Between(x, y, this.mapW/2, this.mapH/2) > 220;
          tries++;
        } while (!ok && tries < 30);
        if (ok) {
          const obj = this.obstacles.create(x, y, type).setImmovable(true);
          obj.setDepth(5);
          positions.push({ x, y });
        }
      }
    };

    tryPlace('tree', 80, 40, 42);
    tryPlace('rock', 40, 40, 32);
  }

  spawnLoot() {
    for (let i = 0; i < 15; i++) {
      const x = Phaser.Math.Between(100, this.mapW - 100);
      const y = Phaser.Math.Between(100, this.mapH - 100);
      const type = Math.random() < 0.5 ? 'medkit' : 'ammo';
      const item = this.loot.create(x, y, type).setDepth(4);
      item.lootType = type;
      // Bobbing animation
      this.tweens.add({ targets: item, y: y - 6, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  spawnWave() {
    const count = 3 + this.wave * 2;
    this.enemiesAlive = count;

    for (let i = 0; i < count; i++) {
      let x, y;
      do {
        x = Phaser.Math.Between(50, this.mapW - 50);
        y = Phaser.Math.Between(50, this.mapH - 50);
      } while (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < 300);

      const enemy = this.enemies.create(x, y, 'enemy');
      enemy.setDepth(10);
      enemy.hp = 40 + this.wave * 10;
      enemy.maxHp = enemy.hp;
      enemy.lastShot = 0;
      enemy.fireRate = Phaser.Math.Between(1400, 2400);

      // HP bar
      const bar = this.add.graphics().setDepth(11);
      enemy.hpBar = bar;
      this.updateEnemyHpBar(enemy);
    }
  }

  checkWave() {
    if (this.isGameOver) return;
    if (this.enemies.countActive() === 0) {
      this.wave++;
      if (this.uiScene) this.uiScene.showWaveText(this.wave);
      this.time.delayedCall(2000, () => {
        this.spawnWave();
        // Shrink zone per wave
        this.zoneRadius = Math.max(this.zoneMinRadius, this.zoneRadius - 40);
      });
    }
  }

  // ────────────────────────────────────────────
  update(time) {
    if (this.isGameOver) return;

    this.handleMovement();
    this.aimPlayer();
    this.updateEnemyAI(time);
    this.cleanBullets();
    this.drawZone();
    this.updateEnemyBars();

    // Continuous shoot while holding mouse
    if (this.input.activePointer.isDown && this.input.activePointer.leftButtonDown()) {
      this.tryShoot();
    }

    if (this.uiScene) this.uiScene.updateHUD();
  }

  handleMovement() {
    const speed = 200;
    const k = this.keys;
    let vx = 0, vy = 0;

    if (k.left.isDown  || k.leftArr.isDown)  vx = -speed;
    if (k.right.isDown || k.rightArr.isDown) vx =  speed;
    if (k.up.isDown    || k.upArr.isDown)    vy = -speed;
    if (k.down.isDown  || k.downArr.isDown)  vy =  speed;

    if (vx !== 0 && vy !== 0) { vx *= 0.707; vy *= 0.707; }

    this.player.setVelocity(vx, vy);
  }

  aimPlayer() {
    const ptr = this.input.activePointer;
    const wx  = this.cameras.main.scrollX + ptr.x;
    const wy  = this.cameras.main.scrollY + ptr.y;
    const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, wx, wy);
    this.player.setRotation(angle);
  }

  tryShoot() {
    const now = this.time.now;
    if (now - this.lastShot < this.fireRate) return;
    if (this.playerAmmo <= 0) { this.showFloatingText(this.player.x, this.player.y - 30, 'NO AMMO!', '#ff4444'); return; }

    this.lastShot = now;
    this.playerAmmo--;

    const angle = this.player.rotation;
    const bx = this.player.x + Math.cos(angle) * 22;
    const by = this.player.y + Math.sin(angle) * 22;

    const bullet = this.bullets.create(bx, by, 'bullet');
    bullet.setRotation(angle);
    bullet.setDepth(8);
    bullet.setVelocity(Math.cos(angle) * 620, Math.sin(angle) * 620);
    bullet.born = this.time.now;
    bullet.lifespan = 1200;

    // Muzzle flash
    this.particles.emitParticleAt(bx, by, 6);
  }

  updateEnemyAI(time) {
    this.enemies.getChildren().forEach(enemy => {
      if (!enemy.active) return;

      const dist = Phaser.Math.Distance.Between(enemy.x, enemy.y, this.player.x, this.player.y);
      const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.player.x, this.player.y);
      enemy.setRotation(angle);

      const speed = 90 + this.wave * 8;

      if (dist > 160) {
        // Chase player
        enemy.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      } else if (dist < 100) {
        // Back off a bit
        enemy.setVelocity(-Math.cos(angle) * 60, -Math.sin(angle) * 60);
      } else {
        enemy.setVelocity(0, 0);
      }

      // Shoot at player
      if (dist < 400 && time - enemy.lastShot > enemy.fireRate) {
        enemy.lastShot = time;
        const bx = enemy.x + Math.cos(angle) * 20;
        const by = enemy.y + Math.sin(angle) * 20;

        // Slight inaccuracy
        const spread = 0.12;
        const sa = angle + Phaser.Math.FloatBetween(-spread, spread);

        const eb = this.enemyBullets.create(bx, by, 'enemyBullet');
        eb.setRotation(sa);
        eb.setDepth(8);
        eb.setVelocity(Math.cos(sa) * 420, Math.sin(sa) * 420);
        eb.born = this.time.now;
        eb.lifespan = 1400;
      }
    });
  }

  cleanBullets() {
    const now = this.time.now;
    [...this.bullets.getChildren(), ...this.enemyBullets.getChildren()].forEach(b => {
      if (b.active && now - b.born > b.lifespan) this.destroyBullet(b);
    });
  }

  destroyBullet(b) {
    if (!b.active) return;
    this.particles.emitParticleAt(b.x, b.y, 3);
    b.destroy();
  }

  hitEnemy(bullet, enemy) {
    this.destroyBullet(bullet);
    this.particles.emitParticleAt(enemy.x, enemy.y, 12);

    const dmg = 20 + Phaser.Math.Between(0, 10);
    enemy.hp -= dmg;
    this.showFloatingText(enemy.x, enemy.y - 28, '-' + dmg, '#ffdd00');
    this.updateEnemyHpBar(enemy);

    if (enemy.hp <= 0) {
      this.kills++;
      this.score += 100 + this.wave * 20;
      enemy.hpBar.destroy();
      // Drop loot on death
      if (Math.random() < 0.5) {
        const type = Math.random() < 0.5 ? 'medkit' : 'ammo';
        const drop = this.loot.create(enemy.x, enemy.y, type).setDepth(4);
        drop.lootType = type;
        this.tweens.add({ targets: drop, y: enemy.y - 6, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
      enemy.destroy();
      this.showFloatingText(enemy.x, enemy.y - 48, 'ELIMINATED!', '#ff4444');
    }
  }

  hitPlayer(player, bullet) {
    this.destroyBullet(bullet);
    const dmg = 10 + Phaser.Math.Between(0, 8);
    this.playerHP = Math.max(0, this.playerHP - dmg);
    this.showFloatingText(player.x, player.y - 28, '-' + dmg, '#ff4444');
    this.cameras.main.shake(120, 0.008);

    if (this.playerHP <= 0) this.triggerGameOver();
  }

  collectLoot(player, item) {
    if (!item.active) return;
    if (item.lootType === 'medkit') {
      const heal = 25;
      this.playerHP = Math.min(100, this.playerHP + heal);
      this.showFloatingText(player.x, player.y - 28, '+' + heal + ' HP', '#2ecc71');
    } else {
      const bullets = 15;
      this.playerAmmo = Math.min(60, this.playerAmmo + bullets);
      this.showFloatingText(player.x, player.y - 28, '+' + bullets + ' AMMO', '#3498db');
    }
    item.destroy();
  }

  // ── ZONE ──
  drawZone() {
    this.zoneGraphics.clear();
    const cx = this.zoneCenterX, cy = this.zoneCenterY, r = this.zoneRadius;

    // Blue danger zone overlay (outside ring)
    this.zoneGraphics.fillStyle(0x0044ff, 0.08);
    this.zoneGraphics.fillRect(0, 0, this.mapW, this.mapH);

    // Clear inside
    this.zoneGraphics.fillStyle(0x000000, 0);
    this.zoneGraphics.fillCircle(cx, cy, r);

    // Ring border
    this.zoneGraphics.lineStyle(4, 0x00ccff, 0.9);
    this.zoneGraphics.strokeCircle(cx, cy, r);

    // Shrink zone slowly
    if (this.zoneRadius > this.zoneMinRadius) {
      this.zoneRadius -= this.zoneShrinkRate * (1/60);
    }
  }

  applyZoneDamage() {
    if (!this.player || !this.player.active || this.isGameOver) return;
    const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.zoneCenterX, this.zoneCenterY);
    if (dist > this.zoneRadius) {
      const dmg = 3 + this.wave;
      this.playerHP = Math.max(0, this.playerHP - dmg);
      this.showFloatingText(this.player.x, this.player.y - 40, '⚡ ZONE -' + dmg, '#00ccff');
      if (this.playerHP <= 0) this.triggerGameOver();
    }
  }

  updateEnemyHpBar(enemy) {
    if (!enemy.hpBar) return;
    const bar = enemy.hpBar;
    bar.clear();
    const bw = 36, bh = 5;
    const x = enemy.x - bw / 2, y = enemy.y - 28;
    bar.fillStyle(0x333333); bar.fillRect(x, y, bw, bh);
    const pct = Math.max(0, enemy.hp / enemy.maxHp);
    const color = pct > 0.5 ? 0x2ecc71 : pct > 0.25 ? 0xf39c12 : 0xe74c3c;
    bar.fillStyle(color); bar.fillRect(x, y, bw * pct, bh);
  }

  updateEnemyBars() {
    this.enemies.getChildren().forEach(e => { if (e.active) this.updateEnemyHpBar(e); });
  }

  showFloatingText(x, y, msg, color) {
    const txt = this.add.text(x, y, msg, {
      fontFamily: 'Orbitron',
      fontSize: '13px',
      fontStyle: 'bold',
      color: color,
      stroke: '#000',
      strokeThickness: 3
    }).setDepth(20).setOrigin(0.5);

    this.tweens.add({
      targets: txt,
      y: y - 40,
      alpha: 0,
      duration: 900,
      ease: 'Power2',
      onComplete: () => txt.destroy()
    });
  }

  triggerGameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    this.player.setTint(0xff0000);
    this.cameras.main.shake(400, 0.02);
    this.time.delayedCall(600, () => {
      this.scene.stop('UIScene');
      this.scene.start('GameOverScene', { score: this.score, kills: this.kills, wave: this.wave });
    });
  }
}
