import { describe, it, expect, vi } from 'vitest';
import { Input } from '../../../src/game/Input';
import type { Vec2 } from '../../../src/types';

describe('Input', () => {
  it('fires on click above defense line', () => {
    const input = new Input();
    const spy = vi.fn();
    input.onFire(spy);
    input.setDefenseLineY(400);
    input.simulateClick({ x: 200, y: 200 });
    expect(spy).toHaveBeenCalledWith({ x: 200, y: 200 });
  });

  it('ignores click below defense line', () => {
    const input = new Input();
    const spy = vi.fn();
    input.onFire(spy);
    input.setDefenseLineY(400);
    input.simulateClick({ x: 200, y: 450 });
    expect(spy).not.toHaveBeenCalled();
  });

  it('ignores click on defense line', () => {
    const input = new Input();
    const spy = vi.fn();
    input.onFire(spy);
    input.setDefenseLineY(400);
    input.simulateClick({ x: 200, y: 400 });
    expect(spy).not.toHaveBeenCalled();
  });

  it('disable prevents firing', () => {
    const input = new Input();
    const spy = vi.fn();
    input.onFire(spy);
    input.setDefenseLineY(400);
    input.disable();
    input.simulateClick({ x: 200, y: 200 });
    expect(spy).not.toHaveBeenCalled();
  });

  it('enable allows firing after disable', () => {
    const input = new Input();
    const spy = vi.fn();
    input.onFire(spy);
    input.setDefenseLineY(400);
    input.disable();
    input.enable();
    input.simulateClick({ x: 200, y: 200 });
    expect(spy).toHaveBeenCalled();
  });

  it('touch event fires missile', () => {
    const input = new Input();
    const spy = vi.fn();
    input.onFire(spy);
    input.setDefenseLineY(400);
    input.simulateTouch({ x: 300, y: 150 });
    expect(spy).toHaveBeenCalledWith({ x: 300, y: 150 });
  });

  it('no callback set does not throw', () => {
    const input = new Input();
    input.setDefenseLineY(400);
    expect(() => input.simulateClick({ x: 200, y: 200 })).not.toThrow();
  });
});
