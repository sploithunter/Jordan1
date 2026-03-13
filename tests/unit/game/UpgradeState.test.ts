import { describe, it, expect, beforeEach } from 'vitest';
import { UpgradeState } from '../../../src/game/UpgradeState';
import { Battery } from '../../../src/entities/Battery';
import { City } from '../../../src/entities/City';
import { ALL_UPGRADES } from '../../../src/data/upgrades';

describe('UpgradeState', () => {
  let state: UpgradeState;

  beforeEach(() => {
    state = new UpgradeState();
  });

  it('initial credits are 0', () => {
    expect(state.credits).toBe(0);
  });

  it('all levels start at 0', () => {
    for (const upgrade of ALL_UPGRADES) {
      expect(state.levels[upgrade.id]).toBe(0);
    }
  });

  it('canAfford returns false when credits are 0', () => {
    expect(state.canAfford('reload_speed')).toBe(false);
  });

  it('canAfford returns true when enough credits', () => {
    state.credits = 10000;
    expect(state.canAfford('reload_speed')).toBe(true);
  });

  it('canAfford returns false when maxed', () => {
    state.credits = 100000;
    const upgrade = ALL_UPGRADES.find((u) => u.id === 'reload_speed')!;
    state.levels['reload_speed'] = upgrade.maxLevel;
    expect(state.canAfford('reload_speed')).toBe(false);
  });

  it('purchase succeeds and deducts credits', () => {
    state.credits = 500;
    const result = state.purchase('reload_speed');
    expect(result).toBe(true);
    expect(state.levels['reload_speed']).toBe(1);
    expect(state.credits).toBe(300); // 500 - 200 (first level cost)
  });

  it('purchase fails when cannot afford', () => {
    state.credits = 50;
    const result = state.purchase('reload_speed');
    expect(result).toBe(false);
    expect(state.levels['reload_speed']).toBe(0);
    expect(state.credits).toBe(50);
  });

  it('getEffect returns 0 for level 0', () => {
    expect(state.getEffect('reload_speed')).toBe(0);
  });

  it('getEffect returns correct value for purchased level', () => {
    state.credits = 200;
    state.purchase('reload_speed');
    expect(state.getEffect('reload_speed')).toBe(0.22);
  });

  it('applyToBatteries increases blast radius', () => {
    const batteries = [
      new Battery({ x: 100, y: 500 }, 'left'),
      new Battery({ x: 400, y: 500 }, 'center'),
      new Battery({ x: 700, y: 500 }, 'right'),
    ];
    state.credits = 300;
    state.purchase('blast_radius');
    state.applyToBatteries(batteries);
    // Outer battery base blast = 55, effect = 1.1 => 60
    expect(batteries[0].blastRadius).toBe(Math.floor(55 * 1.1));
    // Center battery base blast = 40, effect = 1.1 => 44
    expect(batteries[1].blastRadius).toBe(Math.floor(40 * 1.1));
  });

  it('applyToBatteries sets reload speed', () => {
    const batteries = [new Battery({ x: 100, y: 500 }, 'center')];
    state.credits = 200;
    state.purchase('reload_speed');
    state.applyToBatteries(batteries);
    expect(batteries[0].cooldownDuration).toBe(0.22);
  });

  it('applyToBatteries sets ammo capacity', () => {
    const batteries = [new Battery({ x: 100, y: 500 }, 'center')];
    state.credits = 250;
    state.purchase('ammo_capacity');
    state.applyToBatteries(batteries);
    expect(batteries[0].maxAmmo).toBe(12);
    expect(batteries[0].ammo).toBe(12);
  });

  it('applyCityShields applies shields to alive cities', () => {
    const cities = [
      new City({ x: 100, y: 500 }, 0),
      new City({ x: 200, y: 500 }, 1),
    ];
    cities[1].hit(); // destroy second city
    state.credits = 400;
    state.purchase('shield_generator');
    state.applyCityShields(cities);
    expect(cities[0].shielded).toBe(true);
    expect(cities[1].shielded).toBe(false); // dead city not shielded
  });

  it('checkAutoRepair repairs battery after threshold waves', () => {
    const batteries = [
      new Battery({ x: 100, y: 500 }, 'left'),
      new Battery({ x: 400, y: 500 }, 'center'),
    ];
    batteries[0].hit();
    const destroyedAtWave: Record<number, number> = { 0: 1 };
    state.credits = 500;
    state.purchase('auto_repair'); // threshold = 5
    state.checkAutoRepair(batteries, 6, destroyedAtWave);
    expect(batteries[0].alive).toBe(true);
  });

  it('checkAutoRepair does not repair before threshold', () => {
    const batteries = [new Battery({ x: 100, y: 500 }, 'left')];
    batteries[0].hit();
    const destroyedAtWave: Record<number, number> = { 0: 3 };
    state.credits = 500;
    state.purchase('auto_repair'); // threshold = 5
    state.checkAutoRepair(batteries, 5, destroyedAtWave);
    expect(batteries[0].alive).toBe(false); // only 2 waves, need 5
  });

  it('checkReconstruction rebuilds one city at interval', () => {
    const cities = [
      new City({ x: 100, y: 500 }, 0),
      new City({ x: 200, y: 500 }, 1),
    ];
    cities[0].hit();
    cities[1].hit();
    state.credits = 600;
    state.purchase('reconstruction'); // interval = 6
    state.checkReconstruction(cities, 6);
    // Should rebuild first destroyed city
    expect(cities[0].alive).toBe(true);
    expect(cities[1].alive).toBe(false); // only one rebuilt per call
  });

  it('reset clears all levels and credits', () => {
    state.credits = 5000;
    state.purchase('reload_speed');
    state.purchase('blast_radius');
    state.reset();
    expect(state.credits).toBe(0);
    for (const upgrade of ALL_UPGRADES) {
      expect(state.levels[upgrade.id]).toBe(0);
    }
  });
});
