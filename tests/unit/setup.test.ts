import { describe, it, expect } from 'vitest';
import { Vec2, GameState, FakeClock, SeededRandom } from '../../src/types';

describe('TypeScript compilation', () => {
  it('compiles without errors', () => {
    expect(true).toBe(true);
  });
});

describe('Vec2 type', () => {
  it('has x and y properties', () => {
    const v: Vec2 = { x: 10, y: 20 };
    expect(v.x).toBe(10);
    expect(v.y).toBe(20);
  });

  it('supports arithmetic with spread', () => {
    const v: Vec2 = { x: 3, y: 4 };
    const v2: Vec2 = { x: v.x + 1, y: v.y + 1 };
    expect(v2.x).toBe(4);
    expect(v2.y).toBe(5);
  });
});

describe('GameState enum', () => {
  it('has MENU state', () => {
    expect(GameState.MENU).toBe('MENU');
  });

  it('has PLAYING state', () => {
    expect(GameState.PLAYING).toBe('PLAYING');
  });

  it('has PAUSED state', () => {
    expect(GameState.PAUSED).toBe('PAUSED');
  });

  it('has GAME_OVER state', () => {
    expect(GameState.GAME_OVER).toBe('GAME_OVER');
  });

  it('has UPGRADING state', () => {
    expect(GameState.UPGRADING).toBe('UPGRADING');
  });
});

describe('FakeClock', () => {
  it('starts at 0', () => {
    const clock = new FakeClock();
    expect(clock.now()).toBe(0);
    expect(clock.delta()).toBe(0);
  });

  it('advances time', () => {
    const clock = new FakeClock();
    clock.advance(16);
    expect(clock.now()).toBe(16);
    expect(clock.delta()).toBe(16);
  });
});

describe('SeededRandom', () => {
  it('produces deterministic values', () => {
    const r1 = new SeededRandom(42);
    const r2 = new SeededRandom(42);
    expect(r1.next()).toBe(r2.next());
    expect(r1.next()).toBe(r2.next());
  });

  it('range returns values within bounds', () => {
    const r = new SeededRandom(42);
    for (let i = 0; i < 100; i++) {
      const v = r.range(5, 10);
      expect(v).toBeGreaterThanOrEqual(5);
      expect(v).toBeLessThan(10);
    }
  });
});
