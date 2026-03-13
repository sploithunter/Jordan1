import { GameState } from '../types';
import type { Vec2 } from '../types';
import { City } from '../entities/City';
import { Battery } from '../entities/Battery';
import { CounterMissile } from '../entities/CounterMissile';
import { EnemyMissile } from '../entities/EnemyMissile';
import { Explosion } from '../entities/Explosion';
import { Bomber } from '../entities/Bomber';
import { PulseMine } from '../entities/PulseMine';
import { ClusterShot } from '../entities/ClusterShot';
import { AudioSystem } from '../systems/AudioSystem';
import { CollisionSystem } from '../systems/CollisionSystem';
import { RenderSystem } from '../systems/RenderSystem';
import { ParticleSystem } from '../systems/ParticleSystem';
import { HUD, type WaveBonusBreakdown } from '../ui/HUD';
import { MenuScreen } from '../ui/MenuScreen';
import { UpgradeScreen } from '../ui/UpgradeScreen';
import { Input } from './Input';
import { FiringController } from './FiringController';
import { ResponsiveManager } from './ResponsiveManager';
import { Scoring } from './Scoring';
import { SpecialWeapons } from './SpecialWeapons';
import { UpgradeState } from './UpgradeState';
import { WaveManager } from './WaveManager';
import { getSectorTheme, type SectorTheme } from '../data/themes';
import { saveHighScore, loadHighScore } from '../utils/storage';

export class Game {
  // Canvas
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  width: number = 0;
  height: number = 0;

  // State
  state: GameState = GameState.MENU;

  // Entities
  batteries: Battery[] = [];
  cities: City[] = [];
  counterMissiles: CounterMissile[] = [];
  enemyMissiles: EnemyMissile[] = [];
  explosions: Explosion[] = [];
  bombers: Bomber[] = [];

  // Systems
  audioSystem: AudioSystem = new AudioSystem();
  private collisionSystem: CollisionSystem = new CollisionSystem();
  private renderSystem: RenderSystem = new RenderSystem();
  particleSystem: ParticleSystem = new ParticleSystem();
  responsiveManager: ResponsiveManager = new ResponsiveManager();
  private hud: HUD = new HUD();
  private menuScreen: MenuScreen = new MenuScreen();
  private upgradeScreen: UpgradeScreen = new UpgradeScreen();

  // Controllers and managers
  private input: Input = new Input();
  private firingController!: FiringController;
  scoring: Scoring = new Scoring();
  specialWeapons: SpecialWeapons = new SpecialWeapons();
  upgradeState: UpgradeState = new UpgradeState();
  waveManager!: WaveManager;

  // Cursor position for crosshair
  private cursorPos: Vec2 = { x: 0, y: 0 };
  private showCrosshair: boolean = false;

  // High score
  highScore: number = 0;
  isNewHighScore: boolean = false;

  // Current theme
  private theme: SectorTheme = getSectorTheme(1);

  // Wave ending state
  private waveEndingTimer: number = 0;
  private waveEndingDuration: number = 3.0;
  private waveBonus: WaveBonusBreakdown | null = null;

  // Track when batteries were destroyed (index -> wave number)
  batteryDestroyedAtWave: Record<number, number> = {};

  // Bomber spawn timer
  private bomberSpawnTimer: number = 0;
  private bomberSpawnInterval: number = 8.0;

  init(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.resize();

    this.highScore = loadHighScore();
    this.responsiveManager.update(this.width, this.height);

    this.setupInput();
    this.setupCursorTracking();
  }

  private resize(): void {
    this.width = this.canvas.width;
    this.height = this.canvas.height;
  }

  handleResize(): void {
    this.resize();
    this.responsiveManager.update(this.width, this.height);
    if (this.state !== GameState.MENU) {
      this.layoutEntities();
    }
  }

  private setupInput(): void {
    this.input.attach(this.canvas);

    this.input.onFire((target: Vec2) => {
      if (this.state === GameState.MENU) {
        this.startGame();
        return;
      }
      if (this.state === GameState.GAME_OVER) {
        this.reset();
        this.startGame();
        return;
      }
      if (this.state === GameState.UPGRADING) {
        this.handleUpgradeClick(target);
        return;
      }
      if (this.state === GameState.PLAYING) {
        this.fireAt(target);
      }
    });

    this.input.onPause(() => {
      if (this.state === GameState.PLAYING) {
        this.pause();
      } else if (this.state === GameState.PAUSED) {
        this.resumeGame();
      }
    });
  }

  private setupCursorTracking(): void {
    this.canvas.addEventListener('mousemove', (e: MouseEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      this.cursorPos = {
        x: (e.clientX - rect.left) * (this.canvas.width / rect.width),
        y: (e.clientY - rect.top) * (this.canvas.height / rect.height),
      };
      this.showCrosshair = true;
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.showCrosshair = false;
    });
  }

  startGame(): void {
    this.state = GameState.PLAYING;
    this.scoring.reset();
    this.createEntities();
    this.layoutEntities();

    const targetPositions = this.getTargetPositions();
    this.waveManager = new WaveManager(this.width, targetPositions);
    this.waveManager.startWave();
    this.theme = this.waveManager.getCurrentTheme();

    this.input.setDefenseLineY(this.height * 0.85);
    this.input.enable();
  }

  private createEntities(): void {
    this.batteries = [
      new Battery({ x: 0, y: 0 }, 'left'),
      new Battery({ x: 0, y: 0 }, 'center'),
      new Battery({ x: 0, y: 0 }, 'right'),
    ];
    this.cities = [];
    for (let i = 0; i < 6; i++) {
      this.cities.push(new City({ x: 0, y: 0 }, i));
    }

    this.firingController = new FiringController(this.batteries);

    this.counterMissiles = [];
    this.enemyMissiles = [];
    this.explosions = [];
  }

  private layoutEntities(): void {
    const defenseY = this.height * 0.85;

    // Batteries at ~12.5%, 50%, 87.5% of width
    this.batteries[0].position = { x: this.width * 0.125, y: defenseY };
    this.batteries[1].position = { x: this.width * 0.5, y: defenseY };
    this.batteries[2].position = { x: this.width * 0.875, y: defenseY };

    // 6 cities distributed between batteries
    // Left group (between left battery and center): indices 0, 1, 2
    // Right group (between center battery and right): indices 3, 4, 5
    const leftStart = this.width * 0.125;
    const center = this.width * 0.5;
    const rightEnd = this.width * 0.875;

    // Left group: evenly spaced between left battery and center
    const leftSpacing = (center - leftStart) / 4;
    this.cities[0].position = { x: leftStart + leftSpacing, y: defenseY };
    this.cities[1].position = { x: leftStart + leftSpacing * 2, y: defenseY };
    this.cities[2].position = { x: leftStart + leftSpacing * 3, y: defenseY };

    // Right group: evenly spaced between center battery and right
    const rightSpacing = (rightEnd - center) / 4;
    this.cities[3].position = { x: center + rightSpacing, y: defenseY };
    this.cities[4].position = { x: center + rightSpacing * 2, y: defenseY };
    this.cities[5].position = { x: center + rightSpacing * 3, y: defenseY };

    // Update wave manager target positions
    if (this.waveManager) {
      this.waveManager.updateTargetPositions(this.getTargetPositions());
    }

    // Update input defense line
    this.input.setDefenseLineY(defenseY);
  }

  private getTargetPositions(): Vec2[] {
    const positions: Vec2[] = [];
    for (const city of this.cities) {
      positions.push({ ...city.position });
    }
    for (const battery of this.batteries) {
      positions.push({ ...battery.position });
    }
    return positions;
  }

  private fireAt(target: Vec2): void {
    const missile = this.firingController.fire(target);
    if (missile) {
      this.counterMissiles.push(missile);
      this.audioSystem.playLaunchSound();
    }
  }

  update(dt: number): void {
    // Always update menu animation timer
    this.menuScreen.update(dt);

    // Update animated score counter
    this.hud.updateAnimatedScore(this.scoring.score, dt);

    // Handle WAVE_ENDING state
    if (this.state === GameState.WAVE_ENDING) {
      this.waveEndingTimer += dt;
      if (this.waveEndingTimer >= this.waveEndingDuration) {
        this.finishWaveEnding();
      }
      return;
    }

    if (this.state !== GameState.PLAYING) return;

    // Update batteries (cooldowns, disable timers)
    for (const battery of this.batteries) {
      battery.update(dt);
    }

    // Spawn enemy missiles from wave
    if (this.waveManager.wave) {
      const newEnemies = this.waveManager.wave.update(dt);
      for (const enemy of newEnemies) {
        this.enemyMissiles.push(enemy);
      }
    }

    // Update counter missiles
    for (const missile of this.counterMissiles) {
      if (!missile.active) continue;
      missile.update(dt);

      // Create explosion when counter missile arrives
      if (missile.arrived && missile.active) {
        if (missile instanceof ClusterShot) {
          const subExplosions = missile.detonate();
          for (const exp of subExplosions) {
            this.explosions.push(exp);
          }
        } else {
          const explosion = new Explosion(
            { ...missile.target },
            missile.blastRadius,
          );
          this.explosions.push(explosion);
        }
        missile.active = false;
      }
    }

    // Update enemy missiles
    for (const missile of this.enemyMissiles) {
      if (!missile.active) continue;

      // Smart missiles evade explosions
      if (missile.type === 'smart') {
        missile.evade(this.explosions);
      }

      // MIRV splitting
      if (missile.shouldSplit()) {
        const children = missile.split();
        for (const child of children) {
          this.enemyMissiles.push(child);
        }
      }

      missile.update(dt * this.specialWeapons.getSpeedMultiplier());
    }

    // Update explosions
    for (const explosion of this.explosions) {
      explosion.update(dt);
    }

    // Collision: explosions vs enemy missiles
    this.processExplosionCollisions();

    // Collision: enemy missiles hitting targets
    this.processTargetCollisions();

    // Update bombers (wave 16+)
    this.updateBombers(dt);

    // Update special weapons
    this.specialWeapons.update(dt, this.enemyMissiles);

    // Check pulse mine proximity triggers
    this.checkPulseMines();

    // Check laser beam hits
    this.checkLaserHits();

    // Update particles
    this.particleSystem.update(dt);

    // Clean up inactive entities
    this.cleanup();

    // Check game over
    if (this.checkGameOver()) {
      this.gameOver();
      return;
    }

    // Check wave completion
    this.checkWaveCompletion();
  }

  private processExplosionCollisions(): void {
    const hits = this.collisionSystem.checkExplosionVsMissiles(
      this.explosions,
      this.enemyMissiles,
    );

    for (const hit of hits) {
      hit.missile.active = false;
      this.scoring.addKill(hit.missile.points);
      this.audioSystem.playExplosionSound(Math.random());

      // Chain explosion: destroyed missiles create small explosions
      const chainExplosion = new Explosion(
        { ...hit.missile.position },
        hit.missile.type === 'emp' ? 30 : 15,
      );
      this.explosions.push(chainExplosion);
    }
  }

  private processTargetCollisions(): void {
    const hits = this.collisionSystem.checkMissileVsTargets(
      this.enemyMissiles,
      this.cities,
      this.batteries,
    );

    for (const hit of hits) {
      hit.missile.active = false;

      if (hit.targetType === 'city') {
        (hit.target as City).hit();
        this.audioSystem.playCityDestructionSound();
        // Screen shake on city impact
        this.renderSystem.triggerScreenShake(6, 0.3);
        // Explosion particles
        this.particleSystem.emit({
          position: { ...hit.missile.position },
          count: 15,
          speed: 80,
          lifetime: 0.6,
          color: this.theme.missileColor,
          size: 3,
        });
      } else if (hit.targetType === 'battery') {
        const battery = hit.target as Battery;
        const batteryIndex = this.batteries.indexOf(battery);
        battery.hit();
        // Track when battery was destroyed
        if (batteryIndex >= 0) {
          this.batteryDestroyedAtWave[batteryIndex] = this.waveManager?.currentWave ?? 1;
        }
        // Screen shake on battery impact
        this.renderSystem.triggerScreenShake(8, 0.4);
        this.particleSystem.emit({
          position: { ...hit.missile.position },
          count: 20,
          speed: 100,
          lifetime: 0.8,
          color: this.theme.explosionColor,
          size: 3,
        });
      }

      // EMP disables nearby batteries
      if (hit.missile.type === 'emp') {
        for (const battery of this.batteries) {
          if (!battery.alive) continue;
          const dx = battery.position.x - hit.missile.position.x;
          const dy = battery.position.y - hit.missile.position.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            battery.disable(3);
          }
        }
      }
    }
  }

  private updateBombers(dt: number): void {
    const currentWave = this.waveManager?.currentWave ?? 1;
    if (currentWave < 16) return;

    // Spawn bombers periodically
    this.bomberSpawnTimer += dt;
    if (this.bomberSpawnTimer >= this.bomberSpawnInterval) {
      this.bomberSpawnTimer = 0;
      this.spawnBomber();
    }

    // Update existing bombers
    for (const bomber of this.bombers) {
      if (!bomber.active) continue;
      bomber.update(dt);

      // Drop payload
      if (bomber.shouldDrop()) {
        const defenseY = this.height * 0.85;
        const payload = bomber.createPayload(defenseY);
        this.enemyMissiles.push(payload);
      }

      // Remove if off screen
      if (bomber.isOffScreen(this.width)) {
        bomber.active = false;
      }
    }

    // Check bomber vs explosion collisions
    this.processBomberCollisions();

    // Clean up inactive bombers
    this.bombers = this.bombers.filter((b) => b.active);
  }

  private spawnBomber(): void {
    const direction = Math.random() < 0.5 ? 1 : -1;
    const startX = direction === 1 ? -40 : this.width + 40;
    const altitude = 30 + Math.random() * 80;
    const bomber = new Bomber(
      { x: startX, y: altitude },
      direction as 1 | -1,
      100 + Math.random() * 60,
      2.5 + Math.random() * 2,
      80 + Math.random() * 40,
    );
    this.bombers.push(bomber);
  }

  private processBomberCollisions(): void {
    for (const bomber of this.bombers) {
      if (!bomber.active) continue;
      for (const explosion of this.explosions) {
        if (!explosion.isActive()) continue;
        if (explosion.containsPoint(bomber.position)) {
          const destroyed = bomber.hit();
          if (destroyed) {
            this.scoring.addKill(150);
            this.particleSystem.emit({
              position: { ...bomber.position },
              count: 25,
              speed: 120,
              lifetime: 0.8,
              color: this.theme.explosionColor,
              size: 4,
            });
          }
          break; // One explosion hit per frame
        }
      }
    }
  }

  private checkPulseMines(): void {
    for (const mine of this.specialWeapons.pulseMines) {
      if (!mine.active) continue;
      if (mine.checkProximity(this.enemyMissiles)) {
        const explosion = mine.detonate();
        this.explosions.push(explosion);
        this.renderSystem.triggerScreenShake(5, 0.3);
      }
    }
  }

  private checkLaserHits(): void {
    for (const laser of this.specialWeapons.laserBeams) {
      if (!laser.active) continue;
      for (const missile of this.enemyMissiles) {
        if (!missile.active || missile.arrived) continue;
        if (laser.checkIntersection(missile)) {
          missile.active = false;
          this.scoring.addKill(missile.points);
        }
      }
    }
  }

  fireSpecialWeapon(type: string, target: Vec2): void {
    if (type === 'emp_burst') {
      this.specialWeapons.activateEMPBurst();
    } else if (type === 'pulse_mine') {
      this.specialWeapons.placePulseMine(target);
    } else if (type === 'laser') {
      const battery = this.firingController.findNearestBattery(target.x);
      if (battery) {
        this.specialWeapons.fireLaser({ ...battery.position }, target);
      }
    } else if (type === 'cluster_shot') {
      const battery = this.firingController.findNearestBattery(target.x);
      if (battery && battery.canFire()) {
        battery.consumeAmmo();
        const shot = this.specialWeapons.fireClusterShot(
          { ...battery.position },
          target,
          battery.speed,
          battery.blastRadius,
        );
        if (shot) {
          this.counterMissiles.push(shot);
        }
      }
    }
  }

  private cleanup(): void {
    this.counterMissiles = this.counterMissiles.filter(
      (m) => m.active && !m.arrived,
    );
    this.enemyMissiles = this.enemyMissiles.filter(
      (m) => m.active && !m.arrived,
    );
    this.explosions = this.explosions.filter((e) => e.isActive());
  }

  private checkGameOver(): boolean {
    const aliveCities = this.cities.filter((c) => c.alive).length;
    return aliveCities === 0;
  }

  private checkWaveCompletion(): void {
    if (!this.waveManager.wave) return;

    const activeEnemies = this.enemyMissiles.length;
    const activeExplosions = this.explosions.length;
    const activeBombers = this.bombers.filter((b) => b.active).length;

    if (this.waveManager.wave.isComplete(activeEnemies, activeExplosions) && activeBombers === 0) {
      this.completeWave();
    }
  }

  private completeWave(): void {
    // Calculate wave bonus
    const survivingCities = this.cities.filter((c) => c.alive).length;
    const remainingAmmo = this.batteries.reduce((sum, b) => sum + b.ammo, 0);
    const multiplier = this.scoring.multiplier;
    const cityBonus = Math.floor(survivingCities * 100 * multiplier);
    const ammoBonus = Math.floor(remainingAmmo * 10 * multiplier);
    const totalBonus = this.scoring.addWaveBonus(survivingCities, remainingAmmo);

    // Store breakdown for display
    this.waveBonus = {
      cityBonus,
      ammoBonus,
      totalBonus,
      survivingCities,
      remainingAmmo,
    };

    // Enter wave ending state
    this.audioSystem.playWaveCompleteSound();
    this.state = GameState.WAVE_ENDING;
    this.waveEndingTimer = 0;
  }

  private finishWaveEnding(): void {
    // Set credits from current score for upgrade purchasing
    this.upgradeState.credits = this.scoring.score;

    // Transition to upgrade screen
    this.state = GameState.UPGRADING;
    this.waveBonus = null;
  }

  private handleUpgradeClick(pos: Vec2): void {
    // Check continue button first
    if (this.upgradeScreen.isContinueClicked(pos.x, pos.y)) {
      this.finishUpgrading();
      return;
    }

    // Handle upgrade card clicks
    const result = this.upgradeScreen.handleClick(pos.x, pos.y, this.upgradeState);
    if (result.purchased) {
      this.audioSystem.playUpgradePurchaseSound();
      // Deduct from actual score as well
      this.scoring.score = this.upgradeState.credits;
    }
  }

  private finishUpgrading(): void {
    // Sync score with remaining credits
    this.scoring.score = this.upgradeState.credits;

    // Apply upgrades to batteries and cities
    this.upgradeState.applyToBatteries(this.batteries);
    this.upgradeState.applyCityShields(this.cities);

    // Check auto repair
    this.upgradeState.checkAutoRepair(
      this.batteries,
      this.waveManager.currentWave,
      this.batteryDestroyedAtWave,
    );

    // Check reconstruction
    this.upgradeState.checkReconstruction(this.cities, this.waveManager.currentWave);

    // Refill batteries (destroyed batteries stay destroyed unless repaired above)
    for (const battery of this.batteries) {
      if (battery.alive) {
        battery.refill();
      }
    }

    // Advance to next wave
    const { theme } = this.waveManager.nextWave();
    this.theme = theme;
    this.scoring.updateMultiplier(this.waveManager.currentWave);

    // Return to playing
    this.state = GameState.PLAYING;
  }

  gameOver(): void {
    this.state = GameState.GAME_OVER;
    this.input.disable();
    this.audioSystem.playGameOverSound();

    // Update high score
    if (this.scoring.score > this.highScore) {
      this.highScore = this.scoring.score;
      this.isNewHighScore = true;
      saveHighScore(this.highScore);
    } else {
      this.isNewHighScore = false;
    }
  }

  pause(): void {
    this.state = GameState.PAUSED;
  }

  resumeGame(): void {
    this.state = GameState.PLAYING;
  }

  quitToMenu(): void {
    this.reset();
  }

  playAgain(): void {
    this.reset();
    this.startGame();
  }

  reset(): void {
    this.state = GameState.MENU;
    this.batteries = [];
    this.cities = [];
    this.counterMissiles = [];
    this.enemyMissiles = [];
    this.explosions = [];
    this.bombers = [];
    this.particleSystem.clear();
    this.scoring.reset();
    this.specialWeapons.reset();
    this.upgradeState.reset();
    this.hud.resetDisplayScore();
    this.isNewHighScore = false;
    this.waveBonus = null;
    this.waveEndingTimer = 0;
    this.batteryDestroyedAtWave = {};
    this.bomberSpawnTimer = 0;
    this.theme = getSectorTheme(1);
    this.input.enable();
  }

  render(): void {
    this.resize();
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Clear
    this.renderSystem.clear(ctx, w, h);

    if (this.state === GameState.MENU) {
      this.menuScreen.drawTitleScreen(ctx, this.theme);
      return;
    }

    // Apply screen shake
    const shaking = this.renderSystem.applyScreenShake(ctx, 1 / 60);

    // Draw skyline
    this.renderSystem.drawCitySkyline(ctx, w, h, this.theme);

    // Draw ground
    this.renderSystem.drawGround(ctx, w, h, this.theme);

    // Draw cities
    for (const city of this.cities) {
      this.renderSystem.drawCity(ctx, city, this.theme);
    }

    // Draw batteries
    for (const battery of this.batteries) {
      this.renderSystem.drawBattery(ctx, battery, this.theme);
    }

    // Draw explosions (below missiles for layering)
    for (const explosion of this.explosions) {
      this.renderSystem.drawExplosion(ctx, explosion, this.theme);
    }

    // Draw counter missiles
    for (const missile of this.counterMissiles) {
      this.renderSystem.drawCounterMissile(ctx, missile, this.theme);
    }

    // Draw enemy missiles
    for (const missile of this.enemyMissiles) {
      this.renderSystem.drawEnemyMissile(ctx, missile, this.theme);
    }

    // Draw bombers
    for (const bomber of this.bombers) {
      this.renderSystem.drawBomber(ctx, bomber, this.theme);
    }

    // Draw pulse mines
    for (const mine of this.specialWeapons.pulseMines) {
      this.renderSystem.drawPulseMine(ctx, mine, this.theme);
    }

    // Draw laser beams
    for (const laser of this.specialWeapons.laserBeams) {
      this.renderSystem.drawLaserBeam(ctx, laser, this.theme);
    }

    // Draw HUD
    this.hud.drawWaveNumber(ctx, this.waveManager?.currentWave ?? 1, this.theme);
    this.hud.drawScore(ctx, this.scoring.score, this.theme);
    this.hud.drawAmmo(ctx, this.batteries, this.theme);
    this.hud.drawMultiplier(ctx, this.scoring.multiplier, this.theme);
    this.hud.drawCityCount(
      ctx,
      this.cities.filter((c) => c.alive).length,
      this.cities.length,
      this.theme,
    );

    // Draw particles
    this.particleSystem.render(ctx);

    // End screen shake
    if (shaking) {
      this.renderSystem.endScreenShake(ctx);
    }

    // Draw crosshair
    if (this.showCrosshair && this.state === GameState.PLAYING) {
      this.renderSystem.drawCrosshair(ctx, this.cursorPos, this.theme);
    }

    // Overlay states
    if (this.state === GameState.WAVE_ENDING && this.waveBonus) {
      const progress = Math.min(1, this.waveEndingTimer / this.waveEndingDuration);
      this.hud.drawWaveBonusBreakdown(ctx, this.waveBonus, progress, this.theme);
    }

    if (this.state === GameState.PAUSED) {
      this.menuScreen.drawPauseOverlay(ctx, this.theme);
    }

    if (this.state === GameState.GAME_OVER) {
      this.menuScreen.drawGameOverScreen(
        ctx,
        this.scoring.score,
        this.waveManager?.currentWave ?? 1,
        this.highScore,
        this.isNewHighScore,
        this.theme,
      );
    }

    if (this.state === GameState.UPGRADING) {
      this.upgradeScreen.render(ctx, this.upgradeState, this.theme);
    }
  }

  getState(): GameState {
    return this.state;
  }

  getScore(): number {
    return this.scoring.score;
  }

  getWave(): number {
    return this.waveManager?.currentWave ?? 1;
  }

  getAliveCities(): number {
    return this.cities.filter((c) => c.alive).length;
  }

  destroy(): void {
    this.input.detach();
  }
}
