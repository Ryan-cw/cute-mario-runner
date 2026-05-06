# Super Q 萌冒险

一款使用 `Phaser + TypeScript + Vite` 开发的马里奥式横版闯关小游戏。

## 亮点

- Q萌角色与糖果风场景（程序化绘制贴图）
- 三个完整关卡：`糖果草地`、`彩虹城堡`、`星辉火山`
- 核心玩法：跑跳、踩怪、金币收集、终点通关
- 趣味机制：移动平台、弹簧、隐藏金币砖块、连击加分
- 新怪物：Q萌南瓜怪（吞掉角色会掉生命）
- 新道具：飞行火箭（触碰后高速冲向终点区域）
- 终章挑战：第3关 Boss 机制（击败后终点解锁）
- 音频系统：背景音乐 + 跳跃/踩怪/金币/受伤/Boss/通关音效
- DOM HUD 与移动端虚拟按键，兼容桌面与手机

## 启动

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
npm run preview
```

## 操作

- 移动：`A / D` 或 `← / →`
- 跳跃：`W / Space / ↑`
- 移动端：屏幕下方虚拟按键
- 重开：顶部 `重新开始` 按钮或键盘 `R`

## 项目结构

- `src/game/scenes/BootScene.ts`: 运行时贴图生成与启动
- `src/game/scenes/LevelScene.ts`: 主玩法场景与关卡逻辑
- `src/game/scenes/EndScene.ts`: 结算与重开
- `src/game/audio.ts`: WebAudio 背景音乐与音效合成
- `src/game/levels.ts`: 关卡数据
- `src/game/simulation.ts`: 分数、生命、连击等规则
- `src/main.ts`: Phaser 初始化与 DOM HUD/触控按键
