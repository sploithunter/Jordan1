import { Entity } from './Entity';
import type { Vec2 } from '../types';

export type BatteryType = 'left' | 'center' | 'right';

export class Battery extends Entity {
  alive: boolean = true;
  ammo: number;
  maxAmmo: number;
  cooldownRemaining: number = 0;
  cooldownDuration: number;
  speed: number;
  blastRadius: number;
  disabled: boolean = false;
  disableTimer: number = 0;
  type: BatteryType;

  // Base stats
  private static readonly CENTER_SPEED = 600;
  private static readonly OUTER_SPEED = 400;
  private static readonly CENTER_BLAST = 40;
  private static readonly OUTER_BLAST = 55;
  private static readonly BASE_AMMO = 10;
  private static readonly BASE_COOLDOWN = 0.25;

  constructor(position: Vec2, type: BatteryType) {
    super(position);
    this.type = type;
    this.maxAmmo = Battery.BASE_AMMO;
    this.ammo = this.maxAmmo;
    this.cooldownDuration = Battery.BASE_COOLDOWN;
    this.speed = type === 'center' ? Battery.CENTER_SPEED : Battery.OUTER_SPEED;
    this.blastRadius = type === 'center' ? Battery.CENTER_BLAST : Battery.OUTER_BLAST;
  }

  canFire(): boolean {
    return this.alive && this.ammo > 0 && this.cooldownRemaining <= 0 && !this.disabled;
  }

  consumeAmmo(): void {
    if (this.ammo > 0) {
      this.ammo--;
      this.cooldownRemaining = this.cooldownDuration;
    }
  }

  refill(): void {
    this.ammo = this.maxAmmo;
  }

  hit(): void {
    this.alive = false;
    this.active = false;
    this.ammo = 0;
  }

  repair(): void {
    this.alive = true;
    this.active = true;
    this.refill();
  }

  disable(duration: number): void {
    this.disabled = true;
    this.disableTimer = duration;
  }

  update(dt: number): void {
    if (this.cooldownRemaining > 0) {
      this.cooldownRemaining = Math.max(0, this.cooldownRemaining - dt);
    }
    if (this.disabled) {
      this.disableTimer -= dt;
      if (this.disableTimer <= 0) {
        this.disabled = false;
        this.disableTimer = 0;
      }
    }
  }

  render(_ctx: CanvasRenderingContext2D): void {
    // Rendering handled by RenderSystem
  }

  reset(): void {
    super.reset();
    this.alive = true;
    this.ammo = this.maxAmmo;
    this.cooldownRemaining = 0;
    this.disabled = false;
    this.disableTimer = 0;
  }
}
