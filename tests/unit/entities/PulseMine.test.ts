import { describe, it, expect } from 'vitest';
import { PulseMine } from '../../../src/entities/PulseMine';
import { EnemyMissile } from '../../../src/entities/EnemyMissile';

describe('PulseMine', () => {
  it('is stationary at placement position', () => {
    const mine = new PulseMine({ x: 300, y: 200 });
    mine.update(1.0);
    expect(mine.position.x).toBe(300);
    expect(mine.position.y).toBe(200);
  });

  it('detects missile within trigger radius', () => {
    const mine = new PulseMine({ x: 300, y: 200 }, 80);
    const missile = new EnemyMissile({ x: 300, y: 150 }, { x: 300, y: 500 }, 100);
    expect(mine.checkProximity([missile])).toBe(true);
  });

  it('ignores missile outside trigger radius', () => {
    const mine = new PulseMine({ x: 300, y: 200 }, 80);
    const missile = new EnemyMissile({ x: 600, y: 200 }, { x: 600, y: 500 }, 100);
    expect(mine.checkProximity([missile])).toBe(false);
  });

  it('detonation creates explosion', () => {
    const mine = new PulseMine({ x: 300, y: 200 }, 80, 60);
    const explosion = mine.detonate();
    expect(explosion).toBeDefined();
    expect(explosion.position.x).toBe(300);
    expect(explosion.position.y).toBe(200);
    expect(explosion.maxRadius).toBe(60);
    expect(mine.detonated).toBe(true);
    expect(mine.active).toBe(false);
  });

  it('pulse phase updates for visual effect', () => {
    const mine = new PulseMine({ x: 300, y: 200 });
    expect(mine.pulsePhase).toBe(0);
    mine.update(1.0);
    expect(mine.pulsePhase).toBeGreaterThan(0);
  });
});
