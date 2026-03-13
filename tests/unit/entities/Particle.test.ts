import { describe, it, expect } from 'vitest';
import { Particle } from '../../../src/entities/Particle';

describe('Particle', () => {
  it('position updates by velocity', () => {
    const p = new Particle({ x: 0, y: 0 }, { x: 10, y: 20 }, 1.0);
    p.update(0.5);
    expect(p.position.x).toBeCloseTo(5);
    expect(p.position.y).toBeCloseTo(10);
  });

  it('alpha decays over lifetime', () => {
    const p = new Particle({ x: 0, y: 0 }, { x: 0, y: 0 }, 1.0);
    p.update(0.5);
    expect(p.alpha).toBeCloseTo(0.5);
    p.update(0.5);
    expect(p.alpha).toBeCloseTo(0);
  });

  it('is expired after lifetime', () => {
    const p = new Particle({ x: 0, y: 0 }, { x: 0, y: 0 }, 0.5);
    expect(p.isExpired()).toBe(false);
    p.update(0.6);
    expect(p.isExpired()).toBe(true);
  });
});
