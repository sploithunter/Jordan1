import { Particle } from '../entities/Particle';
import type { Vec2 } from '../types';

export interface ParticleEmitConfig {
  position: Vec2;
  count: number;
  speed: number;
  lifetime: number;
  color: string;
  size?: number;
  spread?: number;  // angle spread in radians, default full circle
  direction?: number; // base direction in radians
  mode?: 'burst' | 'stream';
}

export class ParticleSystem {
  private particles: Particle[] = [];
  private streamConfigs: ParticleEmitConfig[] = [];
  private streamTimers: number[] = [];

  static readonly BUDGET = 500;

  emit(config: ParticleEmitConfig): void {
    if (config.mode === 'stream') {
      this.streamConfigs.push(config);
      this.streamTimers.push(0);
      return;
    }

    // Burst mode (default)
    const spread = config.spread ?? Math.PI * 2;
    const baseDir = config.direction ?? 0;
    const size = config.size ?? 2;

    for (let i = 0; i < config.count; i++) {
      const angle = baseDir - spread / 2 + Math.random() * spread;
      const spd = config.speed * (0.5 + Math.random() * 0.5);
      const velocity: Vec2 = {
        x: Math.cos(angle) * spd,
        y: Math.sin(angle) * spd,
      };
      const particle = new Particle(
        { ...config.position },
        velocity,
        config.lifetime * (0.5 + Math.random() * 0.5),
        config.color,
        size,
      );
      this.particles.push(particle);
    }

    this.enforceBudget();
  }

  update(dt: number): void {
    // Process stream emitters
    for (let i = this.streamConfigs.length - 1; i >= 0; i--) {
      this.streamTimers[i] += dt;
      const config = this.streamConfigs[i];
      const interval = config.lifetime / config.count;

      while (this.streamTimers[i] >= interval) {
        this.streamTimers[i] -= interval;
        const spread = config.spread ?? Math.PI * 2;
        const baseDir = config.direction ?? 0;
        const angle = baseDir - spread / 2 + Math.random() * spread;
        const spd = config.speed * (0.5 + Math.random() * 0.5);
        const particle = new Particle(
          { ...config.position },
          { x: Math.cos(angle) * spd, y: Math.sin(angle) * spd },
          config.lifetime * (0.5 + Math.random() * 0.5),
          config.color,
          config.size ?? 2,
        );
        this.particles.push(particle);
      }

      // Stream emitter expires after its lifetime
      if (this.streamTimers[i] > config.lifetime) {
        this.streamConfigs.splice(i, 1);
        this.streamTimers.splice(i, 1);
      }
    }

    // Update all particles
    for (const particle of this.particles) {
      particle.update(dt);
    }

    // Remove expired particles
    this.particles = this.particles.filter(p => !p.isExpired());

    this.enforceBudget();
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const particle of this.particles) {
      ctx.globalAlpha = particle.alpha;
      ctx.fillStyle = particle.color;
      ctx.fillRect(
        particle.position.x - particle.size / 2,
        particle.position.y - particle.size / 2,
        particle.size,
        particle.size,
      );
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  getActiveCount(): number {
    return this.particles.length;
  }

  clear(): void {
    this.particles = [];
    this.streamConfigs = [];
    this.streamTimers = [];
  }

  private enforceBudget(): void {
    // Oldest-first culling (particles at the beginning of array are oldest)
    while (this.particles.length > ParticleSystem.BUDGET) {
      this.particles.shift();
    }
  }
}
