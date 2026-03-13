import type { Vec2 } from '../types';

export abstract class Entity {
  position: Vec2;
  active: boolean = true;

  constructor(position: Vec2) {
    this.position = { ...position };
  }

  abstract update(dt: number): void;
  abstract render(ctx: CanvasRenderingContext2D): void;

  destroy(): void {
    this.active = false;
  }

  reset(): void {
    this.active = true;
  }
}
