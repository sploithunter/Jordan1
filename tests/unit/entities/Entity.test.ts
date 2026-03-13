import { describe, it, expect } from 'vitest';
import { Entity } from '../../../src/entities/Entity';

class TestEntity extends Entity {
  update(_dt: number): void {}
  render(_ctx: CanvasRenderingContext2D): void {}
}

describe('Entity', () => {
  it('has position', () => {
    const e = new TestEntity({ x: 10, y: 20 });
    expect(e.position.x).toBe(10);
    expect(e.position.y).toBe(20);
  });

  it('starts active', () => {
    const e = new TestEntity({ x: 0, y: 0 });
    expect(e.active).toBe(true);
  });

  it('destroy sets active to false', () => {
    const e = new TestEntity({ x: 0, y: 0 });
    e.destroy();
    expect(e.active).toBe(false);
  });

  it('reset restores active to true', () => {
    const e = new TestEntity({ x: 0, y: 0 });
    e.destroy();
    e.reset();
    expect(e.active).toBe(true);
  });
});
