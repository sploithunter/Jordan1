import { describe, it, expect } from 'vitest';
import { SpecialWeapons } from '../../../src/game/SpecialWeapons';
import { EnemyMissile } from '../../../src/entities/EnemyMissile';

describe('SpecialWeapons', () => {
  it('EMP burst slows enemies to 30%', () => {
    const sw = new SpecialWeapons();
    sw.activateEMPBurst();
    expect(sw.empBurstActive).toBe(true);
    expect(sw.getSpeedMultiplier()).toBe(0.3);
  });

  it('EMP burst wears off after 3 seconds', () => {
    const sw = new SpecialWeapons();
    sw.activateEMPBurst();
    sw.update(3.1, []);
    expect(sw.empBurstActive).toBe(false);
    expect(sw.getSpeedMultiplier()).toBe(1.0);
  });

  it('decrements charges on use', () => {
    const sw = new SpecialWeapons();
    expect(sw.charges.emp_burst).toBe(1);
    sw.activateEMPBurst();
    expect(sw.charges.emp_burst).toBe(0);
  });

  it('fails when charges are 0', () => {
    const sw = new SpecialWeapons();
    sw.charges.emp_burst = 0;
    const result = sw.activateEMPBurst();
    expect(result).toBe(false);
    expect(sw.empBurstActive).toBe(false);
  });

  it('places pulse mine at position', () => {
    const sw = new SpecialWeapons();
    const mine = sw.placePulseMine({ x: 300, y: 200 });
    expect(mine).not.toBeNull();
    expect(mine!.position.x).toBe(300);
    expect(mine!.position.y).toBe(200);
    expect(sw.pulseMines).toHaveLength(1);
  });

  it('fires laser beam between two points', () => {
    const sw = new SpecialWeapons();
    const laser = sw.fireLaser({ x: 100, y: 400 }, { x: 400, y: 100 });
    expect(laser).not.toBeNull();
    expect(laser!.start.x).toBe(100);
    expect(laser!.end.x).toBe(400);
    expect(sw.laserBeams).toHaveLength(1);
  });
});
