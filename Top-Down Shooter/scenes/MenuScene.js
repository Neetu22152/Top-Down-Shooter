class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }

  create() {
    const W = this.scale.width, H = this.scale.height;

    // Background tiles
    for (let x = 0; x < W; x += 64)
      for (let y = 0; y < H; y += 64)
        this.add.image(x, y, 'ground').setOrigin(0).setAlpha(0.6);

    // Dark overlay
    this.add.rectangle(W/2, H/2, W, H, 0x000000, 0.55);

    // Title
    this.add.text(W/2, H/2 - 160, 'BATTLE', {
      fontFamily: 'Orbitron',
      fontSize: '80px',
      fontStyle: 'bold',
      color: '#ff4444',
      stroke: '#000',
      strokeThickness: 8
    }).setOrigin(0.5);

    this.add.text(W/2, H/2 - 80, 'ZONE', {
      fontFamily: 'Orbitron',
      fontSize: '80px',
      fontStyle: 'bold',
      color: '#ffdd00',
      stroke: '#000',
      strokeThickness: 8
    }).setOrigin(0.5);

    this.add.text(W/2, H/2 - 20, 'Top-Down Battle Royale', {
      fontFamily: 'Share Tech Mono',
      fontSize: '18px',
      color: '#aaffaa',
    }).setOrigin(0.5);

    // Controls info
    const controls = [
      '🎮  WASD or Arrow Keys — Move',
      '🖱️   Mouse — Aim',
      '🖱️   Left Click — Shoot',
      '💊  Walk over Medkit — Heal',
      '🔫  Walk over Ammo — Reload',
      '⚠️   Stay inside the Blue Zone!',
    ];
    controls.forEach((line, i) => {
      this.add.text(W/2, H/2 + 60 + i * 28, line, {
        fontFamily: 'Share Tech Mono',
        fontSize: '14px',
        color: '#cccccc',
      }).setOrigin(0.5);
    });

    // Start button
    const btn = this.add.rectangle(W/2, H/2 + 260, 220, 52, 0xff4444, 1)
      .setInteractive({ useHandCursor: true });
    const btnText = this.add.text(W/2, H/2 + 260, 'DROP IN', {
      fontFamily: 'Orbitron',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    btn.on('pointerover', () => btn.setFillStyle(0xff6666));
    btn.on('pointerout',  () => btn.setFillStyle(0xff4444));
    btn.on('pointerdown', () => {
      this.cameras.main.fade(400, 0, 0, 0);
      this.time.delayedCall(400, () => this.scene.start('GameScene'));
    });

    // Pulse animation on button
    this.tweens.add({
      targets: [btn, btnText],
      scaleX: 1.04, scaleY: 1.04,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.cameras.main.fadeIn(500);
  }
}
