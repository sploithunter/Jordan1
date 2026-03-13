import { getUpgradeById, ALL_UPGRADES } from '../data/upgrades';
import type { Battery } from '../entities/Battery';
import type { City } from '../entities/City';

export class UpgradeState {
  levels: Record<string, number> = {};
  credits: number = 0;

  constructor() {
    this.reset();
  }

  canAfford(upgradeId: string): boolean {
    const upgrade = getUpgradeById(upgradeId);
    if (!upgrade) return false;
    const currentLevel = this.levels[upgradeId] ?? 0;
    if (currentLevel >= upgrade.maxLevel) return false;
    return this.credits >= upgrade.costs[currentLevel];
  }

  purchase(upgradeId: string): boolean {
    if (!this.canAfford(upgradeId)) return false;
    const upgrade = getUpgradeById(upgradeId);
    if (!upgrade) return false;
    const currentLevel = this.levels[upgradeId] ?? 0;
    this.credits -= upgrade.costs[currentLevel];
    this.levels[upgradeId] = currentLevel + 1;
    return true;
  }

  getEffect(upgradeId: string): number {
    const upgrade = getUpgradeById(upgradeId);
    if (!upgrade) return 0;
    const level = this.levels[upgradeId] ?? 0;
    if (level === 0) return 0;
    return upgrade.effects[level - 1];
  }

  getLevel(upgradeId: string): number {
    return this.levels[upgradeId] ?? 0;
  }

  applyToBatteries(batteries: Battery[]): void {
    const blastLevel = this.getLevel('blast_radius');
    const reloadLevel = this.getLevel('reload_speed');
    const ammoLevel = this.getLevel('ammo_capacity');

    for (const battery of batteries) {
      if (!battery.alive) continue;

      // Blast radius: multiply base by effect multiplier
      if (blastLevel > 0) {
        const multiplier = this.getEffect('blast_radius');
        const baseBlast = battery.type === 'center' ? 40 : 55;
        battery.blastRadius = Math.floor(baseBlast * multiplier);
      }

      // Reload speed: set new cooldown duration
      if (reloadLevel > 0) {
        battery.cooldownDuration = this.getEffect('reload_speed');
      }

      // Ammo capacity: set new max ammo and refill
      if (ammoLevel > 0) {
        const newMax = this.getEffect('ammo_capacity');
        battery.maxAmmo = newMax;
        battery.ammo = newMax;
      }
    }
  }

  applyCityShields(cities: City[]): void {
    const shieldLevel = this.getLevel('shield_generator');
    if (shieldLevel === 0) return;

    for (const city of cities) {
      if (city.alive) {
        city.applyShield();
      }
    }
  }

  checkAutoRepair(
    batteries: Battery[],
    currentWave: number,
    destroyedAtWave: Record<number, number>,
  ): void {
    const autoRepairLevel = this.getLevel('auto_repair');
    if (autoRepairLevel === 0) return;

    const threshold = this.getEffect('auto_repair');

    for (let i = 0; i < batteries.length; i++) {
      const battery = batteries[i];
      if (battery.alive) continue;

      const destroyedWave = destroyedAtWave[i];
      if (destroyedWave === undefined) continue;

      const wavesSinceDestroyed = currentWave - destroyedWave;
      if (wavesSinceDestroyed >= threshold) {
        battery.repair();
        delete destroyedAtWave[i];
      }
    }
  }

  checkReconstruction(cities: City[], currentWave: number): void {
    const reconstructionLevel = this.getLevel('reconstruction');
    if (reconstructionLevel === 0) return;

    const interval = this.getEffect('reconstruction');
    if (currentWave % interval !== 0) return;

    // Rebuild one destroyed city
    for (const city of cities) {
      if (!city.alive) {
        city.rebuild();
        return;
      }
    }
  }

  reset(): void {
    this.levels = {};
    for (const upgrade of ALL_UPGRADES) {
      this.levels[upgrade.id] = 0;
    }
    this.credits = 0;
  }
}
