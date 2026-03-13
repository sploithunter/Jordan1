import { Entity } from './Entity';
import type { EnemyMissile } from './EnemyMissile';
import type { Vec2 } from '../types';
import { distance } from '../utils/math';

export class LaserBeam extends Entity {
  start: Vec2;
  end: Vec2;
  duration: number;
  elapsed: number = 0;
  hitRadius: number = 10;

  constructor(start: Vec2, end: Vec2, duration: number = 0.5) {
    super({ ...start });
    this.start = { ...start };
    this.end = { ...end };
    this.duration = duration;
  }

  update(dt: number): void {
    this.elapsed += dt;
    if (this.elapsed >= this.duration) {
      this.active = false;
    }
  }

  checkIntersection(missile: EnemyMissile): boolean {
    if (!this.active || !missile.active || missile.arrived) return false;
    return this.pointToSegmentDistance(missile.position) <= this.hitRadius;
  }

  private pointToSegmentDistance(point: Vec2): number {
    const dx = this.end.x - this.start.x;
    const dy = this.end.y - this.start.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return distance(point, this.start);
    let t = ((point.x - this.start.x) * dx + (point.y - this.start.y) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const proj = { x: this.start.x + t * dx, y: this.start.y + t * dy };
    return distance(point, proj);
  }

  render(_ctx: CanvasRenderingContext2D): void {
    // Rendering handled by RenderSystem
  }

  reset(): void {
    super.reset();
    this.elapsed = 0;
  }
}
