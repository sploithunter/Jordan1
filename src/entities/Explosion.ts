import { Entity } from './Entity';
import type { Vec2 } from '../types';
import { easeOutQuad, easeInQuad, distance } from '../utils/math';

export type ExplosionPhase = 'expanding' | 'holding' | 'contracting' | 'done';

export class Explosion extends Entity {
  currentRadius: number = 0;
  maxRadius: number;
  phase: ExplosionPhase = 'expanding';
  elapsed: number = 0;

  static readonly EXPAND_DURATION = 0.3;
  static readonly HOLD_DURATION = 0.4;
  static readonly CONTRACT_DURATION = 0.3;

  constructor(position: Vec2, maxRadius: number) {
    super(position);
    this.maxRadius = maxRadius;
  }

  update(dt: number): void {
    if (this.phase === 'done') return;

    this.elapsed += dt;

    if (this.phase === 'expanding') {
      const t = Math.min(this.elapsed / Explosion.EXPAND_DURATION, 1);
      this.currentRadius = this.maxRadius * easeOutQuad(t);
      if (this.elapsed >= Explosion.EXPAND_DURATION) {
        this.elapsed -= Explosion.EXPAND_DURATION;
        this.phase = 'holding';
        this.currentRadius = this.maxRadius;
      }
    } else if (this.phase === 'holding') {
      this.currentRadius = this.maxRadius;
      if (this.elapsed >= Explosion.HOLD_DURATION) {
        this.elapsed -= Explosion.HOLD_DURATION;
        this.phase = 'contracting';
      }
    } else if (this.phase === 'contracting') {
      const t = Math.min(this.elapsed / Explosion.CONTRACT_DURATION, 1);
      this.currentRadius = this.maxRadius * (1 - easeInQuad(t));
      if (this.elapsed >= Explosion.CONTRACT_DURATION) {
        this.phase = 'done';
        this.currentRadius = 0;
        this.active = false;
      }
    }
  }

  isActive(): boolean {
    return this.phase !== 'done';
  }

  containsPoint(point: Vec2): boolean {
    return distance(this.position, point) <= this.currentRadius;
  }

  render(_ctx: CanvasRenderingContext2D): void {
    // Rendering handled by RenderSystem
  }

  reset(): void {
    super.reset();
    this.currentRadius = 0;
    this.phase = 'expanding';
    this.elapsed = 0;
  }
}
