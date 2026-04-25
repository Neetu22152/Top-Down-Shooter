class UIScene extends Phaser.Scene {
  constructor() { super({ key: 'UIScene', active: false }); }

  init(data) { this.gameScene = data.gameScene; }

  create() {
    const W = this.scale.width, H = this.scale.height;

    // ── HP BAR ──
    this.add.text(16, 14, 'HP', { fontFamily: 'Orbitron', fontSize: '12px', color: '#aaaaaa' });
    this.hpBg  = this.add.rectangle(16, 32, 200, 14, 0x333333).setOrigin(0);
    this.hpBar = this.add.rectangle(16, 32, 200, 14, 0x2ecc71).setOrigin(0);
    this.hpText = this.add.text(225, 28, '100', { fontFamily: 'Orbitron', fontSize: '13px', color: '#ffffff' });

    // ── AMMO ──
    this.add.text(16, 54, 'AMMO', { fontFamily: 'Orbitron', fontSize: '12px', color: '#aaaaaa' });
    this.ammoText = this.add.text(68, 52, '30', { fontFamily: 'Orbitron', fontSize: '16px', fontStyle: 'bold', color: '#ffdd00' });

    // ── KILLS / SCORE / WAVE ──
    this.killsText = this.add.text(W - 14, 14, 'KILLS: 0', {
      fontFamily: 'Orbitron', fontSize: '14px', color: '#ff4444'
    }).setOrigin(1, 0);

    this.scoreText = this.add.text(W - 14, 34, 'SCORE: 0', {
      fontFamily: 'Orbitron', fontSize: '13px', color: '#ffdd00'
    }).setOrigin(1, 0);

    this.waveText = this.add.text(W - 14, 54, 'WAVE: 1', {
      fontFamily: 'Orbitron', fontSize: '13px', color: '#aaffaa'
    }).setOrigin(1, 0);

    // ── ZONE WARNING ──
    this.zoneWarning = this.add.text(W / 2, 18, '⚡ LEAVE THE ZONE!', {
      fontFamily: 'Orbitron', fontSize: '16px', fontStyle: 'bold',
      color: '#00ccff', stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5).setAlpha(0);

    // ── CROSSHAIR (canvas cursor) ──
    this.crosshairH = this.add.rectangle(0, 0, 18, 2, 0xffffff, 0.8);
    this.crosshairV = this.add.rectangle(0, 0, 2, 18, 0xffffff, 0.8);
    this.crosshairC = this.add.circle(0, 0, 5).setStrokeStyle(1.5, 0xffffff, 0.7);
    this.input.setDefaultCursor('none');

    // ── MINIMAP ──
    this.minimapBg = this.add.rectangle(W - 100, H - 100, 120, 120, 0x000000, 0.55).setOrigin(0.5);
    this.minimapBorder = this.add.rectangle(W - 100, H - 100, 120, 120, 0x00ccff, 0).setStrokeStyle(1.5, 0x00ccff).setOrigin(0.5);
    this.minimapPlayer = this.add.circle(0, 0, 4, 0x2ecc71);
    this.minimapEnemies = [];
  }

  updateHUD() {
    if (!this.gameScene) return;
    const gs = this.gameScene;

    // HP bar
    const hpPct = gs.playerHP / 100;
    this.hpBar.width = 200 * hpPct;
    const hpColor = hpPct > 0.5 ? 0x2ecc71 : hpPct > 0.25 ? 0xf39c12 : 0xe74c3c;
    this.hpBar.setFillStyle(hpColor);
    this.hpText.setText(Math.ceil(gs.playerHP));

    // Ammo
    this.ammoText.setText(gs.playerAmmo);
    this.ammoText.setColor(gs.playerAmmo > 10 ? '#ffdd00' : '#ff4444');

    // Stats
    this.killsText.setText('KILLS: ' + gs.kills);
    this.scoreText.setText('SCORE: ' + gs.score);
    this.waveText.setText('WAVE: ' + gs.wave);

    // Zone warning
    if (gs.player && gs.player.active) {
      const dist = Phaser.Math.Distance.Between(gs.player.x, gs.player.y, gs.zoneCenterX, gs.zoneCenterY);
      const inDanger = dist > gs.zoneRadius;
      this.tweens.killTweensOf(this.zoneWarning);
      if (inDanger) {
        this.zoneWarning.setAlpha(1);
        this.tweens.add({ targets: this.zoneWarning, alpha: 0.3, duration: 400, yoyo: true, repeat: -1 });
      } else {
        this.zoneWarning.setAlpha(0);
      }
    }

    // Crosshair
    const ptr = this.input.activePointer;
    this.crosshairH.setPosition(ptr.x, ptr.y);
    this.crosshairV.setPosition(ptr.x, ptr.y);
    this.crosshairC.setPosition(ptr.x, ptr.y);

    // Minimap
    this.updateMinimap();
  }

  updateMinimap() {
    const gs = this.gameScene;
    if (!gs || !gs.player) return;
    const W = this.scale.width, H = this.scale.height;
    const mmX = W - 100, mmY = H - 100, mmSize = 110;
    const scale = mmSize / Math.max(gs.mapW, gs.mapH);

    // Player dot on minimap
    const px = mmX - mmSize/2 + gs.player.x * scale;
    const py = mmY - mmSize/2 + gs.player.y * scale;
    this.minimapPlayer.setPosition(px, py);

    // Enemy dots
    this.minimapEnemies.forEach(d => d.destroy());
    this.minimapEnemies = [];
    gs.enemies.getChildren().forEach(e => {
      if (!e.active) return;
      const ex = mmX - mmSize/2 + e.x * scale;
      const ey = mmY - mmSize/2 + e.y * scale;
      const dot = this.add.circle(ex, ey, 3, 0xe74c3c);
      this.minimapEnemies.push(dot);
    });
  }

  showWaveText(wave) {
    const W = this.scale.width, H = this.scale.height;
    const txt = this.add.text(W/2, H/2, 'WAVE ' + wave + ' INCOMING!', {
      fontFamily: 'Orbitron', fontSize: '32px', fontStyle: 'bold',
      color: '#ff4444', stroke: '#000', strokeThickness: 6
    }).setOrigin(0.5).setAlpha(0).setDepth(50);

    this.tweens.add({
      targets: txt,
      alpha: { from: 0, to: 1 },
      scaleX: { from: 0.6, to: 1 },
      scaleY: { from: 0.6, to: 1 },
      duration: 400,
      ease: 'Back.easeOut',
      yoyo: true,
      hold: 1200,
      onComplete: () => txt.destroy()
    });
  }
}
