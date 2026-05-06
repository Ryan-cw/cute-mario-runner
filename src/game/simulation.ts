export class PlatformerSimulation {
  public score = 0;
  public coins = 0;
  public lives = 4;
  public combo = 0;
  public currentLevel = 1;

  private comboGraceMs = 0;

  public resetForNewRun(): void {
    this.score = 0;
    this.coins = 0;
    this.lives = 4;
    this.combo = 0;
    this.currentLevel = 1;
    this.comboGraceMs = 0;
  }

  public startLevel(level: number): string {
    this.currentLevel = level;
    this.combo = 0;
    this.comboGraceMs = 0;
    return `第 ${level} 关开始`; 
  }

  public tick(deltaMs: number): void {
    if (this.comboGraceMs <= 0) {
      return;
    }

    this.comboGraceMs -= deltaMs;
    if (this.comboGraceMs <= 0) {
      this.combo = 0;
    }
  }

  public collectCoin(): string {
    this.coins += 1;
    this.extendCombo(1600);

    const points = 120 + this.combo * 15;
    this.score += points;

    return this.combo >= 4
      ? `金币连击 x${this.combo}`
      : `+${points} 分`;
  }

  public stompEnemy(): string {
    this.extendCombo(2200);

    const points = 240 + this.combo * 30;
    this.score += points;

    return this.combo >= 3
      ? `漂亮连踩 x${this.combo}`
      : `击败敌人 +${points}`;
  }

  public revealHiddenCoin(): string {
    this.extendCombo(1800);
    this.coins += 1;
    this.score += 180;
    return '发现隐藏金币';
  }

  public activateRocketBoost(): string {
    this.score += 360;
    this.combo = 0;
    this.comboGraceMs = 0;
    return '火箭加速 +360';
  }

  public hitBoss(): string {
    this.score += 420;
    return 'Boss受击 +420';
  }

  public defeatBoss(): string {
    this.score += 2600;
    this.combo = 0;
    this.comboGraceMs = 0;
    return 'Boss击败 +2600';
  }

  public reachGoal(timeLeftSec: number): string {
    const bonus = Math.max(0, Math.floor(timeLeftSec) * 25);
    this.score += 1000 + bonus;
    this.combo = 0;
    this.comboGraceMs = 0;
    return `通关奖励 +${1000 + bonus}`;
  }

  public takeDamage(reason: string): { alive: boolean; hint: string } {
    this.lives -= 1;
    this.combo = 0;
    this.comboGraceMs = 0;

    if (this.lives > 0) {
      return {
        alive: true,
        hint: `${reason}，剩余 ${this.lives} 条命`,
      };
    }

    return {
      alive: false,
      hint: '冒险结束，再来一局吧',
    };
  }

  private extendCombo(extraWindowMs: number): void {
    this.combo += 1;
    this.comboGraceMs = Math.max(this.comboGraceMs, extraWindowMs);
  }
}
