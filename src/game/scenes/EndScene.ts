import Phaser from 'phaser';
import { EVENT_GAME_END, gameEvents } from '../events';
import { PlatformerSimulation } from '../simulation';

interface EndSceneData {
  won?: boolean;
  score?: number;
}

export class EndScene extends Phaser.Scene {
  public constructor() {
    super('EndScene');
  }

  public create(data: EndSceneData): void {
    const won = Boolean(data.won);
    const score = data.score ?? 0;

    gameEvents.emit(EVENT_GAME_END, { won, score });

    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor(won ? '#a8f7c9' : '#ffe4d7');

    this.add
      .text(width / 2, height / 2 - 76, won ? '完美通关!' : '闯关失败', {
        fontFamily: '"Baloo 2", "Nunito", sans-serif',
        fontSize: '56px',
        color: won ? '#0d7b4f' : '#b3512f',
        stroke: '#ffffff',
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 4, `最终得分: ${score}`, {
        fontFamily: '"Nunito", sans-serif',
        fontSize: '30px',
        color: '#2f3748',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 72, '点击屏幕或按空格重新开始', {
        fontFamily: '"Nunito", sans-serif',
        fontSize: '24px',
        color: '#4f5f76',
      })
      .setOrigin(0.5);

    this.input.keyboard?.once('keydown-SPACE', () => {
      this.restartGame();
    });

    this.input.once('pointerdown', () => {
      this.restartGame();
    });
  }

  private restartGame(): void {
    const simulation = this.registry.get('simulation') as PlatformerSimulation | undefined;
    simulation?.resetForNewRun();
    this.scene.start('LevelScene', { levelIndex: 0 });
  }
}
