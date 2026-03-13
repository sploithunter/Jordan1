import { describe, it, expect } from 'vitest';
import { CounterMissile } from '../../../src/entities/CounterMissile';

describe('CounterMissile', () => {
  it('starts at origin', () => {
    const cm = new CounterMissile({ x: 100, y: 500 }, { x: 200, y: 100 }, 400, 50);
    expect(cm.position.x).toBe(100);
    expect(cm.position.y).toBe(500);
  });

  it('moves toward target', () => {
    const cm = new CounterMissile({ x: 0, y: 0 }, { x: 100, y: 0 }, 50, 50);
    cm.update(0.5);
    expect(cm.position.x).toBeGreaterThan(0);
    expect(cm.position.x).toBeLessThan(100);
  });

  it('arrives at target', () => {
    const cm = new CounterMissile({ x: 0, y: 0 }, { x: 100, y: 0 }, 200, 50);
    cm.update(1.0); // 200px/s * 1s = 200px > 100px distance
    expect(cm.arrived).toBe(true);
    expect(cm.progress).toBe(1);
  });

  it('speed affects travel time', () => {
    const fast = new CounterMissile({ x: 0, y: 0 }, { x: 100, y: 0 }, 200, 50);
    const slow = new CounterMissile({ x: 0, y: 0 }, { x: 100, y: 0 }, 100, 50);
    fast.update(0.3);
    slow.update(0.3);
    expect(fast.progress).toBeGreaterThan(slow.progress);
  });

  it('trail stores positions', () => {
    const cm = new CounterMissile({ x: 0, y: 0 }, { x: 100, y: 0 }, 50, 50);
    cm.update(0.1);
    cm.update(0.1);
    expect(cm.trail.length).toBeGreaterThan(0);
  });

  it('progress goes from 0 to 1', () => {
    const cm = new CounterMissile({ x: 0, y: 0 }, { x: 100, y: 0 }, 50, 50);
    expect(cm.progress).toBe(0);
    cm.update(5); // way past arrival
    expect(cm.progress).toBe(1);
  });

  it('stops updating after arrival', () => {
    const cm = new CounterMissile({ x: 0, y: 0 }, { x: 100, y: 0 }, 200, 50);
    cm.update(1.0); // arrives
    const pos = { ...cm.position };
    cm.update(1.0); // another update
    expect(cm.position.x).toBe(pos.x);
    expect(cm.position.y).toBe(pos.y);
  });

  it('has blastRadius from constructor', () => {
    const cm = new CounterMissile({ x: 0, y: 0 }, { x: 100, y: 0 }, 200, 55);
    expect(cm.blastRadius).toBe(55);
  });
});
