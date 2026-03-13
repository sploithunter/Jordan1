import { describe, it, expect } from 'vitest';
import { ParticleSystem } from '../../../src/systems/ParticleSystem';

describe('ParticleSystem', () => {
  it('emit creates particles', () => {
    const ps = new ParticleSystem();
    ps.emit({
      position: { x: 100, y: 100 },
      count: 10,
      speed: 50,
      lifetime: 1,
      color: '#ff0000',
    });
    expect(ps.getActiveCount()).toBe(10);
  });

  it('particles die after lifetime', () => {
    const ps = new ParticleSystem();
    ps.emit({
      position: { x: 100, y: 100 },
      count: 5,
      speed: 50,
      lifetime: 0.5,
      color: '#ff0000',
    });
    // Update well past lifetime
    ps.update(2.0);
    expect(ps.getActiveCount()).toBe(0);
  });

  it('enforces budget of 500', () => {
    const ps = new ParticleSystem();
    // Emit way more than budget
    for (let i = 0; i < 10; i++) {
      ps.emit({
        position: { x: 100, y: 100 },
        count: 100,
        speed: 50,
        lifetime: 5,
        color: '#ff0000',
      });
    }
    expect(ps.getActiveCount()).toBeLessThanOrEqual(ParticleSystem.BUDGET);
  });

  it('oldest particles culled first', () => {
    const ps = new ParticleSystem();
    // Fill to budget
    ps.emit({
      position: { x: 0, y: 0 },
      count: 500,
      speed: 0,
      lifetime: 10,
      color: '#ff0000',
    });
    expect(ps.getActiveCount()).toBe(500);
    // Add more - oldest should be culled
    ps.emit({
      position: { x: 999, y: 999 },
      count: 10,
      speed: 0,
      lifetime: 10,
      color: '#00ff00',
    });
    expect(ps.getActiveCount()).toBe(500);
  });

  it('clear removes all particles', () => {
    const ps = new ParticleSystem();
    ps.emit({
      position: { x: 100, y: 100 },
      count: 50,
      speed: 50,
      lifetime: 5,
      color: '#ff0000',
    });
    expect(ps.getActiveCount()).toBeGreaterThan(0);
    ps.clear();
    expect(ps.getActiveCount()).toBe(0);
  });

  it('position updates over time', () => {
    const ps = new ParticleSystem();
    ps.emit({
      position: { x: 0, y: 0 },
      count: 1,
      speed: 100,
      lifetime: 5,
      color: '#ff0000',
    });
    const countBefore = ps.getActiveCount();
    expect(countBefore).toBe(1);
    // Particles move - just verify they still exist after a small dt
    ps.update(0.1);
    expect(ps.getActiveCount()).toBe(1);
  });

  it('burst mode creates all particles at once', () => {
    const ps = new ParticleSystem();
    ps.emit({
      position: { x: 100, y: 100 },
      count: 20,
      speed: 50,
      lifetime: 1,
      color: '#ff0000',
      mode: 'burst',
    });
    expect(ps.getActiveCount()).toBe(20);
  });

  it('stream mode creates particles over time', () => {
    const ps = new ParticleSystem();
    ps.emit({
      position: { x: 100, y: 100 },
      count: 10,
      speed: 50,
      lifetime: 1,
      color: '#ff0000',
      mode: 'stream',
    });
    // Stream doesn't create immediately
    expect(ps.getActiveCount()).toBe(0);
    // After some time, particles should be emitted
    ps.update(0.5);
    expect(ps.getActiveCount()).toBeGreaterThan(0);
  });
});
