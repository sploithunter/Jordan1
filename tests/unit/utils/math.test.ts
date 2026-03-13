import { describe, it, expect } from 'vitest';
import {
  distance, lerp, clamp, normalize, scale, add, subtract,
  magnitude, angleBetween, easeOutQuad, easeInQuad, randomRange, lerpVec2,
} from '../../../src/utils/math';

describe('distance', () => {
  it('calculates distance from (0,0) to (3,4) as 5', () => {
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });

  it('returns 0 for same point', () => {
    expect(distance({ x: 5, y: 5 }, { x: 5, y: 5 })).toBe(0);
  });

  it('handles negative coordinates', () => {
    expect(distance({ x: -3, y: 0 }, { x: 0, y: 4 })).toBe(5);
  });
});

describe('lerp', () => {
  it('returns a at t=0', () => {
    expect(lerp(10, 20, 0)).toBe(10);
  });

  it('returns b at t=1', () => {
    expect(lerp(10, 20, 1)).toBe(20);
  });

  it('returns midpoint at t=0.5', () => {
    expect(lerp(10, 20, 0.5)).toBe(15);
  });
});

describe('clamp', () => {
  it('clamps below min', () => {
    expect(clamp(-5, 0, 10)).toBe(0);
  });

  it('clamps above max', () => {
    expect(clamp(15, 0, 10)).toBe(10);
  });

  it('returns value within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });
});

describe('normalize', () => {
  it('normalizes to unit vector', () => {
    const result = normalize({ x: 3, y: 4 });
    expect(result.x).toBeCloseTo(0.6);
    expect(result.y).toBeCloseTo(0.8);
  });

  it('handles zero vector', () => {
    const result = normalize({ x: 0, y: 0 });
    expect(result.x).toBe(0);
    expect(result.y).toBe(0);
  });
});

describe('scale', () => {
  it('scales vector', () => {
    const result = scale({ x: 2, y: 3 }, 4);
    expect(result.x).toBe(8);
    expect(result.y).toBe(12);
  });
});

describe('add', () => {
  it('adds vectors', () => {
    const result = add({ x: 1, y: 2 }, { x: 3, y: 4 });
    expect(result.x).toBe(4);
    expect(result.y).toBe(6);
  });
});

describe('subtract', () => {
  it('subtracts vectors', () => {
    const result = subtract({ x: 5, y: 7 }, { x: 2, y: 3 });
    expect(result.x).toBe(3);
    expect(result.y).toBe(4);
  });
});

describe('magnitude', () => {
  it('calculates magnitude', () => {
    expect(magnitude({ x: 3, y: 4 })).toBe(5);
  });
});

describe('angleBetween', () => {
  it('returns correct angle', () => {
    const angle = angleBetween({ x: 0, y: 0 }, { x: 1, y: 0 });
    expect(angle).toBeCloseTo(0);
  });

  it('returns PI/2 for straight up', () => {
    const angle = angleBetween({ x: 0, y: 0 }, { x: 0, y: 1 });
    expect(angle).toBeCloseTo(Math.PI / 2);
  });
});

describe('easeOutQuad', () => {
  it('returns 0 at t=0', () => {
    expect(easeOutQuad(0)).toBe(0);
  });

  it('returns 1 at t=1', () => {
    expect(easeOutQuad(1)).toBe(1);
  });

  it('returns > 0.5 at t=0.5', () => {
    expect(easeOutQuad(0.5)).toBeGreaterThan(0.5);
  });
});

describe('easeInQuad', () => {
  it('returns 0 at t=0', () => {
    expect(easeInQuad(0)).toBe(0);
  });

  it('returns 1 at t=1', () => {
    expect(easeInQuad(1)).toBe(1);
  });

  it('returns < 0.5 at t=0.5', () => {
    expect(easeInQuad(0.5)).toBeLessThan(0.5);
  });
});

describe('randomRange', () => {
  it('returns value within range', () => {
    for (let i = 0; i < 50; i++) {
      const v = randomRange(5, 10);
      expect(v).toBeGreaterThanOrEqual(5);
      expect(v).toBeLessThan(10);
    }
  });
});

describe('lerpVec2', () => {
  it('interpolates between two vectors', () => {
    const result = lerpVec2({ x: 0, y: 0 }, { x: 10, y: 20 }, 0.5);
    expect(result.x).toBe(5);
    expect(result.y).toBe(10);
  });
});
