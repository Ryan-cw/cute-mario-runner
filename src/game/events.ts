import Phaser from 'phaser';

export interface HudSnapshot {
  score: number;
  coins: number;
  lives: number;
  level: number;
  combo: number;
  timeLeft: number;
  hint: string;
}

export interface EndSnapshot {
  won: boolean;
  score: number;
}

export interface ToastSnapshot {
  message: string;
}

export type SoundCue =
  | 'jump'
  | 'coin'
  | 'stomp'
  | 'goal'
  | 'damage'
  | 'rocket'
  | 'boss_hit'
  | 'boss_defeat';

export interface SoundSnapshot {
  cue: SoundCue;
}

export const EVENT_HUD = 'hud:update';
export const EVENT_TOAST = 'hud:toast';
export const EVENT_GAME_END = 'game:end';
export const EVENT_SOUND = 'audio:cue';

export const gameEvents = new Phaser.Events.EventEmitter();
