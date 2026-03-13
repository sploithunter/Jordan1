import { PulseMine } from '../entities/PulseMine';
import { LaserBeam } from '../entities/LaserBeam';
import { ClusterShot } from '../entities/ClusterShot';
import type { EnemyMissile } from '../entities/EnemyMissile';
import type { Vec2 } from '../types';

export type WeaponType = 'emp_burst' | 'pulse_mine' | 'laser' | 'cluster_shot';

export class SpecialWeapons {
  charges: Record<WeaponType, number> = {
    emp_burst: 1,
    pulse_mine: 2,
    laser: 1,
    cluster_shot: 2,
  };

  // EMP burst state
  empBurstActive: boolean = false;
  empBurstTimer: number = 0;
  empBurstDuration: number = 3.0;
  empSlowFactor: number = 0.3;

  // Active special entities
  pulseMines: PulseMine[] = [];
  laserBeams: LaserBeam[] = [];

  hasCharges(type: WeaponType): boolean {
    return this.charges[type] > 0;
  }

  activateEMPBurst(): boolean {
    if (!this.hasCharges('emp_burst')) return false;
    this.charges.emp_burst--;
    this.empBurstActive = true;
    this.empBurstTimer = this.empBurstDuration;
    return true;
  }

  placePulseMine(position: Vec2): PulseMine | null {
    if (!this.hasCharges('pulse_mine')) return null;
    this.charges.pulse_mine--;
    const mine = new PulseMine(position);
    this.pulseMines.push(mine);
    return mine;
  }

  fireLaser(start: Vec2, end: Vec2): LaserBeam | null {
    if (!this.hasCharges('laser')) return null;
    this.charges.laser--;
    const laser = new LaserBeam(start, end);
    this.laserBeams.push(laser);
    return laser;
  }

  fireClusterShot(
    origin: Vec2,
    target: Vec2,
    speed: number,
    blastRadius: number,
  ): ClusterShot | null {
    if (!this.hasCharges('cluster_shot')) return null;
    this.charges.cluster_shot--;
    return new ClusterShot(origin, target, speed, blastRadius);
  }

  update(dt: number, enemyMissiles: EnemyMissile[]): void {
    // Update EMP burst timer
    if (this.empBurstActive) {
      this.empBurstTimer -= dt;
      if (this.empBurstTimer <= 0) {
        this.empBurstActive = false;
        this.empBurstTimer = 0;
      }
    }

    // Update pulse mines
    for (const mine of this.pulseMines) {
      if (!mine.active) continue;
      mine.update(dt);
    }

    // Update laser beams
    for (const laser of this.laserBeams) {
      if (!laser.active) continue;
      laser.update(dt);
    }

    // Clean up inactive
    this.pulseMines = this.pulseMines.filter((m) => m.active);
    this.laserBeams = this.laserBeams.filter((l) => l.active);
  }

  getSpeedMultiplier(): number {
    return this.empBurstActive ? this.empSlowFactor : 1.0;
  }

  addCharges(type: WeaponType, count: number): void {
    this.charges[type] += count;
  }

  reset(): void {
    this.charges = {
      emp_burst: 1,
      pulse_mine: 2,
      laser: 1,
      cluster_shot: 2,
    };
    this.empBurstActive = false;
    this.empBurstTimer = 0;
    this.pulseMines = [];
    this.laserBeams = [];
  }
}
