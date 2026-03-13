import { describe, it, expect } from 'vitest';
import { City } from '../../../src/entities/City';

describe('City', () => {
  it('starts alive', () => {
    const city = new City({ x: 100, y: 500 }, 0);
    expect(city.alive).toBe(true);
  });

  it('starts without shield', () => {
    const city = new City({ x: 100, y: 500 }, 0);
    expect(city.shielded).toBe(false);
  });

  it('hit destroys city', () => {
    const city = new City({ x: 100, y: 500 }, 0);
    city.hit();
    expect(city.alive).toBe(false);
    expect(city.active).toBe(false);
  });

  it('shield absorbs hit then is consumed', () => {
    const city = new City({ x: 100, y: 500 }, 0);
    city.applyShield();
    expect(city.shielded).toBe(true);
    city.hit();
    expect(city.alive).toBe(true);
    expect(city.shielded).toBe(false);
  });

  it('double hit after shield kills city', () => {
    const city = new City({ x: 100, y: 500 }, 0);
    city.applyShield();
    city.hit(); // shield absorbs
    city.hit(); // kills
    expect(city.alive).toBe(false);
  });

  it('rebuild restores city', () => {
    const city = new City({ x: 100, y: 500 }, 0);
    city.hit();
    city.rebuild();
    expect(city.alive).toBe(true);
    expect(city.active).toBe(true);
  });

  it('has correct index', () => {
    const city = new City({ x: 100, y: 500 }, 3);
    expect(city.index).toBe(3);
  });

  it('reset restores all state', () => {
    const city = new City({ x: 100, y: 500 }, 0);
    city.applyShield();
    city.hit(); // shield consumed
    city.hit(); // destroyed
    city.reset();
    expect(city.alive).toBe(true);
    expect(city.active).toBe(true);
    expect(city.shielded).toBe(false);
  });
});
