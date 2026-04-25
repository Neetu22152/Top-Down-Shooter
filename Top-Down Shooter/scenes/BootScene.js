class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }

  create() {
    // ── PLAYER (green soldier) ──
    const pg = this.make.graphics({ x: 0, y: 0, add: false });
    // body
    pg.fillStyle(0x2ecc71); pg.fillCircle(16, 16, 10);
    // head
    pg.fillStyle(0xf0c080); pg.fillCircle(16, 8, 6);
    // gun
    pg.fillStyle(0x333333); pg.fillRect(20, 13, 12, 4);
    pg.generateTexture('player', 32, 32); pg.destroy();

    // ── ENEMY (red soldier) ──
    const eg = this.make.graphics({ x: 0, y: 0, add: false });
    eg.fillStyle(0xe74c3c); eg.fillCircle(16, 16, 10);
    eg.fillStyle(0xf0c080); eg.fillCircle(16, 8, 6);
    eg.fillStyle(0x555555); eg.fillRect(20, 13, 12, 4);
    eg.generateTexture('enemy', 32, 32); eg.destroy();

    // ── BULLET ──
    const bg = this.make.graphics({ x: 0, y: 0, add: false });
    bg.fillStyle(0xffdd00); bg.fillRect(0, 0, 10, 4);
    bg.generateTexture('bullet', 10, 4); bg.destroy();

    // ── ENEMY BULLET ──
    const ebg = this.make.graphics({ x: 0, y: 0, add: false });
    ebg.fillStyle(0xff4444); ebg.fillRect(0, 0, 10, 4);
    ebg.generateTexture('enemyBullet', 10, 4); ebg.destroy();

    // ── TREES (obstacles) ──
    const tg = this.make.graphics({ x: 0, y: 0, add: false });
    tg.fillStyle(0x1a5c2a); tg.fillCircle(20, 20, 18);
    tg.fillStyle(0x145220); tg.fillCircle(20, 20, 12);
    tg.fillStyle(0x5c3a1a); tg.fillRect(17, 32, 6, 10);
    tg.generateTexture('tree', 40, 42); tg.destroy();

    // ── ROCK ──
    const rg = this.make.graphics({ x: 0, y: 0, add: false });
    rg.fillStyle(0x7f8c8d); rg.fillEllipse(20, 16, 36, 28);
    rg.fillStyle(0x95a5a6); rg.fillEllipse(14, 12, 16, 10);
    rg.generateTexture('rock', 40, 32); rg.destroy();

    // ── CRATE (loot) ──
    const cg = this.make.graphics({ x: 0, y: 0, add: false });
    cg.fillStyle(0xd4890a); cg.fillRect(0, 0, 28, 28);
    cg.fillStyle(0xf0a820); cg.fillRect(2, 2, 24, 24);
    cg.lineStyle(2, 0x8b5e0a); cg.strokeRect(0, 0, 28, 28);
    cg.fillStyle(0x8b5e0a); cg.fillRect(12, 0, 4, 28); cg.fillRect(0, 12, 28, 4);
    cg.generateTexture('crate', 28, 28); cg.destroy();

    // ── MEDKIT ──
    const mg = this.make.graphics({ x: 0, y: 0, add: false });
    mg.fillStyle(0xffffff); mg.fillRect(0, 0, 24, 24);
    mg.fillStyle(0xe74c3c); mg.fillRect(9, 4, 6, 16); mg.fillRect(4, 9, 16, 6);
    mg.generateTexture('medkit', 24, 24); mg.destroy();

    // ── AMMO PACK ──
    const ag = this.make.graphics({ x: 0, y: 0, add: false });
    ag.fillStyle(0x3498db); ag.fillRect(0, 0, 22, 18);
    ag.fillStyle(0xffdd00);
    for (let i = 0; i < 3; i++) { ag.fillRect(4 + i * 6, 4, 4, 10); }
    ag.generateTexture('ammo', 22, 18); ag.destroy();

    // ── GROUND TILE ──
    const gg = this.make.graphics({ x: 0, y: 0, add: false });
    gg.fillStyle(0x2d4a1e); gg.fillRect(0, 0, 64, 64);
    gg.fillStyle(0x264019);
    for (let i = 0; i < 8; i++) {
      gg.fillRect(
        Phaser.Math.Between(0, 56), Phaser.Math.Between(0, 56),
        Phaser.Math.Between(4, 10), Phaser.Math.Between(2, 5)
      );
    }
    gg.generateTexture('ground', 64, 64); gg.destroy();

    // ── ZONE RING (safe zone indicator) ──
    const zg = this.make.graphics({ x: 0, y: 0, add: false });
    zg.lineStyle(3, 0x00ffff, 0.8); zg.strokeCircle(8, 8, 6);
    zg.generateTexture('zoneMarker', 16, 16); zg.destroy();

    // ── EXPLOSION PARTICLES ──
    const xg = this.make.graphics({ x: 0, y: 0, add: false });
    xg.fillStyle(0xff8800); xg.fillCircle(4, 4, 4);
    xg.generateTexture('spark', 8, 8); xg.destroy();

    this.scene.start('MenuScene');
  }
}
