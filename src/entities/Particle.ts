import type { Vec2 } from '../types';

export class Particle {
  position: Vec2;
  velocity: Vec2;
  alpha: number = 1;
  lifetime: number;
  age: number = 0;
  color: string;
  size: number;

  constructor(position: Vec2, velocity: Vec2, lifetime: number, color: string = '#ffffff', size: number = 2) {
    this.position = { ...position };
    this.velocity = { ...velocity };
    this.lifetime = lifetime;
    this.color = color;
    this.size = size;
  }

  update(dt: number): void {
    this.age += dt;
    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;
    this.alpha = Math.max(0, 1 - this.age / this.lifetime);
  }

  isExpired(): boolean {
    return this.age >= this.lifetime;
  }
}
