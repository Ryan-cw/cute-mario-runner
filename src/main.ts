import Phaser from 'phaser';
import './style.css';
import {
  EVENT_GAME_END,
  EVENT_HUD,
  EVENT_SOUND,
  EVENT_TOAST,
  gameEvents,
  type EndSnapshot,
  type HudSnapshot,
  type SoundSnapshot,
  type ToastSnapshot,
} from './game/events';
import { GameAudio } from './game/audio';
import { resetVirtualInput, setVirtualControl } from './game/input';
import { EndScene } from './game/scenes/EndScene';
import { BootScene } from './game/scenes/BootScene';
import { LevelScene } from './game/scenes/LevelScene';
import { PlatformerSimulation } from './game/simulation';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) {
  throw new Error('Could not find #app root node.');
}

app.innerHTML = `
  <div class="arcade-page">
    <header class="top-bar">
      <div class="brand">
        <span class="brand-badge">Q</span>
        <div>
          <h1>Super Q 萌冒险</h1>
          <p>冲刺 · 踩怪 · 收集 · 通关</p>
        </div>
      </div>
      <div class="hud" id="hud-panel" aria-live="polite">
        <span id="hud-level">关卡 1</span>
        <span id="hud-score">分数 0</span>
        <span id="hud-coins">金币 0</span>
        <span id="hud-lives">生命 4</span>
        <span id="hud-time">时间 0</span>
        <span id="hud-combo">连击 x0</span>
        <button id="quick-restart-btn" class="hud-restart" type="button">重新开始</button>
      </div>
    </header>

    <main class="game-wrap">
      <section class="stage-panel">
        <div id="game-root" role="application" aria-label="Super Q 萌冒险 游戏区域"></div>
        <div id="hint-bubble" class="hint-bubble">准备开跑!</div>
      </section>

      <aside class="guide-panel">
        <h2>操作说明</h2>
        <ul>
          <li>键盘: <strong>A / D</strong> 或 <strong>← / →</strong> 移动</li>
          <li>键盘: <strong>W / Space / ↑</strong> 跳跃</li>
          <li>技巧: 踩怪可连击，南瓜怪会吞掉角色</li>
          <li>火箭: 碰到后会高速冲向终点区域</li>
          <li>目标: 收集金币并抵达终点旗帜</li>
        </ul>
        <p>新增: 背景音乐与音效、第三关 Boss 挑战。</p>
      </aside>
    </main>

    <section class="touch-controls" aria-label="移动端操作按键">
      <button data-control="left" aria-label="向左">◀</button>
      <button data-control="right" aria-label="向右">▶</button>
      <button data-control="jump" class="jump" aria-label="跳跃">跳</button>
    </section>

    <div id="end-modal" class="end-modal hidden" role="dialog" aria-modal="true" aria-live="assertive">
      <div class="end-card">
        <h3 id="end-title">通关成功</h3>
        <p id="end-score">最终得分: 0</p>
        <button id="restart-btn">再来一局</button>
      </div>
    </div>
  </div>
`;

function requireElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Missing required DOM node: ${selector}`);
  }
  return element;
}

const levelEl = requireElement<HTMLElement>('#hud-level');
const scoreEl = requireElement<HTMLElement>('#hud-score');
const coinsEl = requireElement<HTMLElement>('#hud-coins');
const livesEl = requireElement<HTMLElement>('#hud-lives');
const timeEl = requireElement<HTMLElement>('#hud-time');
const comboEl = requireElement<HTMLElement>('#hud-combo');
const hintBubbleEl = requireElement<HTMLElement>('#hint-bubble');
const endModalEl = requireElement<HTMLElement>('#end-modal');
const endTitleEl = requireElement<HTMLElement>('#end-title');
const endScoreEl = requireElement<HTMLElement>('#end-score');
const restartBtn = requireElement<HTMLButtonElement>('#restart-btn');
const quickRestartBtn = requireElement<HTMLButtonElement>('#quick-restart-btn');

const simulation = new PlatformerSimulation();
const audio = new GameAudio();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-root',
  width: 960,
  height: 540,
  backgroundColor: '#8fd8ff',
  scene: [BootScene, LevelScene, EndScene],
  antialias: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 960,
    height: 540,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 1100 },
      debug: false,
    },
  },
  callbacks: {
    postBoot: (bootedGame) => {
      bootedGame.registry.set('simulation', simulation);
    },
  },
});

let toastTimer: number | undefined;

function updateHud(snapshot: HudSnapshot): void {
  levelEl.textContent = `关卡 ${snapshot.level}`;
  scoreEl.textContent = `分数 ${snapshot.score}`;
  coinsEl.textContent = `金币 ${snapshot.coins}`;
  livesEl.textContent = `生命 ${snapshot.lives}`;
  timeEl.textContent = `时间 ${Math.ceil(snapshot.timeLeft)}`;
  comboEl.textContent = `连击 x${snapshot.combo}`;

  if (snapshot.hint) {
    hintBubbleEl.textContent = snapshot.hint;
  }
}

function showToast(toast: ToastSnapshot): void {
  hintBubbleEl.textContent = toast.message;
  hintBubbleEl.classList.add('show');

  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    hintBubbleEl.classList.remove('show');
  }, 1200);
}

function showEndModal(payload: EndSnapshot): void {
  endTitleEl.textContent = payload.won ? '恭喜通关!' : '再接再厉!';
  endScoreEl.textContent = `最终得分: ${payload.score}`;
  endModalEl.classList.remove('hidden');
}

function hideEndModal(): void {
  endModalEl.classList.add('hidden');
}

gameEvents.on(EVENT_HUD, updateHud);
gameEvents.on(EVENT_TOAST, showToast);
gameEvents.on(EVENT_GAME_END, showEndModal);
gameEvents.on(EVENT_SOUND, (sound: SoundSnapshot) => {
  audio.playCue(sound.cue);
});

const unlockAudio = (): void => {
  audio.unlockAndStart();
};

window.addEventListener('pointerdown', unlockAudio, { once: true });
window.addEventListener('keydown', unlockAudio, { once: true });
window.addEventListener('touchstart', unlockAudio, { once: true, passive: true });

function restartRun(): void {
  audio.unlockAndStart();
  hideEndModal();
  resetVirtualInput();
  simulation.resetForNewRun();

  if (game.scene.isActive('EndScene')) {
    game.scene.stop('EndScene');
  }
  if (game.scene.isActive('LevelScene')) {
    game.scene.stop('LevelScene');
  }
  if (game.scene.isActive('BootScene')) {
    game.scene.stop('BootScene');
  }

  game.scene.start('BootScene');
}

restartBtn.addEventListener('click', () => {
  restartRun();
});

quickRestartBtn.addEventListener('click', () => {
  restartRun();
});

window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'r') {
    event.preventDefault();
    restartRun();
  }
});

const controlButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.touch-controls button'));

for (const button of controlButtons) {
  const control = button.dataset.control;
  if (control !== 'left' && control !== 'right' && control !== 'jump') {
    continue;
  }

  const setPressed = (pressed: boolean): void => {
    setVirtualControl(control, pressed);
    button.classList.toggle('pressed', pressed);
  };

  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    setPressed(true);
  });

  button.addEventListener('pointerup', () => {
    setPressed(false);
  });

  button.addEventListener('pointerleave', () => {
    setPressed(false);
  });

  button.addEventListener('pointercancel', () => {
    setPressed(false);
  });

  button.addEventListener(
    'touchstart',
    (event) => {
      event.preventDefault();
    },
    { passive: false },
  );
}

window.addEventListener('pointerup', () => {
  resetVirtualInput();
  for (const button of controlButtons) {
    button.classList.remove('pressed');
  }
});
