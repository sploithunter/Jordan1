import { EnemyMissile } from '../entities/EnemyMissile';
import type { EnemyMissileType } from '../entities/EnemyMissile';
import type { WaveConfig } from '../data/waves';
import type { Vec2 } from '../types';
import type { Random } from '../types';
import { GameRandom } from '../types';

export class Wave {
  private config: WaveConfig;
  private spawnTimer: number = 0;
  private spawned: number = 0;
  allSpawned: boolean = false;
  private canvasWidth: number;
  private targetPositions: Vec2[];
  private random: Random;

  constructor(config: WaveConfig, canvasWidth: number, targetPositions: Vec2[], random?: Random) {
    this.config = config;
    this.canvasWidth = canvasWidth;
    this.targetPositions = targetPositions;
    this.random = random || new GameRandom();
  }

  update(dt: number): EnemyMissile[] {
    if (this.allSpawned) return [];

    this.spawnTimer += dt;
    const newMissiles: EnemyMissile[] = [];

    while (this.spawnTimer >= this.config.spawnInterval && this.spawned < this.config.missileCount) {
      this.spawnTimer -= this.config.spawnInterval;
      const missile = this.spawnMissile();
      newMissiles.push(missile);
      this.spawned++;
    }

    if (this.spawned >= this.config.missileCount) {
      this.allSpawned = true;
    }

    return newMissiles;
  }

  private spawnMissile(): EnemyMissile {
    const type = this.pickType();
    const originX = this.random.range(50, this.canvasWidth - 50);
    const origin: Vec2 = { x: originX, y: -10 };
    const target = this.targetPositions[Math.floor(this.random.next() * this.targetPositions.length)];
    const speed = this.config.missileSpeed * (0.8 + this.random.next() * 0.4);

    return new EnemyMissile(origin, target, speed, type);
  }

  private pickType(): EnemyMissileType {
    const types = this.config.enemyTypes;
    if (types.length === 1) return types[0];
    // Weight toward standard
    if (this.random.next() < 0.6) return 'standard';
    return types[Math.floor(this.random.next() * types.length)];
  }

  isComplete(activeEnemies: number, activeExplosions: number): boolean {
    return this.allSpawned && activeEnemies === 0 && activeExplosions === 0;
  }
}
