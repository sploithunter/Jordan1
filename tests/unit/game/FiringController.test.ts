import { describe, it, expect } from 'vitest';
import { FiringController } from '../../../src/game/FiringController';
import { Battery } from '../../../src/entities/Battery';

describe('FiringController', () => {
  function createBatteries(): Battery[] {
    return [
      new Battery({ x: 100, y: 500 }, 'left'),
      new Battery({ x: 400, y: 500 }, 'center'),
      new Battery({ x: 700, y: 500 }, 'right'),
    ];
  }

  it('selects nearest battery', () => {
    const batteries = createBatteries();
    const fc = new FiringController(batteries);
    const nearest = fc.findNearestBattery(120);
    expect(nearest).toBe(batteries[0]); // left
  });

  it('skips destroyed battery', () => {
    const batteries = createBatteries();
    batteries[0].hit(); // destroy left
    const fc = new FiringController(batteries);
    const nearest = fc.findNearestBattery(120);
    expect(nearest).toBe(batteries[1]); // center
  });

  it('skips empty battery', () => {
    const batteries = createBatteries();
    batteries[0].ammo = 0;
    const fc = new FiringController(batteries);
    const nearest = fc.findNearestBattery(120);
    expect(nearest).toBe(batteries[1]); // center
  });

  it('returns null when all unavailable', () => {
    const batteries = createBatteries();
    batteries.forEach(b => b.hit());
    const fc = new FiringController(batteries);
    expect(fc.findNearestBattery(200)).toBeNull();
  });

  it('fire creates counter-missile from nearest battery', () => {
    const batteries = createBatteries();
    const fc = new FiringController(batteries);
    const cm = fc.fire({ x: 120, y: 200 });
    expect(cm).not.toBeNull();
    expect(cm!.position.x).toBe(100); // left battery position
  });

  it('fire consumes ammo', () => {
    const batteries = createBatteries();
    const fc = new FiringController(batteries);
    const initialAmmo = batteries[0].ammo;
    fc.fire({ x: 120, y: 200 });
    expect(batteries[0].ammo).toBe(initialAmmo - 1);
  });

  it('center battery speed is faster', () => {
    const batteries = createBatteries();
    const fc = new FiringController(batteries);
    const cmCenter = fc.fire({ x: 400, y: 200 });
    const cmLeft = fc.fire({ x: 100, y: 200 });
    expect(cmCenter!.speed).toBeGreaterThan(cmLeft!.speed);
  });

  it('outer battery blast is larger', () => {
    const batteries = createBatteries();
    const fc = new FiringController(batteries);
    const cmLeft = fc.fire({ x: 100, y: 200 });
    const cmCenter = fc.fire({ x: 400, y: 200 });
    expect(cmLeft!.blastRadius).toBeGreaterThan(cmCenter!.blastRadius);
  });

  it('fire returns null when no batteries can fire', () => {
    const batteries = createBatteries();
    batteries.forEach(b => b.hit());
    const fc = new FiringController(batteries);
    expect(fc.fire({ x: 200, y: 200 })).toBeNull();
  });

  it('selects center battery for middle target', () => {
    const batteries = createBatteries();
    const fc = new FiringController(batteries);
    const nearest = fc.findNearestBattery(400);
    expect(nearest).toBe(batteries[1]);
  });
});
