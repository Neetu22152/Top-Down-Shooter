# BattleZone 🎮 — Free Fire Style Top-Down Shooter

A browser-based top-down battle royale built with **Phaser 3**.

## 🚀 Quick Start in VS Code

1. Open this folder in VS Code
2. Install the **Live Server** extension (by Ritwick Dey)
3. Right-click `index.html` → **"Open with Live Server"**
4. Game opens in your browser automatically!

> No npm, no build step — just open and play.

---

## 🎮 Controls

| Key | Action |
|-----|--------|
| `W A S D` or Arrow Keys | Move |
| Mouse | Aim |
| Left Click / Hold | Shoot |
| Walk over 💊 Medkit | Heal +25 HP |
| Walk over 🔵 Ammo | +15 Bullets |

---

## 🔥 Features

- **Top-down shooter** with mouse aiming
- **Enemy AI** that chases and shoots back
- **Shrinking Blue Zone** — stay inside or take damage
- **Wave system** — enemies get tougher each wave
- **Loot drops** — medkits and ammo from enemies and map
- **Minimap** — shows your position and enemy locations
- **HP bars** on enemies
- **Floating damage numbers**
- **Particle effects** for bullets and hits
- **Game Over screen** with kills, score, and wave reached

---

## 📁 File Structure

```
freefire-game/
├── index.html          ← Entry point
├── style.css           ← Page styling
├── main.js             ← Phaser config
└── scenes/
    ├── BootScene.js    ← Generates all textures
    ├── MenuScene.js    ← Main menu
    ├── GameScene.js    ← Core gameplay
    ├── UIScene.js      ← HUD overlay
    └── GameOverScene.js← End screen
```

---

## 💡 How to Extend

- **Add new weapons** — change `fireRate` and bullet speed in `GameScene.js`
- **Add more maps** — edit `spawnObstacles()` in `GameScene.js`
- **Add sound** — use `this.sound.add()` in each scene
- **Multiplayer** — integrate Socket.io as a server
- **Mobile controls** — add on-screen joystick with a virtual gamepad library
