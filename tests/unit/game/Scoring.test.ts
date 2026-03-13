import { describe, it, expect } from 'vitest';
import { Scoring } from '../../../src/game/Scoring';

describe('Scoring', () => {
  it('starts at 0', () => {
    const s = new Scoring();
    expect(s.score).toBe(0);
  });

  it('addKill increases score', () => {
    const s = new Scoring();
    s.addKill(25);
    expect(s.score).toBe(25);
  });

  it('chain bonus for 3+ kills', () => {
    const s = new Scoring();
    const points = s.addKill(25, 3);
    expect(points).toBeGreaterThan(25);
  });

  it('no chain bonus for less than 3 kills', () => {
    const s = new Scoring();
    const points = s.addKill(25, 2);
    expect(points).toBe(25);
  });

  it('multiplier increases with wave', () => {
    const s = new Scoring();
    expect(s.getMultiplier(1)).toBe(1);
    expect(s.getMultiplier(5)).toBe(2);
    expect(s.getMultiplier(9)).toBe(3);
  });

  it('multiplier applies to kills', () => {
    const s = new Scoring();
    s.updateMultiplier(5); // 2x
    const points = s.addKill(25);
    expect(points).toBe(50);
  });

  it('wave bonus for cities and ammo', () => {
    const s = new Scoring();
    const bonus = s.addWaveBonus(4, 10);
    expect(bonus).toBe(4 * 100 + 10 * 10); // 500
  });

  it('wave bonus applies multiplier', () => {
    const s = new Scoring();
    s.updateMultiplier(5); // 2x
    const bonus = s.addWaveBonus(4, 10);
    expect(bonus).toBe(Math.floor((4 * 100 * 2) + (10 * 10 * 2))); // 1000
  });

  it('reset clears score and multiplier', () => {
    const s = new Scoring();
    s.addKill(100);
    s.updateMultiplier(10);
    s.reset();
    expect(s.score).toBe(0);
    expect(s.multiplier).toBe(1);
  });

  it('multiple kills accumulate', () => {
    const s = new Scoring();
    s.addKill(25);
    s.addKill(25);
    s.addKill(50);
    expect(s.score).toBe(100);
  });
});
