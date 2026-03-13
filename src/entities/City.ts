import { Entity } from './Entity';
import type { Vec2 } from '../types';

export class City extends Entity {
  alive: boolean = true;
  shielded: boolean = false;
  index: number;
  windowLights: number[] = [];

  constructor(position: Vec2, index: number) {
    super(position);
    this.index = index;
    this.initWindowLights();
  }

  private initWindowLights(): void {
    for (let i = 0; i < 8; i++) {
      this.windowLights.push(Math.random() > 0.3 ? 1 : 0);
    }
  }

  hit(): void {
    if (this.shielded) {
      this.shielded = false;
      return;
    }
    this.alive = false;
    this.active = false;
  }

  rebuild(): void {
    this.alive = true;
    this.active = true;
  }

  applyShield(): void {
    this.shielded = true;
  }

  private flickerTimer: number = 0;
  private static readonly FLICKER_INTERVAL: number = 2.0;

  update(dt: number): void {
    if (!this.alive) return;
    this.flickerTimer += dt;
    if (this.flickerTimer >= City.FLICKER_INTERVAL) {
      this.flickerTimer -= City.FLICKER_INTERVAL;
      // Randomly toggle one window light
      const idx = Math.floor(Math.random() * this.windowLights.length);
      this.windowLights[idx] = this.windowLights[idx] ? 0 : 1;
    }
  }

  render(_ctx: CanvasRenderingContext2D): void {
    // Rendering handled by RenderSystem
  }

  reset(): void {
    super.reset();
    this.alive = true;
    this.shielded = false;
    this.initWindowLights();
  }
}
