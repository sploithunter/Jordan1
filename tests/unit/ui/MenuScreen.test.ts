import { describe, it, expect } from 'vitest';
import { MenuScreen } from '../../../src/ui/MenuScreen';
import { createMockContext } from '../../../src/utils/canvas-mock';
import { getSectorTheme } from '../../../src/data/themes';

describe('MenuScreen', () => {
  const theme = getSectorTheme(1);

  it('drawTitleScreen renders NEON COMMAND text', () => {
    const menu = new MenuScreen();
    const ctx = createMockContext();
    menu.drawTitleScreen(ctx as any, theme);
    expect(ctx.fillText).toHaveBeenCalledWith(
      'NEON COMMAND',
      expect.any(Number),
      expect.any(Number),
    );
  });

  it('drawGameOverScreen shows score', () => {
    const menu = new MenuScreen();
    const ctx = createMockContext();
    menu.drawGameOverScreen(ctx as any, 5000, 3, 5000, false, theme);
    expect(ctx.fillText).toHaveBeenCalledWith(
      expect.stringContaining('5,000'),
      expect.any(Number),
      expect.any(Number),
    );
  });

  it('drawGameOverScreen shows NEW HIGH SCORE indicator', () => {
    const menu = new MenuScreen();
    const ctx = createMockContext();
    menu.drawGameOverScreen(ctx as any, 10000, 5, 10000, true, theme);
    const calls = ctx.fillText.mock.calls;
    const hasHighScore = calls.some(
      (call: any[]) => typeof call[0] === 'string' && call[0].includes('NEW HIGH SCORE'),
    );
    expect(hasHighScore).toBe(true);
  });

  it('drawPauseOverlay renders pause options', () => {
    const menu = new MenuScreen();
    const ctx = createMockContext();
    menu.drawPauseOverlay(ctx as any, theme);
    const calls = ctx.fillText.mock.calls;
    const texts = calls.map((c: any[]) => c[0]);
    expect(texts).toContain('PAUSED');
    expect(texts.some((t: string) => t.includes('RESUME'))).toBe(true);
    expect(texts.some((t: string) => t.includes('QUIT'))).toBe(true);
  });

  it('drawPauseOverlay renders frosted overlay', () => {
    const menu = new MenuScreen();
    const ctx = createMockContext();
    menu.drawPauseOverlay(ctx as any, theme);
    // Should draw a dark overlay rectangle
    expect(ctx.fillRect).toHaveBeenCalled();
  });
});
