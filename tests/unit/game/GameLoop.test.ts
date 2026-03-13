import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GameLoop } from '../../../src/game/GameLoop';

describe('GameLoop', () => {
  let rafCallbacks: Map<number, (timestamp: number) => void>;
  let rafId: number;
  let originalRaf: typeof requestAnimationFrame;
  let originalCaf: typeof cancelAnimationFrame;

  beforeEach(() => {
    rafCallbacks = new Map();
    rafId = 0;
    originalRaf = globalThis.requestAnimationFrame;
    originalCaf = globalThis.cancelAnimationFrame;
    globalThis.requestAnimationFrame = vi.fn((cb: FrameRequestCallback) => {
      const id = ++rafId;
      rafCallbacks.set(id, cb);
      return id;
    }) as any;
    globalThis.cancelAnimationFrame = vi.fn((id: number) => {
      rafCallbacks.delete(id);
    });
  });

  afterEach(() => {
    globalThis.requestAnimationFrame = originalRaf;
    globalThis.cancelAnimationFrame = originalCaf;
  });

  function simulateFrame(timestamp: number): void {
    const entries = Array.from(rafCallbacks.entries());
    if (entries.length === 0) return;
    const [id, cb] = entries[entries.length - 1];
    rafCallbacks.delete(id);
    cb(timestamp);
  }

  it('calls update and render on tick', () => {
    const update = vi.fn();
    const render = vi.fn();
    const loop = new GameLoop(update, render);
    loop.start();

    simulateFrame(100);    // initializes lastTime (non-zero)
    simulateFrame(120);    // 20ms elapsed, enough for 1 fixed step

    expect(update).toHaveBeenCalled();
    expect(render).toHaveBeenCalled();
  });

  it('pause stops update calls but still renders', () => {
    const update = vi.fn();
    const render = vi.fn();
    const loop = new GameLoop(update, render);
    loop.start();

    simulateFrame(100);
    loop.pause();
    simulateFrame(120);

    expect(update).not.toHaveBeenCalled();
    expect(render).toHaveBeenCalled();
  });

  it('resume restarts updates', () => {
    const update = vi.fn();
    const render = vi.fn();
    const loop = new GameLoop(update, render);
    loop.start();

    simulateFrame(100);
    loop.pause();
    simulateFrame(120);
    loop.resume();
    simulateFrame(140);  // re-init lastTime (resume resets it to 0)
    simulateFrame(160);  // actual update

    expect(update).toHaveBeenCalled();
  });

  it('uses fixed timestep', () => {
    const update = vi.fn();
    const render = vi.fn();
    const loop = new GameLoop(update, render);
    loop.start();

    simulateFrame(100);
    simulateFrame(120);

    expect(update).toHaveBeenCalledWith(GameLoop.FIXED_TIMESTEP);
  });

  it('stop halts the loop', () => {
    const loop = new GameLoop(vi.fn(), vi.fn());
    loop.start();
    expect(loop.isRunning()).toBe(true);
    loop.stop();
    expect(loop.isRunning()).toBe(false);
  });

  it('isPaused reflects state', () => {
    const loop = new GameLoop(vi.fn(), vi.fn());
    loop.start();
    expect(loop.isPaused()).toBe(false);
    loop.pause();
    expect(loop.isPaused()).toBe(true);
    loop.resume();
    expect(loop.isPaused()).toBe(false);
  });
});
