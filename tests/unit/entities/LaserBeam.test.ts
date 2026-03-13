import { describe, it, expect } from 'vitest';
import { LaserBeam } from '../../../src/entities/LaserBeam';
import { EnemyMissile } from '../../../src/entities/EnemyMissile';

describe('LaserBeam', () => {
  it('has correct start and end positions', () => {
    const laser = new LaserBeam({ x: 100, y: 400 }, { x: 400, y: 100 });
    expect(laser.start.x).toBe(100);
    expect(laser.start.y).toBe(400);
    expect(laser.end.x).toBe(400);
    expect(laser.end.y).toBe(100);
  });

  it('detects missile intersecting the beam', () => {
    const laser = new LaserBeam({ x: 0, y: 400 }, { x: 400, y: 400 }, 1.0);
    // Missile right on the line
    const missile = new EnemyMissile({ x: 200, y: 395 }, { x: 200, y: 500 }, 100);
    expect(laser.checkIntersection(missile)).toBe(true);
  });

  it('does not detect missile far from beam', () => {
    const laser = new LaserBeam({ x: 0, y: 400 }, { x: 400, y: 400 }, 1.0);
    const missile = new EnemyMissile({ x: 200, y: 100 }, { x: 200, y: 500 }, 100);
    expect(laser.checkIntersection(missile)).toBe(false);
  });

  it('deactivates after duration expires', () => {
    const laser = new LaserBeam({ x: 0, y: 400 }, { x: 400, y: 100 }, 0.5);
    expect(laser.active).toBe(true);
    laser.update(0.3);
    expect(laser.active).toBe(true);
    laser.update(0.3);
    expect(laser.active).toBe(false);
  });
});
