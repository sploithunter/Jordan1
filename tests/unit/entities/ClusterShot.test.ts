import { describe, it, expect } from 'vitest';
import { ClusterShot } from '../../../src/entities/ClusterShot';

describe('ClusterShot', () => {
  it('creates 3 sub-explosions', () => {
    const shot = new ClusterShot({ x: 400, y: 500 }, { x: 400, y: 200 }, 500, 50);
    const explosions = shot.detonate();
    expect(explosions).toHaveLength(3);
  });

  it('sub-explosions arranged in triangle around target', () => {
    const shot = new ClusterShot({ x: 400, y: 500 }, { x: 400, y: 200 }, 500, 50);
    const explosions = shot.detonate();
    const positions = explosions.map((e) => e.position);
    // All positions should be different
    const uniqueX = new Set(positions.map((p) => p.x));
    expect(uniqueX.size).toBe(3);
    // All should be near the target
    for (const pos of positions) {
      const dx = pos.x - 400;
      const dy = pos.y - 200;
      const dist = Math.sqrt(dx * dx + dy * dy);
      expect(dist).toBeLessThan(100);
    }
  });

  it('each sub-explosion is independent', () => {
    const shot = new ClusterShot({ x: 400, y: 500 }, { x: 400, y: 200 }, 500, 50);
    const explosions = shot.detonate();
    // Each can be updated independently
    explosions[0].update(0.5);
    expect(explosions[0].phase).not.toBe('expanding');
    expect(explosions[1].phase).toBe('expanding');
    expect(explosions[2].phase).toBe('expanding');
  });
});
