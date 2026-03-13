import { describe, it, expect } from 'vitest';
import { EnemyMissile } from '../../../src/entities/EnemyMissile';

describe('EnemyMissile', () => {
  it('starts at origin', () => {
    const em = new EnemyMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 100);
    expect(em.position.x).toBe(200);
    expect(em.position.y).toBe(0);
  });

  it('descends toward target', () => {
    const em = new EnemyMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 100);
    em.update(1.0);
    expect(em.position.y).toBeGreaterThan(0);
  });

  it('arrives at target', () => {
    const em = new EnemyMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 1000);
    em.update(1.0); // 1000px/s * 1s = 1000px > 500px
    expect(em.arrived).toBe(true);
  });

  it('standard has no split', () => {
    const em = new EnemyMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 100, 'standard');
    em.update(3.0); // past split altitude
    expect(em.shouldSplit()).toBe(false);
  });

  it('MIRV shouldSplit at split altitude', () => {
    const em = new EnemyMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 100, 'mirv', 0.5);
    // Move past split altitude
    em.update(3.0);
    expect(em.shouldSplit()).toBe(true);
  });

  it('MIRV should not split before altitude', () => {
    const em = new EnemyMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 100, 'mirv', 0.5);
    em.update(0.5); // 100px/s * 0.5s = 50px; progress = 50/500 = 0.1
    expect(em.shouldSplit()).toBe(false);
  });

  it('MIRV should not split after already split', () => {
    const em = new EnemyMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 100, 'mirv', 0.5);
    em.update(3.0);
    em.split();
    expect(em.shouldSplit()).toBe(false);
  });

  it('has point value based on type', () => {
    const standard = new EnemyMissile({ x: 0, y: 0 }, { x: 0, y: 500 }, 100, 'standard');
    const mirv = new EnemyMissile({ x: 0, y: 0 }, { x: 0, y: 500 }, 100, 'mirv');
    expect(standard.points).toBe(25);
    expect(mirv.points).toBe(50);
  });

  it('MIRV split creates 2-3 children', () => {
    const em = new EnemyMissile({ x: 400, y: 0 }, { x: 400, y: 500 }, 100, 'mirv', 0.5);
    em.update(3.0); // past split altitude
    const children = em.split();
    expect(children.length).toBeGreaterThanOrEqual(2);
    expect(children.length).toBeLessThanOrEqual(3);
  });

  it('MIRV children have diverging targets', () => {
    const em = new EnemyMissile({ x: 400, y: 0 }, { x: 400, y: 500 }, 100, 'mirv', 0.5);
    em.update(3.0);
    const children = em.split();
    const targetXs = children.map((c) => c.target.x);
    // Children should have different target X positions
    const unique = new Set(targetXs);
    expect(unique.size).toBe(children.length);
  });

  it('MIRV split marks hasSplit and deactivates parent', () => {
    const em = new EnemyMissile({ x: 400, y: 0 }, { x: 400, y: 500 }, 100, 'mirv', 0.5);
    em.update(3.0);
    em.split();
    expect(em.hasSplit).toBe(true);
    expect(em.active).toBe(false);
  });

  it('MIRV children are standard type with 25 points', () => {
    const em = new EnemyMissile({ x: 400, y: 0 }, { x: 400, y: 500 }, 100, 'mirv', 0.5);
    em.update(3.0);
    const children = em.split();
    for (const child of children) {
      expect(child.type).toBe('standard');
      expect(child.points).toBe(25);
    }
  });
});
