import type { Vec2 } from '../types';
import type { Battery } from '../entities/Battery';
import { CounterMissile } from '../entities/CounterMissile';

export class FiringController {
  private batteries: Battery[];

  constructor(batteries: Battery[]) {
    this.batteries = batteries;
  }

  findNearestBattery(targetX: number): Battery | null {
    let nearest: Battery | null = null;
    let minDist = Infinity;

    for (const battery of this.batteries) {
      if (!battery.canFire()) continue;
      const dist = Math.abs(battery.position.x - targetX);
      if (dist < minDist) {
        minDist = dist;
        nearest = battery;
      }
    }

    return nearest;
  }

  fire(target: Vec2): CounterMissile | null {
    const battery = this.findNearestBattery(target.x);
    if (!battery) return null;

    battery.consumeAmmo();
    return new CounterMissile(
      { ...battery.position },
      target,
      battery.speed,
      battery.blastRadius,
    );
  }
}
