import { describe, it, expect } from 'vitest';
import { EMPMissile } from '../../../src/entities/EMPMissile';
import { Battery } from '../../../src/entities/Battery';

describe('EMPMissile', () => {
  it('has type emp', () => {
    const emp = new EMPMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 100);
    expect(emp.type).toBe('emp');
  });

  it('has default disable duration of 3 seconds', () => {
    const emp = new EMPMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 100);
    expect(emp.disableDuration).toBe(3);
  });

  it('can specify custom disable duration', () => {
    const emp = new EMPMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 100, 5);
    expect(emp.disableDuration).toBe(5);
  });

  it('disables battery instead of destroying on arrival (via Game integration)', () => {
    // EMPMissile behavior: when it arrives, Game.ts uses battery.disable()
    // Test that a battery can be disabled and re-enabled
    const battery = new Battery({ x: 200, y: 500 }, 'center');
    expect(battery.canFire()).toBe(true);

    // Simulate EMP disabling battery
    battery.disable(3);
    expect(battery.disabled).toBe(true);
    expect(battery.canFire()).toBe(false);
    expect(battery.alive).toBe(true); // not destroyed, just disabled

    // After duration expires, battery re-enables
    battery.update(3.0);
    expect(battery.disabled).toBe(false);
    expect(battery.canFire()).toBe(true);
  });
});
