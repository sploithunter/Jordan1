import { describe, it, expect } from 'vitest';
import { Explosion } from '../../../src/entities/Explosion';

describe('Explosion', () => {
  it('starts expanding at radius 0', () => {
    const e = new Explosion({ x: 100, y: 100 }, 50);
    expect(e.phase).toBe('expanding');
    expect(e.currentRadius).toBe(0);
  });

  it('expands over 0.3s with easeOut', () => {
    const e = new Explosion({ x: 100, y: 100 }, 50);
    e.update(0.15); // halfway
    expect(e.currentRadius).toBeGreaterThan(0);
    expect(e.currentRadius).toBeLessThan(50);
    expect(e.phase).toBe('expanding');
  });

  it('reaches maxRadius after expand duration', () => {
    const e = new Explosion({ x: 100, y: 100 }, 50);
    e.update(0.3);
    expect(e.currentRadius).toBe(50);
    expect(e.phase).toBe('holding');
  });

  it('holds at maxRadius during hold phase', () => {
    const e = new Explosion({ x: 100, y: 100 }, 50);
    e.update(0.3); // expand
    e.update(0.2); // hold halfway
    expect(e.currentRadius).toBe(50);
    expect(e.phase).toBe('holding');
  });

  it('transitions to contracting after hold', () => {
    const e = new Explosion({ x: 100, y: 100 }, 50);
    e.update(0.3); // expand
    e.update(0.4); // hold
    expect(e.phase).toBe('contracting');
  });

  it('contracts to 0 after contract duration', () => {
    const e = new Explosion({ x: 100, y: 100 }, 50);
    e.update(0.3); // expand
    e.update(0.4); // hold
    e.update(0.3); // contract
    expect(e.phase).toBe('done');
    expect(e.currentRadius).toBe(0);
  });

  it('transitions through all phases', () => {
    const e = new Explosion({ x: 100, y: 100 }, 50);
    expect(e.phase).toBe('expanding');
    e.update(0.3);
    expect(e.phase).toBe('holding');
    e.update(0.4);
    expect(e.phase).toBe('contracting');
    e.update(0.3);
    expect(e.phase).toBe('done');
  });

  it('isActive true during expand/hold/contract', () => {
    const e = new Explosion({ x: 100, y: 100 }, 50);
    expect(e.isActive()).toBe(true);
    e.update(0.3);
    expect(e.isActive()).toBe(true);
    e.update(0.4);
    expect(e.isActive()).toBe(true);
  });

  it('isActive false when done', () => {
    const e = new Explosion({ x: 100, y: 100 }, 50);
    e.update(0.3);
    e.update(0.4);
    e.update(0.3);
    expect(e.isActive()).toBe(false);
  });

  it('containsPoint inside radius', () => {
    const e = new Explosion({ x: 100, y: 100 }, 50);
    e.update(0.3); // full expand
    expect(e.containsPoint({ x: 120, y: 120 })).toBe(true);
  });

  it('containsPoint outside radius', () => {
    const e = new Explosion({ x: 100, y: 100 }, 50);
    e.update(0.3); // full expand
    expect(e.containsPoint({ x: 200, y: 200 })).toBe(false);
  });

  it('containsPoint on boundary', () => {
    const e = new Explosion({ x: 100, y: 100 }, 50);
    e.update(0.3); // full expand at radius 50
    expect(e.containsPoint({ x: 150, y: 100 })).toBe(true);
  });

  it('total lifecycle is approximately 1 second', () => {
    const totalDuration = Explosion.EXPAND_DURATION + Explosion.HOLD_DURATION + Explosion.CONTRACT_DURATION;
    expect(totalDuration).toBeCloseTo(1.0);
  });

  it('easeOut makes expansion faster at start', () => {
    const e = new Explosion({ x: 0, y: 0 }, 100);
    e.update(0.15); // half of expand time
    // easeOutQuad(0.5) = 0.75, so radius should be 75
    expect(e.currentRadius).toBeGreaterThan(50); // faster than linear
  });

  it('active is false when done', () => {
    const e = new Explosion({ x: 0, y: 0 }, 50);
    e.update(0.3);
    e.update(0.4);
    e.update(0.3);
    expect(e.active).toBe(false);
  });
});
