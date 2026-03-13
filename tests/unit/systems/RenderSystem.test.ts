import { describe, it, expect } from 'vitest';
import { RenderSystem } from '../../../src/systems/RenderSystem';
import { createMockContext } from '../../../src/utils/canvas-mock';
import { getSectorTheme } from '../../../src/data/themes';

describe('RenderSystem', () => {
  const rs = new RenderSystem();
  const theme = getSectorTheme(1);

  it('clear fills background', () => {
    const ctx = createMockContext();
    rs.clear(ctx as any, 800, 600);
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 800, 600);
  });

  it('applyGlow sets shadowBlur', () => {
    const ctx = createMockContext();
    rs.applyGlow(ctx as any, '#00aaff', 10);
    expect(ctx.shadowBlur).toBe(10);
    expect(ctx.shadowColor).toBe('#00aaff');
  });

  it('clearGlow resets shadow', () => {
    const ctx = createMockContext();
    rs.applyGlow(ctx as any, '#00aaff', 10);
    rs.clearGlow(ctx as any);
    expect(ctx.shadowBlur).toBe(0);
  });

  it('drawCrosshair draws at position', () => {
    const ctx = createMockContext();
    rs.drawCrosshair(ctx as any, { x: 200, y: 300 }, theme);
    expect(ctx.beginPath).toHaveBeenCalled();
    expect(ctx.stroke).toHaveBeenCalled();
  });

  it('drawGround uses theme colors', () => {
    const ctx = createMockContext();
    rs.drawGround(ctx as any, 800, 600, theme);
    expect(ctx.fillRect).toHaveBeenCalled();
    expect(ctx.stroke).toHaveBeenCalled();
  });

  it('applyBloom applies screen composite operation', () => {
    const ctx = createMockContext();
    rs.applyBloom(ctx as any);
    expect(ctx.save).toHaveBeenCalled();
    expect(ctx.restore).toHaveBeenCalled();
  });

  it('drawCitySkyline draws background buildings', () => {
    const ctx = createMockContext();
    rs.drawCitySkyline(ctx as any, 800, 600, theme);
    expect(ctx.fillRect).toHaveBeenCalled();
  });

  it('screen shake decays over time', () => {
    const rs2 = new RenderSystem();
    rs2.triggerScreenShake(10, 0.5);
    const ctx = createMockContext();
    // Initial intensity
    expect(rs2.getShakeIntensity()).toBeCloseTo(10, 0);
    // After some time
    rs2.applyScreenShake(ctx as any, 0.25);
    rs2.endScreenShake(ctx as any);
    expect(rs2.getShakeIntensity()).toBeCloseTo(5, 0);
    // After full duration
    rs2.applyScreenShake(ctx as any, 0.25);
    rs2.endScreenShake(ctx as any);
    expect(rs2.getShakeIntensity()).toBe(0);
  });

  it('screen shake returns false when not shaking', () => {
    const rs2 = new RenderSystem();
    const ctx = createMockContext();
    const result = rs2.applyScreenShake(ctx as any, 0.1);
    expect(result).toBe(false);
  });
});
