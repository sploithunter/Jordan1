import { Entity } from './Entity';
import { EnemyMissile } from './EnemyMissile';
import type { Vec2 } from '../types';

export class Bomber extends Entity {
  direction: 1 | -1;
  speed: number;
  dropInterval: number;
  dropTimer: number = 0;
  health: number = 2;
  payloadSpeed: number;
  trail: Vec2[] = [];

  constructor(
    position: Vec2,
    direction: 1 | -1,
    speed: number = 120,
    dropInterval: number = 2.0,
    payloadSpeed: number = 100,
  ) {
    super(position);
    this.direction = direction;
    this.speed = speed;
    this.dropInterval = dropInterval;
    this.payloadSpeed = payloadSpeed;
  }

  update(dt: number): void {
    this.position.x += this.direction * this.speed * dt;
    this.dropTimer += dt;

    this.trail.push({ ...this.position });
    if (this.trail.length > 10) {
      this.trail.shift();
    }
  }

  shouldDrop(): boolean {
    return this.dropTimer >= this.dropInterval;
  }

  createPayload(targetY: number): EnemyMissile {
    this.dropTimer = 0;
    const target: Vec2 = { x: this.position.x, y: targetY };
    return new EnemyMissile(
      { ...this.position },
      target,
      this.payloadSpeed,
      'standard',
    );
  }

  hit(): boolean {
    this.health--;
    if (this.health <= 0) {
      this.active = false;
      return true;
    }
    return false;
  }

  isOffScreen(canvasWidth: number): boolean {
    if (this.direction === 1) {
      return this.position.x > canvasWidth + 50;
    }
    return this.position.x < -50;
  }

  render(_ctx: CanvasRenderingContext2D): void {
    // Rendering handled by RenderSystem
  }

  reset(): void {
    super.reset();
    this.dropTimer = 0;
    this.health = 2;
    this.trail = [];
  }
}
