import type { SoundCue } from './events';

export class GameAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private unlocked = false;

  public unlockAndStart(): void {
    const ctx = this.getContext();
    if (!ctx) {
      return;
    }

    void ctx.resume();
    this.unlocked = true;
    this.startBackgroundMusic();
  }

  public playCue(cue: SoundCue): void {
    if (!this.unlocked) {
      return;
    }

    switch (cue) {
      case 'jump':
        this.playTone(520, 0.08, 'triangle', 0.08, 0.88);
        this.playTone(740, 0.06, 'triangle', 0.05, 1.06);
        break;
      case 'coin':
        this.playTone(900, 0.06, 'square', 0.06);
        this.playTone(1280, 0.08, 'square', 0.05, 1.03);
        break;
      case 'stomp':
        this.playTone(260, 0.1, 'sawtooth', 0.09, 0.82);
        break;
      case 'goal':
        this.playTone(660, 0.08, 'triangle', 0.07);
        this.playTone(820, 0.09, 'triangle', 0.07, 1.08);
        this.playTone(1040, 0.14, 'triangle', 0.07, 1.14);
        break;
      case 'damage':
        this.playTone(280, 0.11, 'sawtooth', 0.08, 0.72);
        this.playTone(220, 0.1, 'sawtooth', 0.06, 0.72);
        break;
      case 'rocket':
        this.playTone(300, 0.16, 'square', 0.07, 1.7);
        this.playTone(460, 0.18, 'square', 0.06, 1.6);
        this.playTone(620, 0.2, 'square', 0.06, 1.45);
        break;
      case 'boss_hit':
        this.playTone(180, 0.08, 'sawtooth', 0.1);
        this.playTone(230, 0.05, 'square', 0.06, 1.2);
        break;
      case 'boss_defeat':
        this.playTone(350, 0.1, 'triangle', 0.08);
        this.playTone(480, 0.12, 'triangle', 0.08, 1.1);
        this.playTone(640, 0.16, 'triangle', 0.08, 1.2);
        this.playTone(860, 0.24, 'triangle', 0.08, 1.25);
        break;
      default:
        break;
    }
  }

  private startBackgroundMusic(): void {
    if (this.bgmTimer !== null) {
      return;
    }

    const beatMs = 340;

    this.playBgmStep();
    this.bgmTimer = window.setInterval(() => {
      this.playBgmStep();
    }, beatMs);
  }

  private playBgmStep(): void {
    const melody = [
      523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 659.25,
      698.46, 783.99, 932.33, 783.99, 698.46, 659.25, 587.33, 523.25,
    ];

    const bass = [130.81, 146.83, 164.81, 146.83, 130.81, 164.81, 174.61, 146.83];

    const idx = this.bgmStep % melody.length;
    const bassIdx = this.bgmStep % bass.length;

    this.playTone(melody[idx], 0.22, 'triangle', 0.04, 1.01, 0.015);

    if (this.bgmStep % 2 === 0) {
      this.playTone(bass[bassIdx], 0.26, 'sine', 0.032, 1, 0.02);
    }

    this.bgmStep += 1;
  }

  private getContext(): AudioContext | null {
    if (this.context) {
      return this.context;
    }

    const AudioContextCtor =
      window.AudioContext ??
      ((window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ?? null);

    if (!AudioContextCtor) {
      return null;
    }

    this.context = new AudioContextCtor();
    this.master = this.context.createGain();
    this.master.gain.value = 0.42;
    this.master.connect(this.context.destination);

    return this.context;
  }

  private playTone(
    frequency: number,
    duration: number,
    type: OscillatorType,
    gainLevel: number,
    pitchEnd = 1,
    delaySec = 0,
  ): void {
    const ctx = this.getContext();
    if (!ctx || !this.master || ctx.state !== 'running') {
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const now = ctx.currentTime + delaySec;
    const end = now + duration;

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(50, frequency * pitchEnd), end);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + Math.min(0.03, duration * 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(gain);
    gain.connect(this.master);

    osc.start(now);
    osc.stop(end + 0.02);
  }
}
