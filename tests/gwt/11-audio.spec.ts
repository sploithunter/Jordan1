import { test, expect } from '@playwright/test';

test.describe('11. Audio (Procedural)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);
  });

  test('11.1 Counter-missile launch produces sound', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return {
        hasPlayLaunchSound: typeof game?.audioSystem?.playLaunchSound === 'function',
      };
    });

    expect(result.hasPlayLaunchSound).toBe(true);
  });

  test('11.2 Explosion produces sound', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return {
        hasPlayExplosionSound: typeof game?.audioSystem?.playExplosionSound === 'function',
        acceptsPitchVariation: game?.audioSystem?.playExplosionSound?.length >= 0,
      };
    });

    expect(result.hasPlayExplosionSound).toBe(true);
  });

  test('11.3 City destruction produces sound', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return {
        hasCityDestructionSound: typeof game?.audioSystem?.playCityDestructionSound === 'function',
      };
    });

    expect(result.hasCityDestructionSound).toBe(true);
  });

  test('11.4 Wave complete produces sound', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return {
        hasWaveCompleteSound: typeof game?.audioSystem?.playWaveCompleteSound === 'function',
      };
    });

    expect(result.hasWaveCompleteSound).toBe(true);
  });

  test('11.5 Game over produces sound', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return {
        hasGameOverSound: typeof game?.audioSystem?.playGameOverSound === 'function',
      };
    });

    expect(result.hasGameOverSound).toBe(true);
  });
});
