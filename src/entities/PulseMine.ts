import { Entity } from './Entity';
import { Explosion } from './Explosion';
import type { EnemyMissile } from './EnemyMissile';
import type { Vec2 } from '../types';
import { distance } from '../utils/math';

export class PulseMine extends Entity {
  triggerRadius: number;
  blastRadius: number;
  detonated: boolean = false;
  pulsePhase: number = 0; // For visual pulsing effect

  constructor(position: Vec2, triggerRadius: number = 80, blastRadius: number = 60) {
    super(position);
    this.triggerRadius = triggerRadius;
    this.blastRadius = blastRadius;
  }

  update(dt: number): void {
    if (this.detonated) return;
    this.pulsePhase += dt * 3; // Pulse animation
  }

  checkProximity(missiles: EnemyMissile[]): boolean {
    if (this.detonated) return false;
    for (const missile of missiles) {
      if (!missile.active || missile.arrived) continue;
      if (distance(this.position, missile.position) <= this.triggerRadius) {
        return true;
      }
    }
    return false;
  }

  detonate(): Explosion {
    this.detonated = true;
    this.active = false;
    return new Explosion({ ...this.position }, this.blastRadius);
  }

  render(_ctx: CanvasRenderingContext2D): void {
    // Rendering handled by RenderSystem
  }

  reset(): void {
    super.reset();
    this.detonated = false;
    this.pulsePhase = 0;
  }
}
