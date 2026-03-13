import { Entity } from './Entity';
import type { Vec2 } from '../types';
import { distance, lerpVec2 } from '../utils/math';

export class CounterMissile extends Entity {
  origin: Vec2;
  target: Vec2;
  progress: number = 0;
  arrived: boolean = false;
  trail: Vec2[] = [];
  speed: number;
  blastRadius: number;
  private totalDistance: number;

  constructor(origin: Vec2, target: Vec2, speed: number, blastRadius: number) {
    super({ ...origin });
    this.origin = { ...origin };
    this.target = { ...target };
    this.speed = speed;
    this.blastRadius = blastRadius;
    this.totalDistance = distance(origin, target);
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

    // Limit trail length
    if (this.trail.length > 20) {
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
    this.trail = [];
  }
}
