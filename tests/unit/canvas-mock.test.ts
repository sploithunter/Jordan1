import { describe, it, expect } from 'vitest';
import { createMockContext } from '../../src/utils/canvas-mock';

describe('createMockContext', () => {
  it('returns a context with fillRect as a spy', () => {
    const ctx = createMockContext();
    ctx.fillRect(0, 0, 100, 100);
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 100, 100);
    expect(ctx.fillRect).toHaveBeenCalledTimes(1);
  });

  it('returns a context with arc as a spy', () => {
    const ctx = createMockContext();
    ctx.arc(50, 50, 25, 0, Math.PI * 2);
    expect(ctx.arc).toHaveBeenCalledWith(50, 50, 25, 0, Math.PI * 2);
  });

  it('records multiple calls', () => {
    const ctx = createMockContext();
    ctx.fillRect(0, 0, 10, 10);
    ctx.fillRect(20, 20, 30, 30);
    expect(ctx.fillRect).toHaveBeenCalledTimes(2);
  });

  it('has default canvas dimensions', () => {
    const ctx = createMockContext();
    expect(ctx.canvas.width).toBe(800);
    expect(ctx.canvas.height).toBe(600);
  });

  it('accepts custom canvas dimensions', () => {
    const ctx = createMockContext(1920, 1080);
    expect(ctx.canvas.width).toBe(1920);
    expect(ctx.canvas.height).toBe(1080);
  });

  it('supports gradient creation', () => {
    const ctx = createMockContext();
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 50);
    gradient.addColorStop(0, 'white');
    expect(ctx.createRadialGradient).toHaveBeenCalled();
  });
});
