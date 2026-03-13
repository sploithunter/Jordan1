import { describe, it, expect } from 'vitest';
import {
  BATTERY_UPGRADES,
  CITY_UPGRADES,
  ALL_UPGRADES,
  getUpgradeById,
} from '../../../src/data/upgrades';

describe('Upgrade Definitions', () => {
  it('BATTERY_UPGRADES contains reload_speed, blast_radius, ammo_capacity, auto_repair', () => {
    const ids = BATTERY_UPGRADES.map((u) => u.id);
    expect(ids).toContain('reload_speed');
    expect(ids).toContain('blast_radius');
    expect(ids).toContain('ammo_capacity');
    expect(ids).toContain('auto_repair');
  });

  it('CITY_UPGRADES contains shield_generator and reconstruction', () => {
    const ids = CITY_UPGRADES.map((u) => u.id);
    expect(ids).toContain('shield_generator');
    expect(ids).toContain('reconstruction');
  });

  it('ALL_UPGRADES includes all battery and city upgrades', () => {
    expect(ALL_UPGRADES.length).toBe(BATTERY_UPGRADES.length + CITY_UPGRADES.length);
    for (const u of BATTERY_UPGRADES) {
      expect(ALL_UPGRADES).toContainEqual(u);
    }
    for (const u of CITY_UPGRADES) {
      expect(ALL_UPGRADES).toContainEqual(u);
    }
  });

  it('each upgrade has costs array matching maxLevel', () => {
    for (const upgrade of ALL_UPGRADES) {
      expect(upgrade.costs.length).toBe(upgrade.maxLevel);
      expect(upgrade.effects.length).toBe(upgrade.maxLevel);
    }
  });

  it('costs increase with each level', () => {
    for (const upgrade of ALL_UPGRADES) {
      for (let i = 1; i < upgrade.costs.length; i++) {
        expect(upgrade.costs[i]).toBeGreaterThan(upgrade.costs[i - 1]);
      }
    }
  });

  it('every upgrade has a non-empty name and description', () => {
    for (const upgrade of ALL_UPGRADES) {
      expect(upgrade.name.length).toBeGreaterThan(0);
      expect(upgrade.description.length).toBeGreaterThan(0);
    }
  });

  it('getUpgradeById returns correct upgrade', () => {
    const reload = getUpgradeById('reload_speed');
    expect(reload).toBeDefined();
    expect(reload!.name).toBe('Reload Speed');
  });

  it('getUpgradeById returns undefined for unknown id', () => {
    const unknown = getUpgradeById('nonexistent_upgrade');
    expect(unknown).toBeUndefined();
  });
});
