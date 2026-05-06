import Phaser from 'phaser';
import {
  EVENT_HUD,
  EVENT_SOUND,
  EVENT_TOAST,
  gameEvents,
  type HudSnapshot,
  type SoundCue,
} from '../events';
import { virtualInput } from '../input';
import {
  LEVELS,
  type BossDefinition,
  type EnemyDefinition,
  type HiddenBlockDefinition,
  type LevelDefinition,
  type MovingPlatformDefinition,
  type PlatformDefinition,
  type PumpkinDefinition,
  type RocketDefinition,
  type SpringDefinition,
} from '../levels';
import { PlatformerSimulation } from '../simulation';

interface LevelSceneData {
  levelIndex?: number;
}

type DynamicImage = Phaser.Types.Physics.Arcade.ImageWithDynamicBody;
type DynamicSprite = Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
type StaticImage = Phaser.Types.Physics.Arcade.ImageWithStaticBody;

export class LevelScene extends Phaser.Scene {
  private levelIndex = 0;
  private level!: LevelDefinition;
  private simulation!: PlatformerSimulation;

  private player!: DynamicSprite;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private keyW?: Phaser.Input.Keyboard.Key;
  private keySpace?: Phaser.Input.Keyboard.Key;

  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private movingPlatformsGroup!: Phaser.Physics.Arcade.Group;
  private movingPlatforms: DynamicImage[] = [];
  private coins!: Phaser.Physics.Arcade.StaticGroup;
  private enemies!: Phaser.Physics.Arcade.Group;
  private pumpkins!: Phaser.Physics.Arcade.Group;
  private rockets!: Phaser.Physics.Arcade.Group;
  private springs!: Phaser.Physics.Arcade.StaticGroup;
  private hiddenBlocks!: Phaser.Physics.Arcade.StaticGroup;
  private goalZone!: Phaser.GameObjects.Zone;
  private waterHazard!: Phaser.GameObjects.Zone;
  private goalBanner!: Phaser.GameObjects.Image;

  private boss?: DynamicSprite;
  private bossHp = 0;
  private bossDefeated = false;
  private bossStatusText?: Phaser.GameObjects.Text;

  private goalOpen = true;
  private goalHintCooldownUntil = 0;
  private rocketRideUntil = 0;
  private rocketRideTargetX = 0;

  private timeLeftSec = 0;
  private hudAccumulatorMs = 0;
  private previousVirtualJump = false;
  private invulnerableUntil = 0;
  private transitioning = false;
  private currentHint = '';

  public constructor() {
    super('LevelScene');
  }

  public init(data: LevelSceneData): void {
    this.levelIndex = data.levelIndex ?? 0;
    this.level = LEVELS[this.levelIndex];
  }

  public create(): void {
    this.transitioning = false;
    this.invulnerableUntil = 0;
    this.previousVirtualJump = false;
    this.hudAccumulatorMs = 0;
    this.movingPlatforms = [];
    this.goalHintCooldownUntil = 0;
    this.rocketRideUntil = 0;
    this.rocketRideTargetX = 0;
    this.goalOpen = true;
    this.bossDefeated = false;
    this.boss = undefined;

    this.simulation =
      (this.registry.get('simulation') as PlatformerSimulation | undefined) ?? new PlatformerSimulation();
    this.registry.set('simulation', this.simulation);

    this.currentHint = this.simulation.startLevel(this.level.id);
    this.timeLeftSec = this.level.timeLimitSec;

    this.physics.world.setBounds(0, 0, this.level.width, 620);
    this.physics.world.gravity.y = 1100;
    this.physics.world.resume();

    this.cameras.main.setBounds(0, 0, this.level.width, this.scale.height);
    this.cameras.main.setBackgroundColor('#8fd8ff');

    this.buildBackground();
    this.buildWaterHazard();
    this.buildPlatforms(this.level.platforms);
    this.buildMovingPlatforms(this.level.movingPlatforms);
    this.buildCoins();
    this.buildSprings(this.level.springs);
    this.buildHiddenBlocks(this.level.hiddenBlocks);
    this.buildGoal();
    this.buildEnemies(this.level.enemies);
    this.buildPumpkins(this.level.pumpkins);
    this.buildRockets(this.level.rockets);
    this.buildBoss(this.level.boss);
    this.buildPlayer();
    this.prepareInput();
    this.bindCollisions();

    this.emitHud();
    gameEvents.emit(EVENT_TOAST, { message: `${this.level.name} · 出发` });
  }

  public update(time: number, delta: number): void {
    if (this.transitioning) {
      return;
    }

    this.simulation.tick(delta);
    this.updateMovingPlatforms();
    this.updateEnemies();
    this.updatePumpkins();
    this.updateRockets();
    this.updateBoss();

    if (this.isRocketRiding()) {
      this.updateRocketRide();
    } else {
      this.updatePlayerControl();
    }

    this.updatePlayerLook(time);
    this.checkFailureStates();

    this.timeLeftSec -= delta / 1000;
    if (this.timeLeftSec <= 0) {
      this.loseLife('时间到');
      this.timeLeftSec = 0;
    }

    this.hudAccumulatorMs += delta;
    if (this.hudAccumulatorMs >= 120) {
      this.emitHud();
      this.hudAccumulatorMs = 0;
    }
  }

  private buildBackground(): void {
    this.add
      .tileSprite(this.level.width / 2, this.scale.height / 2, this.level.width, this.scale.height, 'bg-sky')
      .setScrollFactor(0);

    this.add
      .tileSprite(this.level.width / 2, 500, this.level.width, 230, 'bg-far-hills')
      .setScrollFactor(0.2)
      .setOrigin(0.5, 1);

    this.add
      .tileSprite(this.level.width / 2, 530, this.level.width, 260, 'bg-near-hills')
      .setScrollFactor(0.45)
      .setOrigin(0.5, 1);
  }

  private buildWaterHazard(): void {
    const waterTopY = 546;
    const waterHeight = 156;

    const water = this.add.rectangle(
      this.level.width / 2,
      waterTopY + waterHeight / 2,
      this.level.width,
      waterHeight,
      0x63d3ff,
      0.56,
    );
    water.setOrigin(0.5);

    const foam = this.add.rectangle(this.level.width / 2, waterTopY + 2, this.level.width, 10, 0xe9fbff, 0.74);
    foam.setOrigin(0.5);

    this.tweens.add({
      targets: [water, foam],
      alpha: { from: 0.5, to: 0.78 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });

    this.waterHazard = this.add.zone(
      this.level.width / 2,
      waterTopY + waterHeight / 2,
      this.level.width,
      waterHeight,
    );
    this.physics.add.existing(this.waterHazard, true);
  }

  private buildPlatforms(platforms: PlatformDefinition[]): void {
    this.platforms = this.physics.add.staticGroup();

    for (const definition of platforms) {
      const texture = this.resolvePlatformTexture(definition.kind);
      const platform = this.platforms.create(definition.x, definition.y, texture) as StaticImage;
      platform.setDisplaySize(definition.width, definition.height);
      platform.refreshBody();
    }
  }

  private buildMovingPlatforms(platforms: MovingPlatformDefinition[]): void {
    this.movingPlatformsGroup = this.physics.add.group({
      allowGravity: false,
      immovable: true,
    });

    for (const definition of platforms) {
      const platform = this.physics.add
        .image(definition.x, definition.y, 'platform-moving')
        .setDisplaySize(definition.width, definition.height)
        .setImmovable(true) as DynamicImage;

      platform.body.setSize(definition.width, definition.height, true);
      platform.body.setAllowGravity(false);
      this.tweens.add({
        targets: platform,
        x: definition.x + definition.travel,
        duration: definition.duration,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });

      this.movingPlatformsGroup.add(platform);
      this.movingPlatforms.push(platform);
    }
  }

  private buildCoins(): void {
    this.coins = this.physics.add.staticGroup();

    for (const coinDef of this.level.coins) {
      const coin = this.coins.create(coinDef.x, coinDef.y, 'coin') as StaticImage;
      coin.setScale(0.82);
      coin.refreshBody();
      this.tweens.add({
        targets: coin,
        y: coin.y - 10,
        duration: 680,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
        delay: Phaser.Math.Between(0, 280),
      });
    }
  }

  private buildSprings(springs: SpringDefinition[]): void {
    this.springs = this.physics.add.staticGroup();

    for (const springDef of springs) {
      const spring = this.springs.create(springDef.x, springDef.y, 'spring') as StaticImage;
      spring.setData('power', springDef.power);
      spring.refreshBody();
    }
  }

  private buildHiddenBlocks(blocks: HiddenBlockDefinition[]): void {
    this.hiddenBlocks = this.physics.add.staticGroup();

    for (const blockDef of blocks) {
      const block = this.hiddenBlocks.create(blockDef.x, blockDef.y, 'hidden-block') as StaticImage;
      block.setAlpha(0.03);
      block.setData('used', false);

      const body = block.body as Phaser.Physics.Arcade.StaticBody;
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
      body.checkCollision.up = true;

      block.refreshBody();
    }
  }

  private buildGoal(): void {
    const pole = this.physics.add.staticImage(this.level.goalX, 410, 'flag-pole') as StaticImage;
    pole.refreshBody();

    this.goalBanner = this.add.image(this.level.goalX + 34, 328, 'flag-banner').setOrigin(0.5);

    this.goalZone = this.add.zone(this.level.goalX + 10, 360, 90, 260);
    this.physics.add.existing(this.goalZone, true);
  }

  private buildEnemies(enemies: EnemyDefinition[]): void {
    this.enemies = this.physics.add.group();

    for (const enemyDef of enemies) {
      const enemy = this.physics.add
        .sprite(enemyDef.x, enemyDef.y, 'enemy-walk-1')
        .setBounce(0.02)
        .setVelocityX(enemyDef.speed) as DynamicSprite;

      enemy.body.setSize(28, 22, true);
      enemy.setData('minX', enemyDef.minX);
      enemy.setData('maxX', enemyDef.maxX);
      enemy.setData('speed', enemyDef.speed);
      enemy.setCollideWorldBounds(false);

      this.enemies.add(enemy);
    }
  }

  private buildPumpkins(pumpkins: PumpkinDefinition[]): void {
    this.pumpkins = this.physics.add.group();

    for (const pumpkinDef of pumpkins) {
      const pumpkin = this.physics.add
        .sprite(pumpkinDef.x, pumpkinDef.y, 'pumpkin-1')
        .setBounce(0.02)
        .setVelocityX(pumpkinDef.speed) as DynamicSprite;

      pumpkin.body.setSize(30, 28, true);
      pumpkin.setData('minX', pumpkinDef.minX);
      pumpkin.setData('maxX', pumpkinDef.maxX);
      pumpkin.setData('speed', pumpkinDef.speed);
      pumpkin.setData('animOffset', Phaser.Math.Between(0, 2000));
      pumpkin.setCollideWorldBounds(false);

      this.pumpkins.add(pumpkin);
    }
  }

  private buildRockets(rockets: RocketDefinition[]): void {
    this.rockets = this.physics.add.group({
      allowGravity: false,
      immovable: true,
    });

    for (const rocketDef of rockets) {
      const rocket = this.physics.add.image(rocketDef.x, rocketDef.y, 'rocket').setScale(0.9) as DynamicImage;
      rocket.body.setAllowGravity(false);
      rocket.body.setSize(56, 22, true);

      const speed = Phaser.Math.Between(130, 170) * (Phaser.Math.Between(0, 1) === 0 ? -1 : 1);
      rocket.setVelocityX(speed);
      rocket.setData('speed', speed);
      rocket.setData('minX', rocketDef.x - 130);
      rocket.setData('maxX', rocketDef.x + 130);
      rocket.setData('targetX', rocketDef.targetX ?? this.level.goalX - 120);
      rocket.setData('boostMs', rocketDef.boostMs ?? 2100);

      this.tweens.add({
        targets: rocket,
        y: rocket.y - 12,
        duration: 650,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });

      this.rockets.add(rocket);
    }
  }

  private buildBoss(bossDef: BossDefinition | undefined): void {
    if (!bossDef) {
      this.goalOpen = true;
      this.bossDefeated = true;
      this.goalBanner.setAlpha(1);
      this.goalBanner.clearTint();

      if (this.bossStatusText) {
        this.bossStatusText.destroy();
        this.bossStatusText = undefined;
      }
      return;
    }

    this.goalOpen = false;
    this.bossDefeated = false;
    this.bossHp = bossDef.hp;

    this.goalBanner.setAlpha(0.35);
    this.goalBanner.setTint(0x8f8f8f);

    this.boss = this.physics.add
      .sprite(bossDef.x, bossDef.y, 'boss-1')
      .setBounce(0.02)
      .setVelocityX(bossDef.speed) as DynamicSprite;

    this.boss.body.setSize(50, 38, true);
    this.boss.setData('minX', bossDef.minX);
    this.boss.setData('maxX', bossDef.maxX);
    this.boss.setData('speed', bossDef.speed);
    this.boss.setCollideWorldBounds(false);

    if (!this.bossStatusText) {
      this.bossStatusText = this.add
        .text(20, 68, '', {
          fontFamily: '"Baloo 2", "Nunito", sans-serif',
          fontSize: '24px',
          color: '#fff5fb',
          stroke: '#6f1d6f',
          strokeThickness: 4,
        })
        .setScrollFactor(0)
        .setDepth(12);
    }

    this.updateBossHud();
  }

  private buildPlayer(): void {
    this.player = this.physics.add.sprite(this.level.spawn.x, this.level.spawn.y, 'hero-idle') as DynamicSprite;
    this.player.setCollideWorldBounds(true);
    this.player.setBounce(0.02);
    this.player.body.setSize(22, 30, true);
    this.player.body.setOffset(10, 14);

    this.cameras.main.startFollow(this.player, true, 0.08, 0.06);
    this.cameras.main.setDeadzone(240, 90);
  }

  private prepareInput(): void {
    this.cursors = this.input.keyboard?.createCursorKeys();

    if (this.input.keyboard) {
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }
  }

  private bindCollisions(): void {
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.player, this.movingPlatformsGroup);

    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.collider(this.enemies, this.movingPlatformsGroup);

    this.physics.add.collider(this.pumpkins, this.platforms);
    this.physics.add.collider(this.pumpkins, this.movingPlatformsGroup);

    if (this.boss) {
      this.physics.add.collider(this.boss, this.platforms);
      this.physics.add.collider(this.boss, this.movingPlatformsGroup);
    }

    this.physics.add.overlap(this.player, this.coins, (_player, coin) => {
      const collected = coin as StaticImage;
      collected.disableBody(true, true);

      const toast = this.simulation.collectCoin();
      this.currentHint = toast;
      this.emitCoinSpark(collected.x, collected.y);
      this.emitSound('coin');
      gameEvents.emit(EVENT_TOAST, { message: toast });
    });

    this.physics.add.collider(this.player, this.enemies, (playerObj, enemyObj) => {
      this.handleEnemyCollision(playerObj as DynamicSprite, enemyObj as DynamicSprite);
    });

    this.physics.add.overlap(this.player, this.pumpkins, (playerObj, pumpkinObj) => {
      this.handlePumpkinCollision(playerObj as DynamicSprite, pumpkinObj as DynamicSprite);
    });

    this.physics.add.overlap(this.player, this.rockets, (_playerObj, rocketObj) => {
      this.handleRocketCollision(rocketObj as DynamicImage);
    });

    if (this.boss) {
      this.physics.add.overlap(this.player, this.boss, (playerObj, bossObj) => {
        this.handleBossCollision(playerObj as DynamicSprite, bossObj as DynamicSprite);
      });
    }

    this.physics.add.overlap(this.player, this.springs, (playerObj, springObj) => {
      this.handleSpringBounce(playerObj as DynamicSprite, springObj as StaticImage);
    });

    this.physics.add.collider(this.player, this.hiddenBlocks, (playerObj, blockObj) => {
      this.handleHiddenBlockHit(playerObj as DynamicSprite, blockObj as StaticImage);
    });

    this.physics.add.overlap(this.player, this.goalZone, () => {
      if (!this.goalOpen) {
        if (this.time.now >= this.goalHintCooldownUntil) {
          this.currentHint = '先击败终点守卫 Boss!';
          gameEvents.emit(EVENT_TOAST, { message: this.currentHint });
          this.goalHintCooldownUntil = this.time.now + 1200;
        }
        return;
      }

      this.handleGoalReached();
    });

    this.physics.add.overlap(this.player, this.waterHazard, () => {
      this.loseLife('掉进水里');
    });
  }

  private updateMovingPlatforms(): void {
    for (const platform of this.movingPlatforms) {
      platform.body.updateFromGameObject();
    }
  }

  private updateEnemies(): void {
    this.enemies.children.iterate((enemyObject) => {
      const enemy = enemyObject as DynamicSprite | null;
      if (!enemy?.active) {
        return true;
      }

      const minX = enemy.getData('minX') as number;
      const maxX = enemy.getData('maxX') as number;
      const speed = enemy.getData('speed') as number;

      if (enemy.x <= minX) {
        enemy.setVelocityX(Math.abs(speed));
        enemy.setFlipX(false);
      } else if (enemy.x >= maxX) {
        enemy.setVelocityX(-Math.abs(speed));
        enemy.setFlipX(true);
      }

      const frame = Math.floor(this.time.now / 180) % 2 === 0 ? 'enemy-walk-1' : 'enemy-walk-2';
      enemy.setTexture(frame);
      return true;
    });
  }

  private updatePumpkins(): void {
    this.pumpkins.children.iterate((pumpkinObject) => {
      const pumpkin = pumpkinObject as DynamicSprite | null;
      if (!pumpkin?.active) {
        return true;
      }

      const minX = pumpkin.getData('minX') as number;
      const maxX = pumpkin.getData('maxX') as number;
      const speed = pumpkin.getData('speed') as number;

      if (pumpkin.x <= minX) {
        pumpkin.setVelocityX(Math.abs(speed));
        pumpkin.setFlipX(false);
      } else if (pumpkin.x >= maxX) {
        pumpkin.setVelocityX(-Math.abs(speed));
        pumpkin.setFlipX(true);
      }

      const offset = pumpkin.getData('animOffset') as number;
      const frame = Math.floor((this.time.now + offset) / 240) % 2 === 0 ? 'pumpkin-1' : 'pumpkin-2';
      pumpkin.setTexture(frame);
      return true;
    });
  }

  private updateRockets(): void {
    this.rockets.children.iterate((rocketObject) => {
      const rocket = rocketObject as DynamicImage | null;
      if (!rocket?.active) {
        return true;
      }

      const minX = rocket.getData('minX') as number;
      const maxX = rocket.getData('maxX') as number;
      const speed = rocket.getData('speed') as number;

      if (rocket.x <= minX) {
        rocket.setVelocityX(Math.abs(speed));
        rocket.setFlipX(false);
      } else if (rocket.x >= maxX) {
        rocket.setVelocityX(-Math.abs(speed));
        rocket.setFlipX(true);
      }

      rocket.setAngle(rocket.body.velocity.x >= 0 ? 0 : 180);
      return true;
    });
  }

  private updateBoss(): void {
    if (!this.boss?.active || this.bossDefeated) {
      return;
    }

    const minX = this.boss.getData('minX') as number;
    const maxX = this.boss.getData('maxX') as number;
    const baseSpeed = this.boss.getData('speed') as number;
    const speed = this.bossHp <= 2 ? baseSpeed * 1.35 : baseSpeed;

    if (this.boss.x <= minX) {
      this.boss.setVelocityX(Math.abs(speed));
      this.boss.setFlipX(false);
    } else if (this.boss.x >= maxX) {
      this.boss.setVelocityX(-Math.abs(speed));
      this.boss.setFlipX(true);
    } else {
      const currentVx = this.boss.body.velocity.x;
      this.boss.setVelocityX(currentVx >= 0 ? Math.abs(speed) : -Math.abs(speed));
    }

    const frame = Math.floor(this.time.now / 170) % 2 === 0 ? 'boss-1' : 'boss-2';
    this.boss.setTexture(frame);
  }

  private updatePlayerControl(): void {
    const leftPressed = Boolean(this.cursors?.left?.isDown) || Boolean(this.keyA?.isDown) || virtualInput.left;
    const rightPressed = Boolean(this.cursors?.right?.isDown) || Boolean(this.keyD?.isDown) || virtualInput.right;

    const axis = Number(rightPressed) - Number(leftPressed);
    const grounded = this.player.body.blocked.down || this.player.body.touching.down;

    if (axis !== 0) {
      this.player.setVelocityX(axis * 225);
      this.player.setFlipX(axis < 0);
    } else {
      this.player.setVelocityX(this.player.body.velocity.x * 0.84);
      if (Math.abs(this.player.body.velocity.x) < 8) {
        this.player.setVelocityX(0);
      }
    }

    const keyboardJump =
      this.isJustDown(this.cursors?.up) ||
      this.isJustDown(this.keyW) ||
      this.isJustDown(this.keySpace) ||
      this.isJustDown(this.cursors?.space);

    const virtualJump = virtualInput.jump && !this.previousVirtualJump;
    this.previousVirtualJump = virtualInput.jump;

    if (grounded && (keyboardJump || virtualJump)) {
      this.player.setVelocityY(-540);
      this.currentHint = '起跳!';
      this.emitSound('jump');
    }
  }

  private updateRocketRide(): void {
    const remaining = this.rocketRideUntil - this.time.now;

    if (remaining > 0) {
      this.player.setVelocityX(780);
      if (this.player.body.velocity.y > 80) {
        this.player.setVelocityY(-80);
      }

      if (this.player.x >= this.rocketRideTargetX - 40) {
        this.rocketRideUntil = this.time.now;
      }
      return;
    }

    this.player.clearTint();
    this.player.setX(Math.max(this.player.x, this.rocketRideTargetX));
    this.player.setVelocityX(260);
    this.player.setVelocityY(-150);
    this.rocketRideUntil = 0;
    this.currentHint = '火箭加速结束，继续冲刺!';
  }

  private updatePlayerLook(time: number): void {
    const movingFast = Math.abs(this.player.body.velocity.x) > 30;
    const grounded = this.player.body.blocked.down || this.player.body.touching.down;

    if (!grounded) {
      this.player.setTexture('hero-jump');
      return;
    }

    if (!movingFast) {
      this.player.setTexture('hero-idle');
      return;
    }

    const runFrame = Math.floor(time / 120) % 2 === 0 ? 'hero-run-1' : 'hero-run-2';
    this.player.setTexture(runFrame);
  }

  private checkFailureStates(): void {
    if (this.player.y > 700) {
      this.loseLife('掉进深坑');
      return;
    }

    if (this.player.x < 0) {
      this.player.setX(0);
    }
  }

  private handleEnemyCollision(player: DynamicSprite, enemy: DynamicSprite): void {
    if (this.isRocketRiding()) {
      enemy.disableBody(true, true);
      return;
    }

    const stomped = player.body.velocity.y > 90 && player.y < enemy.y - 10;

    if (stomped) {
      enemy.disableBody(true, true);
      player.setVelocityY(-410);
      const toast = this.simulation.stompEnemy();
      this.currentHint = toast;
      this.emitSound('stomp');
      gameEvents.emit(EVENT_TOAST, { message: toast });
      this.emitCoinSpark(enemy.x, enemy.y - 16);
      return;
    }

    this.loseLife('被怪物撞到');
  }

  private handlePumpkinCollision(_player: DynamicSprite, pumpkin: DynamicSprite): void {
    if (!pumpkin.active) {
      return;
    }

    if (this.isRocketRiding()) {
      pumpkin.disableBody(true, true);
      return;
    }

    this.tweens.add({
      targets: pumpkin,
      scaleX: 1.18,
      scaleY: 0.84,
      duration: 110,
      yoyo: true,
      ease: 'Quad.out',
    });

    this.loseLife('被南瓜怪吞掉');
  }

  private handleRocketCollision(rocket: DynamicImage): void {
    if (!rocket.active || this.isRocketRiding()) {
      return;
    }

    rocket.disableBody(true, true);

    const boostMs = (rocket.getData('boostMs') as number | undefined) ?? 2100;
    const targetX = (rocket.getData('targetX') as number | undefined) ?? this.level.goalX - 120;

    this.rocketRideUntil = this.time.now + boostMs;
    this.rocketRideTargetX = Math.min(targetX, this.level.goalX - 120);

    this.player.setVelocityX(780);
    this.player.setVelocityY(-240);
    this.player.setTint(0xfff2a9);

    this.invulnerableUntil = this.time.now + boostMs + 260;
    this.currentHint = `${this.simulation.activateRocketBoost()}，直冲终点!`;
    this.emitSound('rocket');
    gameEvents.emit(EVENT_TOAST, { message: this.currentHint });
    this.cameras.main.shake(220, 0.007);
  }

  private handleBossCollision(player: DynamicSprite, boss: DynamicSprite): void {
    if (this.bossDefeated || !boss.active) {
      return;
    }

    if (this.isRocketRiding()) {
      this.damageBoss(boss, 2);
      return;
    }

    const stomped = player.body.velocity.y > 120 && player.y < boss.y - 18;

    if (stomped) {
      player.setVelocityY(-460);
      this.damageBoss(boss, 1);
      return;
    }

    this.loseLife('被Boss击飞');
  }

  private damageBoss(boss: DynamicSprite, damage: number): void {
    this.bossHp -= damage;
    this.bossHp = Math.max(0, this.bossHp);

    boss.setTint(0xffc1f1);
    this.time.delayedCall(120, () => {
      if (boss.active) {
        boss.clearTint();
      }
    });

    boss.setVelocityY(-180);
    const towardPlayer = this.player.x < boss.x ? 1 : -1;
    boss.setVelocityX(220 * towardPlayer);

    this.emitSound('boss_hit');
    this.currentHint = `${this.simulation.hitBoss()} · Boss剩余 ${this.bossHp}`;
    gameEvents.emit(EVENT_TOAST, { message: this.currentHint });
    this.cameras.main.shake(160, 0.006);
    this.updateBossHud();

    if (this.bossHp <= 0) {
      this.defeatBoss(boss);
    }
  }

  private defeatBoss(boss: DynamicSprite): void {
    this.bossDefeated = true;
    this.goalOpen = true;

    this.emitSound('boss_defeat');
    this.currentHint = `${this.simulation.defeatBoss()}，终点已开启!`;
    gameEvents.emit(EVENT_TOAST, { message: this.currentHint });

    boss.disableBody();
    this.tweens.add({
      targets: boss,
      alpha: 0,
      angle: 26,
      duration: 760,
      ease: 'Cubic.out',
      onComplete: () => {
        boss.destroy();
      },
    });

    this.goalBanner.setAlpha(1);
    this.goalBanner.clearTint();
    this.updateBossHud(true);
  }

  private handleSpringBounce(player: DynamicSprite, spring: StaticImage): void {
    const downward = player.body.velocity.y >= 20;
    if (!downward) {
      return;
    }

    const power = (spring.getData('power') as number | undefined) ?? 700;
    player.setVelocityY(-power);

    this.tweens.add({
      targets: spring,
      scaleY: 0.74,
      duration: 90,
      yoyo: true,
      ease: 'Quad.out',
    });

    this.currentHint = '弹簧发射!';
    this.emitSound('jump');
  }

  private handleHiddenBlockHit(player: DynamicSprite, block: StaticImage): void {
    const alreadyUsed = Boolean(block.getData('used'));
    const headBump = player.body.velocity.y < -140 && player.y > block.y;

    if (!headBump || alreadyUsed) {
      return;
    }

    block.setData('used', true);
    block.setAlpha(1);

    const body = block.body as Phaser.Physics.Arcade.StaticBody;
    body.checkCollision.down = true;
    body.checkCollision.left = true;
    body.checkCollision.right = true;

    player.setVelocityY(40);

    const floatingCoin = this.add.image(block.x, block.y - 24, 'coin').setScale(0.8);
    this.tweens.add({
      targets: floatingCoin,
      y: floatingCoin.y - 36,
      alpha: 0,
      duration: 460,
      ease: 'Cubic.out',
      onComplete: () => {
        floatingCoin.destroy();
      },
    });

    const toast = this.simulation.revealHiddenCoin();
    this.currentHint = toast;
    this.emitSound('coin');
    gameEvents.emit(EVENT_TOAST, { message: toast });
  }

  private handleGoalReached(): void {
    if (this.transitioning) {
      return;
    }

    this.transitioning = true;

    const toast = this.simulation.reachGoal(this.timeLeftSec);
    this.currentHint = toast;
    this.emitSound('goal');
    gameEvents.emit(EVENT_TOAST, { message: toast });
    this.emitHud();

    this.physics.world.pause();
    this.player.setVelocity(0, 0);

    this.cameras.main.flash(500, 255, 245, 205);

    this.time.delayedCall(900, () => {
      if (this.levelIndex + 1 < LEVELS.length) {
        this.scene.restart({ levelIndex: this.levelIndex + 1 });
        return;
      }

      this.scene.start('EndScene', {
        won: true,
        score: this.simulation.score,
      });
    });
  }

  private loseLife(reason: string): void {
    if (this.transitioning || this.time.now < this.invulnerableUntil) {
      return;
    }

    const result = this.simulation.takeDamage(reason);
    this.currentHint = result.hint;
    this.emitSound('damage');
    gameEvents.emit(EVENT_TOAST, { message: result.hint });

    if (!result.alive) {
      this.transitioning = true;
      this.scene.start('EndScene', {
        won: false,
        score: this.simulation.score,
      });
      return;
    }

    this.invulnerableUntil = this.time.now + 1300;
    this.rocketRideUntil = 0;
    this.player.clearTint();
    this.player.setPosition(this.level.spawn.x, this.level.spawn.y);
    this.player.setVelocity(0, 0);
    this.timeLeftSec = Math.max(this.timeLeftSec, 20);

    this.cameras.main.shake(280, 0.008);
    this.tweens.add({
      targets: this.player,
      alpha: 0.32,
      duration: 80,
      yoyo: true,
      repeat: 7,
      onComplete: () => {
        this.player.setAlpha(1);
      },
    });

    this.emitHud();
  }

  private emitCoinSpark(x: number, y: number): void {
    const spark = this.add.image(x, y, 'coin').setScale(0.44).setAlpha(0.86);
    this.tweens.add({
      targets: spark,
      y: y - 26,
      alpha: 0,
      scale: 0.18,
      duration: 260,
      ease: 'Quad.out',
      onComplete: () => spark.destroy(),
    });
  }

  private emitHud(): void {
    const hud: HudSnapshot = {
      score: this.simulation.score,
      coins: this.simulation.coins,
      lives: this.simulation.lives,
      level: this.level.id,
      combo: this.simulation.combo,
      timeLeft: Math.max(0, this.timeLeftSec),
      hint: this.currentHint,
    };

    gameEvents.emit(EVENT_HUD, hud);
  }

  private updateBossHud(defeated = false): void {
    if (!this.bossStatusText) {
      return;
    }

    if (defeated) {
      this.bossStatusText.setText('Boss 已击败!');
      return;
    }

    if (!this.boss || this.bossDefeated) {
      this.bossStatusText.setText('');
      return;
    }

    this.bossStatusText.setText(`Boss 耐力: ${this.bossHp}`);
  }

  private resolvePlatformTexture(kind: PlatformDefinition['kind']): string {
    if (kind === 'block') {
      return 'platform-block';
    }

    if (kind === 'candy') {
      return 'platform-candy';
    }

    return 'platform-ground';
  }

  private isJustDown(key: Phaser.Input.Keyboard.Key | undefined): boolean {
    if (!key) {
      return false;
    }
    return Phaser.Input.Keyboard.JustDown(key);
  }

  private emitSound(cue: SoundCue): void {
    gameEvents.emit(EVENT_SOUND, { cue });
  }

  private isRocketRiding(): boolean {
    return this.rocketRideUntil > this.time.now;
  }
}
