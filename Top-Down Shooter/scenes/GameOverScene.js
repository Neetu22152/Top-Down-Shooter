class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOverScene'); }

  init(data) {
    this.finalScore = data.score || 0;
    this.finalKills = data.kills || 0;
    this.finalWave  = data.wave  || 1;
  }

  create() {
    const W = this.scale.width, H = this.scale.height;

    // Dark overlay
    this.add.rectangle(W/2, H/2, W, H, 0x000000, 0.82);

    // Title
    this.add.text(W/2, H/2 - 190, 'YOU WERE', {
      fontFamily: 'Orbitron', fontSize: '28px', color: '#aaaaaa', stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5);

    this.add.text(W/2, H/2 - 140, 'ELIMINATED', {
      fontFamily: 'Orbitron', fontSize: '64px', fontStyle: 'bold',
      color: '#ff4444', stroke: '#000', strokeThickness: 8
    }).setOrigin(0.5);

    // Stats box
    const stats = [
      { label: 'KILLS',    value: this.finalKills,  color: '#ff4444' },
      { label: 'SCORE',    value: this.finalScore,  color: '#ffdd00' },
      { label: 'WAVE',     value: this.finalWave,   color: '#aaffaa' },
    ];

    this.add.rectangle(W/2, H/2 + 30, 320, 140, 0x111111, 0.9)
      .setStrokeStyle(1.5, 0x444444);

    stats.forEach((s, i) => {
      const y = H/2 - 30 + i * 46;
      this.add.text(W/2 - 120, y, s.label, {
        fontFamily: 'Orbitron', fontSize: '14px', color: '#888888'
      }).setOrigin(0, 0.5);
      this.add.text(W/2 + 120, y, String(s.value), {
        fontFamily: 'Orbitron', fontSize: '20px', fontStyle: 'bold', color: s.color
      }).setOrigin(1, 0.5);
    });

    // Buttons
    const makeBtn = (x, y, label, color, callback) => {
      const btn = this.add.rectangle(x, y, 200, 50, color).setInteractive({ useHandCursor: true });
      this.add.text(x, y, label, {
        fontFamily: 'Orbitron', fontSize: '16px', fontStyle: 'bold', color: '#fff'
      }).setOrigin(0.5);
      btn.on('pointerover', () => btn.setFillStyle(Phaser.Display.Color.ValueToColor(color).lighten(20).color));
      btn.on('pointerout',  () => btn.setFillStyle(color));
      btn.on('pointerdown', () => {
        this.cameras.main.fade(400, 0, 0, 0);
        this.time.delayedCall(400, callback);
      });
    };

    makeBtn(W/2 - 110, H/2 + 160, 'PLAY AGAIN', 0xff4444, () => {
      this.scene.start('GameScene');
    });
    makeBtn(W/2 + 110, H/2 + 160, 'MAIN MENU', 0x333333, () => {
      this.scene.start('MenuScene');
    });

    this.cameras.main.fadeIn(500);
  }
}
