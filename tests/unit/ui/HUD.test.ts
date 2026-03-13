import { describe, it, expect } from 'vitest';
import { HUD } from '../../../src/ui/HUD';
import { createMockContext } from '../../../src/utils/canvas-mock';
import { getSectorTheme } from '../../../src/data/themes';

describe('HUD', () => {
  const hud = new HUD();
  const theme = getSectorTheme(1);

  it('drawWaveNumber renders wave text', () => {
    const ctx = createMockContext();
    hud.drawWaveNumber(ctx as any, 5, theme);
    expect(ctx.fillText).toHaveBeenCalledWith('WAVE 5', 16, 16);
  });

  it('drawScore renders score text', () => {
    const ctx = createMockContext();
    hud.drawScore(ctx as any, 1000, theme);
    expect(ctx.fillText).toHaveBeenCalled();
  });

  it('drawMenu renders title', () => {
    const ctx = createMockContext();
    hud.drawMenu(ctx as any, theme);
    expect(ctx.fillText).toHaveBeenCalledWith('NEON COMMAND', expect.any(Number), expect.any(Number));
  });

  it('animated counter increments towards target', () => {
    const animHud = new HUD();
    animHud.updateAnimatedScore(1000, 0.5);
    const display = animHud.getDisplayScore();
    expect(display).toBeGreaterThan(0);
    expect(display).toBeLessThanOrEqual(1000);
  });

  it('drawWaveBonusBreakdown shows bonus values', () => {
    const ctx = createMockContext();
    const breakdown = {
      cityBonus: 300,
      ammoBonus: 50,
      totalBonus: 350,
      survivingCities: 3,
      remainingAmmo: 5,
    };
    hud.drawWaveBonusBreakdown(ctx as any, breakdown, 1.0, theme);
    const calls = ctx.fillText.mock.calls;
    const texts = calls.map((c: any[]) => c[0]);
    expect(texts.some((t: string) => t.includes('WAVE COMPLETE'))).toBe(true);
    expect(texts.some((t: string) => t.includes('TOTAL BONUS'))).toBe(true);
  });
});
