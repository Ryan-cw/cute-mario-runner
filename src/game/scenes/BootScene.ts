import Phaser from 'phaser';
import { PlatformerSimulation } from '../simulation';

export class BootScene extends Phaser.Scene {
  public constructor() {
    super('BootScene');
  }

  public create(): void {
    this.createRuntimeTextures();

    const simulation = this.registry.get('simulation') as PlatformerSimulation | undefined;
    simulation?.resetForNewRun();

    this.scene.start('LevelScene', { levelIndex: 0 });
  }

  private createRuntimeTextures(): void {
    this.createTexture('bg-sky', 1024, 540, (g) => {
      g.fillGradientStyle(0x8fd8ff, 0x8fd8ff, 0xd9f5ff, 0xd9f5ff, 1);
      g.fillRect(0, 0, 1024, 540);

      g.fillStyle(0xffffff, 0.35);
      g.fillEllipse(210, 110, 230, 80);
      g.fillEllipse(560, 140, 280, 95);
      g.fillEllipse(890, 95, 240, 78);
    });

    this.createTexture('bg-far-hills', 512, 190, (g) => {
      g.fillStyle(0x96df9c, 1);
      g.fillEllipse(70, 190, 180, 120);
      g.fillEllipse(200, 190, 190, 140);
      g.fillEllipse(340, 190, 200, 130);
      g.fillEllipse(460, 190, 190, 115);
    });

    this.createTexture('bg-near-hills', 320, 220, (g) => {
      g.fillStyle(0x68c972, 1);
      g.fillEllipse(40, 220, 190, 140);
      g.fillEllipse(150, 220, 220, 170);
      g.fillEllipse(280, 220, 210, 150);

      g.fillStyle(0x84d98e, 0.5);
      g.fillEllipse(100, 205, 80, 45);
      g.fillEllipse(220, 195, 100, 50);
    });

    this.createTexture('platform-ground', 128, 64, (g) => {
      g.fillStyle(0x69d85f, 1);
      g.fillRoundedRect(0, 0, 128, 20, 10);
      g.fillStyle(0x9b6a3f, 1);
      g.fillRoundedRect(0, 16, 128, 48, 8);
      g.fillStyle(0xf6d28c, 0.45);
      g.fillCircle(20, 40, 6);
      g.fillCircle(52, 52, 5);
      g.fillCircle(90, 36, 4);
      g.fillCircle(112, 48, 5);
    });

    this.createTexture('platform-block', 128, 64, (g) => {
      g.fillStyle(0xffc96c, 1);
      g.fillRoundedRect(0, 0, 128, 64, 8);
      g.lineStyle(3, 0xde8e3e, 1);
      g.strokeRoundedRect(4, 4, 120, 56, 6);
      g.lineStyle(2, 0xde8e3e, 0.8);
      g.lineBetween(32, 8, 32, 56);
      g.lineBetween(64, 8, 64, 56);
      g.lineBetween(96, 8, 96, 56);
    });

    this.createTexture('platform-candy', 128, 64, (g) => {
      g.fillStyle(0xff8eb8, 1);
      g.fillRoundedRect(0, 0, 128, 24, 12);
      g.fillStyle(0xfff2f6, 1);
      g.fillRoundedRect(0, 20, 128, 44, 8);
      g.fillStyle(0xffbfd4, 0.8);
      g.fillCircle(24, 41, 7);
      g.fillCircle(54, 53, 6);
      g.fillCircle(88, 38, 5);
      g.fillCircle(112, 50, 6);
    });

    this.createTexture('platform-moving', 128, 32, (g) => {
      g.fillStyle(0x75ddff, 1);
      g.fillRoundedRect(0, 0, 128, 32, 8);
      g.lineStyle(4, 0x2b8bb7, 1);
      g.strokeRoundedRect(2, 2, 124, 28, 8);
    });

    this.createTexture('coin', 36, 36, (g) => {
      g.fillStyle(0xffd44a, 1);
      g.fillCircle(18, 18, 15);
      g.lineStyle(4, 0xf6a200, 1);
      g.strokeCircle(18, 18, 13);
      g.fillStyle(0xfff1a8, 1);
      g.fillCircle(12, 12, 4);
    });

    this.createTexture('spring', 38, 30, (g) => {
      g.fillStyle(0xf16f6f, 1);
      g.fillRoundedRect(0, 18, 38, 12, 5);
      g.lineStyle(4, 0xbde9ff, 1);
      g.lineBetween(6, 20, 6, 8);
      g.lineBetween(14, 20, 14, 6);
      g.lineBetween(22, 20, 22, 8);
      g.lineBetween(30, 20, 30, 6);
      g.fillStyle(0x8cc6ff, 1);
      g.fillRoundedRect(4, 0, 30, 8, 4);
    });

    this.createTexture('hidden-block', 48, 42, (g) => {
      g.fillStyle(0xffd28a, 1);
      g.fillRoundedRect(0, 0, 48, 42, 8);
      g.lineStyle(3, 0xd1853a, 1);
      g.strokeRoundedRect(2, 2, 44, 38, 6);
      g.fillStyle(0xd1853a, 1);
      g.fillCircle(24, 21, 5);
    });

    this.createTexture('flag-pole', 20, 220, (g) => {
      g.fillStyle(0xf7f7f7, 1);
      g.fillRoundedRect(8, 0, 8, 220, 4);
      g.fillStyle(0xfff6a0, 1);
      g.fillCircle(12, 8, 8);
      g.fillStyle(0xfff3d2, 1);
      g.fillRoundedRect(2, 212, 18, 8, 2);
    });

    this.createTexture('flag-banner', 60, 44, (g) => {
      g.fillStyle(0xff7a96, 1);
      g.fillRoundedRect(0, 0, 54, 32, 4);
      g.fillTriangle(54, 8, 60, 16, 54, 24);
      g.fillStyle(0xffd6e2, 1);
      g.fillCircle(20, 15, 8);
      g.fillStyle(0xff7a96, 1);
      g.fillCircle(20, 15, 4);
    });

    this.createHeroFrame('hero-idle', 0xff6f8e, 0);
    this.createHeroFrame('hero-run-1', 0xff6f8e, 2);
    this.createHeroFrame('hero-run-2', 0xff6f8e, -2);
    this.createHeroFrame('hero-jump', 0xff6f8e, -1, true);

    this.createEnemyFrame('enemy-walk-1', 0x6a4fcb, 0);
    this.createEnemyFrame('enemy-walk-2', 0x6a4fcb, 2);

    this.createPumpkinFrame('pumpkin-1', 0xffa048, 0);
    this.createPumpkinFrame('pumpkin-2', 0xffa048, 1);
    this.createRocketFrame('rocket');
    this.createBossFrame('boss-1', 0xd14dff, 0);
    this.createBossFrame('boss-2', 0xd14dff, 2);
  }

  private createHeroFrame(key: string, color: number, legOffset: number, jumping = false): void {
    this.createTexture(key, 42, 48, (g) => {
      g.fillStyle(0x2a2a2a, 0.25);
      g.fillEllipse(22, 43, 22, 8);

      g.fillStyle(color, 1);
      g.fillRoundedRect(10, 18, 24, 21, 10);

      g.fillStyle(0xffd8bf, 1);
      g.fillCircle(21, 14, 10);
      g.fillStyle(0xff9eb5, 1);
      g.fillRoundedRect(9, 2, 26, 9, 5);
      g.fillStyle(0xff6b88, 1);
      g.fillRect(14, 3, 16, 4);

      g.fillStyle(0x2a2a2a, 1);
      g.fillCircle(17, 14, 2);
      g.fillCircle(24, 14, 2);
      g.lineStyle(2, 0xb66d71, 1);
      g.strokeLineShape(new Phaser.Geom.Line(17, 19, 24, 19));

      g.fillStyle(0xffffff, 1);
      g.fillCircle(7, 22, 4);
      g.fillCircle(35, 22, 4);

      g.fillStyle(0xff8ea5, 0.9);
      g.fillCircle(14, 17, 2);
      g.fillCircle(28, 17, 2);

      g.fillStyle(0x4c3a7f, 1);
      const legY = jumping ? 37 : 38;
      g.fillRoundedRect(12 + legOffset, legY, 8, 9, 3);
      g.fillRoundedRect(22 - legOffset, legY, 8, 9, 3);
    });
  }

  private createEnemyFrame(key: string, color: number, toothOffset: number): void {
    this.createTexture(key, 40, 34, (g) => {
      g.fillStyle(0x2a2a2a, 0.24);
      g.fillEllipse(20, 30, 24, 8);

      g.fillStyle(color, 1);
      g.fillRoundedRect(5, 8, 30, 20, 10);

      g.fillStyle(0xffffff, 1);
      g.fillCircle(14, 15, 5);
      g.fillCircle(26, 15, 5);

      g.fillStyle(0x1f2350, 1);
      g.fillCircle(14, 15, 2);
      g.fillCircle(26, 15, 2);

      g.fillStyle(0xffffff, 1);
      g.fillTriangle(17 + toothOffset, 24, 21 + toothOffset, 24, 19 + toothOffset, 30);
      g.fillTriangle(22 + toothOffset, 24, 26 + toothOffset, 24, 24 + toothOffset, 30);
    });
  }

  private createPumpkinFrame(key: string, color: number, eyeShift: number): void {
    this.createTexture(key, 48, 44, (g) => {
      g.fillStyle(0x2a2a2a, 0.24);
      g.fillEllipse(24, 38, 30, 8);

      g.fillStyle(color, 1);
      g.fillCircle(24, 22, 18);
      g.lineStyle(2, 0xe27b2f, 0.9);
      g.lineBetween(24, 6, 24, 38);
      g.lineBetween(15, 10, 15, 34);
      g.lineBetween(33, 10, 33, 34);

      g.fillStyle(0x57a05f, 1);
      g.fillRoundedRect(19, 0, 10, 8, 3);

      g.fillStyle(0x33201a, 1);
      g.fillTriangle(14 + eyeShift, 17, 19 + eyeShift, 13, 19 + eyeShift, 21);
      g.fillTriangle(34 + eyeShift, 17, 29 + eyeShift, 13, 29 + eyeShift, 21);

      g.lineStyle(3, 0x5a2717, 1);
      g.beginPath();
      g.moveTo(13, 28);
      g.lineTo(18, 30);
      g.lineTo(22, 27);
      g.lineTo(26, 30);
      g.lineTo(30, 27);
      g.lineTo(35, 29);
      g.strokePath();
    });
  }

  private createRocketFrame(key: string): void {
    this.createTexture(key, 64, 34, (g) => {
      g.fillStyle(0x2a2a2a, 0.2);
      g.fillEllipse(30, 30, 40, 8);

      g.fillStyle(0xfff3f7, 1);
      g.fillRoundedRect(8, 9, 40, 16, 8);
      g.fillTriangle(48, 9, 61, 17, 48, 25);
      g.fillStyle(0x6fbbff, 1);
      g.fillCircle(24, 17, 5);

      g.fillStyle(0xff7ea2, 1);
      g.fillTriangle(12, 24, 18, 30, 8, 30);
      g.fillTriangle(40, 24, 48, 30, 36, 30);

      g.fillStyle(0xffbf52, 1);
      g.fillTriangle(7, 14, 1, 17, 7, 20);
      g.fillStyle(0xff6a3b, 0.8);
      g.fillTriangle(2, 14, -4, 17, 2, 20);
    });
  }

  private createBossFrame(key: string, color: number, mouthShift: number): void {
    this.createTexture(key, 76, 66, (g) => {
      g.fillStyle(0x2a2a2a, 0.26);
      g.fillEllipse(38, 58, 46, 10);

      g.fillStyle(color, 1);
      g.fillRoundedRect(11, 18, 54, 34, 16);

      g.fillStyle(0xffffff, 1);
      g.fillCircle(27, 30, 8);
      g.fillCircle(49, 30, 8);

      g.fillStyle(0x1b1038, 1);
      g.fillCircle(27, 30, 4);
      g.fillCircle(49, 30, 4);

      g.fillStyle(0xff9df8, 1);
      g.fillTriangle(20, 16, 28, 6, 33, 18);
      g.fillTriangle(43, 18, 48, 6, 56, 16);

      g.lineStyle(4, 0x2d153f, 1);
      g.beginPath();
      g.moveTo(23 + mouthShift, 43);
      g.lineTo(31 + mouthShift, 47);
      g.lineTo(39 + mouthShift, 42);
      g.lineTo(48 + mouthShift, 47);
      g.lineTo(54 + mouthShift, 42);
      g.strokePath();
    });
  }

  private createTexture(
    key: string,
    width: number,
    height: number,
    draw: (graphics: Phaser.GameObjects.Graphics) => void,
  ): void {
    if (this.textures.exists(key)) {
      return;
    }

    const graphics = this.add.graphics();
    draw(graphics);
    graphics.generateTexture(key, width, height);
    graphics.destroy();
  }
}
