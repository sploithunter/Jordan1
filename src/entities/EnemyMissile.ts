import { Entity } from './Entity';
import type { Vec2 } from '../types';
import { distance, lerpVec2, subtract, normalize, add, scale } from '../utils/math';

export type EnemyMissileType = 'standard' | 'mirv' | 'smart' | 'emp';

export class EnemyMissile extends Entity {
  origin: Vec2;
  target: Vec2;
  progress: number = 0;
  arrived: boolean = false;
  speed: number;
  type: EnemyMissileType;
  splitAltitude: number;
  hasSplit: boolean = false;
  points: number;
  trail: Vec2[] = [];
  private totalDistance: number;

  constructor(
    origin: Vec2,
    target: Vec2,
    speed: number,
    type: EnemyMissileType = 'standard',
    splitAltitude: number = 0.5,
  ) {
    super({ ...origin });
    this.origin = { ...origin };
    this.target = { ...target };
    this.speed = speed;
    this.type = type;
    this.splitAltitude = splitAltitude;
    this.totalDistance = distance(origin, target);
    this.points = this.getBasePoints();
  }

  private getBasePoints(): number {
    switch (this.type) {
      case 'standard': return 25;
      case 'mirv': return 50;
      case 'smart': return 75;
      case 'emp': return 100;
      default: return 25;
    }
  }

  shouldSplit(): boolean {
    return this.type === 'mirv' && !this.hasSplit && this.progress >= this.splitAltitude;
  }

  split(): EnemyMissile[] {
    if (!this.shouldSplit()) return [];
    this.hasSplit = true;
    this.active = false;

    const children: EnemyMissile[] = [];
    const numChildren = 2 + Math.floor(Math.random() * 2); // 2-3
    const spreadX = 80;

    for (let i = 0; i < numChildren; i++) {
      const offsetX = (i - (numChildren - 1) / 2) * spreadX;
      const childTarget: Vec2 = {
        x: this.target.x + offsetX,
        y: this.target.y,
      };
      const child = new EnemyMissile(
        { ...this.position },
        childTarget,
        this.speed * 1.1,
        'standard',
      );
      child.points = 25;
      children.push(child);
    }
    return children;
  }

  evade(explosions: { position: Vec2; currentRadius: number; isActive(): boolean }[]): void {
    if (this.type !== 'smart') return;

    for (const exp of explosions) {
      if (!exp.isActive()) continue;
      const dist = distance(this.position, exp.position);
      const dangerRadius = exp.currentRadius + 60;
      if (dist < dangerRadius && dist > 0) {
        const away = normalize(subtract(this.position, exp.position));
        const nudge = scale(away, this.speed * 0.02);
        this.position = add(this.position, nudge);
      }
    }
  }

  update(dt: number): void {
    if (this.arrived) return;

    const distanceMoved = this.speed * dt;
    this.progress += distanceMoved / this.totalDistance;

    if (this.progress >= 1) {
      this.progress = 1;
      this.arrived = true;
    }

    this.trail.push({ ...this.position });
    this.position = lerpVec2(this.origin, this.target, this.progress);

    if (this.trail.length > 15) {
      this.trail.shift();
    }
  }

  render(_ctx: CanvasRenderingContext2D): void {
    // Rendering handled by RenderSystem
  }

  reset(): void {
    super.reset();
    this.progress = 0;
    this.arrived = false;
    this.hasSplit = false;
    this.trail = [];
  }
}
