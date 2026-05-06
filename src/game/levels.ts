export interface PlatformDefinition {
  x: number;
  y: number;
  width: number;
  height: number;
  kind?: 'ground' | 'block' | 'candy';
}

export interface MovingPlatformDefinition {
  x: number;
  y: number;
  width: number;
  height: number;
  travel: number;
  duration: number;
}

export interface EnemyDefinition {
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
}

export interface PumpkinDefinition {
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
}

export interface RocketDefinition {
  x: number;
  y: number;
  targetX?: number;
  boostMs?: number;
}

export interface BossDefinition {
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
  hp: number;
}

export interface SpringDefinition {
  x: number;
  y: number;
  power: number;
}

export interface HiddenBlockDefinition {
  x: number;
  y: number;
}

export interface LevelDefinition {
  id: number;
  name: string;
  width: number;
  spawn: { x: number; y: number };
  goalX: number;
  timeLimitSec: number;
  platforms: PlatformDefinition[];
  movingPlatforms: MovingPlatformDefinition[];
  coins: Array<{ x: number; y: number }>;
  enemies: EnemyDefinition[];
  pumpkins: PumpkinDefinition[];
  rockets: RocketDefinition[];
  springs: SpringDefinition[];
  hiddenBlocks: HiddenBlockDefinition[];
  boss?: BossDefinition;
}

export const LEVELS: LevelDefinition[] = [
  {
    id: 1,
    name: '糖果草地',
    width: 3600,
    spawn: { x: 120, y: 380 },
    goalX: 3400,
    timeLimitSec: 125,
    platforms: [
      { x: 420, y: 520, width: 840, height: 100, kind: 'ground' },
      { x: 1690, y: 520, width: 640, height: 100, kind: 'ground' },
      { x: 2780, y: 520, width: 900, height: 100, kind: 'ground' },
      { x: 940, y: 390, width: 220, height: 34, kind: 'candy' },
      { x: 1840, y: 360, width: 240, height: 34, kind: 'candy' },
      { x: 2120, y: 300, width: 180, height: 34, kind: 'block' },
      { x: 3040, y: 360, width: 260, height: 34, kind: 'candy' },
    ],
    movingPlatforms: [
      { x: 1260, y: 405, width: 180, height: 28, travel: 210, duration: 2800 },
      { x: 2400, y: 420, width: 170, height: 28, travel: 160, duration: 2200 },
    ],
    coins: [
      { x: 310, y: 430 },
      { x: 360, y: 430 },
      { x: 410, y: 430 },
      { x: 930, y: 330 },
      { x: 1000, y: 330 },
      { x: 1070, y: 330 },
      { x: 1500, y: 310 },
      { x: 1710, y: 440 },
      { x: 1780, y: 440 },
      { x: 2210, y: 230 },
      { x: 2270, y: 230 },
      { x: 2770, y: 440 },
      { x: 2830, y: 440 },
      { x: 2890, y: 440 },
      { x: 3070, y: 290 },
      { x: 3130, y: 290 },
      { x: 3190, y: 290 },
    ],
    enemies: [
      { x: 690, y: 465, minX: 520, maxX: 860, speed: 58 },
      { x: 1900, y: 465, minX: 1730, maxX: 2100, speed: 62 },
      { x: 2850, y: 465, minX: 2700, maxX: 3250, speed: 68 },
    ],
    pumpkins: [
      { x: 1180, y: 465, minX: 1030, maxX: 1380, speed: 55 },
    ],
    rockets: [
      { x: 2460, y: 270, targetX: 3160, boostMs: 2000 },
    ],
    springs: [
      { x: 780, y: 470, power: 690 },
      { x: 2600, y: 470, power: 740 },
    ],
    hiddenBlocks: [
      { x: 1470, y: 340 },
      { x: 1540, y: 340 },
      { x: 1610, y: 340 },
    ],
  },
  {
    id: 2,
    name: '彩虹城堡',
    width: 4700,
    spawn: { x: 120, y: 380 },
    goalX: 4480,
    timeLimitSec: 150,
    platforms: [
      { x: 520, y: 520, width: 1040, height: 100, kind: 'ground' },
      { x: 1860, y: 520, width: 520, height: 100, kind: 'ground' },
      { x: 2900, y: 520, width: 620, height: 100, kind: 'ground' },
      { x: 3920, y: 520, width: 1050, height: 100, kind: 'ground' },
      { x: 1100, y: 355, width: 220, height: 34, kind: 'candy' },
      { x: 1450, y: 300, width: 220, height: 34, kind: 'block' },
      { x: 2140, y: 350, width: 250, height: 34, kind: 'candy' },
      { x: 3200, y: 300, width: 220, height: 34, kind: 'block' },
      { x: 3600, y: 250, width: 190, height: 34, kind: 'candy' },
    ],
    movingPlatforms: [
      { x: 1480, y: 430, width: 170, height: 28, travel: 280, duration: 3200 },
      { x: 2580, y: 400, width: 180, height: 28, travel: 190, duration: 2500 },
      { x: 3500, y: 390, width: 180, height: 28, travel: 210, duration: 2700 },
    ],
    coins: [
      { x: 320, y: 430 },
      { x: 380, y: 430 },
      { x: 440, y: 430 },
      { x: 500, y: 430 },
      { x: 970, y: 440 },
      { x: 1160, y: 290 },
      { x: 1220, y: 290 },
      { x: 1280, y: 290 },
      { x: 1500, y: 235 },
      { x: 1570, y: 235 },
      { x: 2130, y: 285 },
      { x: 2200, y: 285 },
      { x: 2270, y: 285 },
      { x: 2580, y: 330 },
      { x: 2670, y: 330 },
      { x: 3200, y: 230 },
      { x: 3270, y: 230 },
      { x: 3340, y: 230 },
      { x: 3590, y: 180 },
      { x: 3660, y: 180 },
      { x: 4020, y: 430 },
      { x: 4090, y: 430 },
      { x: 4160, y: 430 },
    ],
    enemies: [
      { x: 700, y: 465, minX: 500, maxX: 980, speed: 62 },
      { x: 1970, y: 465, minX: 1890, maxX: 2320, speed: 72 },
      { x: 3040, y: 465, minX: 2920, maxX: 3430, speed: 78 },
      { x: 4120, y: 465, minX: 3930, maxX: 4440, speed: 82 },
    ],
    pumpkins: [
      { x: 2450, y: 465, minX: 2340, maxX: 2820, speed: 60 },
      { x: 4300, y: 465, minX: 4060, maxX: 4410, speed: 66 },
    ],
    rockets: [
      { x: 1620, y: 248, targetX: 2480, boostMs: 2100 },
      { x: 3380, y: 200, targetX: 4310, boostMs: 2200 },
    ],
    springs: [
      { x: 1680, y: 470, power: 760 },
      { x: 2760, y: 470, power: 730 },
      { x: 3720, y: 470, power: 780 },
    ],
    hiddenBlocks: [
      { x: 1000, y: 320 },
      { x: 3410, y: 350 },
      { x: 3470, y: 350 },
      { x: 3530, y: 350 },
    ],
  },
  {
    id: 3,
    name: '星辉火山',
    width: 5600,
    spawn: { x: 120, y: 380 },
    goalX: 5380,
    timeLimitSec: 190,
    platforms: [
      { x: 420, y: 520, width: 980, height: 100, kind: 'ground' },
      { x: 1720, y: 520, width: 620, height: 100, kind: 'ground' },
      { x: 2840, y: 520, width: 820, height: 100, kind: 'ground' },
      { x: 4200, y: 520, width: 1480, height: 100, kind: 'ground' },
      { x: 900, y: 360, width: 200, height: 34, kind: 'candy' },
      { x: 1320, y: 300, width: 220, height: 34, kind: 'block' },
      { x: 2190, y: 350, width: 220, height: 34, kind: 'candy' },
      { x: 3200, y: 300, width: 260, height: 34, kind: 'block' },
      { x: 4760, y: 250, width: 230, height: 34, kind: 'candy' },
      { x: 5080, y: 300, width: 210, height: 34, kind: 'block' },
    ],
    movingPlatforms: [
      { x: 1450, y: 420, width: 170, height: 28, travel: 260, duration: 2800 },
      { x: 2520, y: 390, width: 190, height: 28, travel: 210, duration: 2500 },
      { x: 3730, y: 400, width: 180, height: 28, travel: 220, duration: 2600 },
    ],
    coins: [
      { x: 300, y: 430 },
      { x: 360, y: 430 },
      { x: 420, y: 430 },
      { x: 860, y: 290 },
      { x: 930, y: 290 },
      { x: 1000, y: 290 },
      { x: 1340, y: 235 },
      { x: 1400, y: 235 },
      { x: 1700, y: 440 },
      { x: 1780, y: 440 },
      { x: 2190, y: 285 },
      { x: 2250, y: 285 },
      { x: 2310, y: 285 },
      { x: 3170, y: 235 },
      { x: 3240, y: 235 },
      { x: 3310, y: 235 },
      { x: 4200, y: 430 },
      { x: 4280, y: 430 },
      { x: 4370, y: 430 },
      { x: 4760, y: 185 },
      { x: 4820, y: 185 },
      { x: 4880, y: 185 },
      { x: 5130, y: 240 },
      { x: 5190, y: 240 },
    ],
    enemies: [
      { x: 780, y: 465, minX: 580, maxX: 1080, speed: 65 },
      { x: 2010, y: 465, minX: 1760, maxX: 2340, speed: 76 },
      { x: 3090, y: 465, minX: 2890, maxX: 3510, speed: 82 },
      { x: 4480, y: 465, minX: 4210, maxX: 4820, speed: 90 },
    ],
    pumpkins: [
      { x: 1160, y: 465, minX: 940, maxX: 1500, speed: 62 },
      { x: 3540, y: 465, minX: 3330, maxX: 3880, speed: 70 },
    ],
    rockets: [
      { x: 2680, y: 240, targetX: 3980, boostMs: 2500 },
    ],
    springs: [
      { x: 1560, y: 470, power: 760 },
      { x: 3910, y: 470, power: 800 },
    ],
    hiddenBlocks: [
      { x: 2520, y: 330 },
      { x: 4980, y: 330 },
      { x: 5040, y: 330 },
    ],
    boss: {
      x: 5070,
      y: 452,
      minX: 4730,
      maxX: 5280,
      speed: 95,
      hp: 5,
    },
  },
];
