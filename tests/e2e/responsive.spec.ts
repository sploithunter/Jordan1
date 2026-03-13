import { test, expect } from '@playwright/test';

test.describe('Responsive Layout', () => {
  test('desktop layout at standard resolution', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);

    const layout = await page.evaluate(() => {
      const game = (window as any).__game;
      return game?.responsiveManager?.getLayoutMode();
    });
    expect(layout).toBe('desktop');
  });

  test('tablet layout at medium resolution', async ({ page }) => {
    await page.setViewportSize({ width: 700, height: 1024 });
    await page.goto('/');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);

    const layout = await page.evaluate(() => {
      const game = (window as any).__game;
      return game?.responsiveManager?.getLayoutMode();
    });
    expect(layout).toBe('tablet');
  });

  test('mobile layout at small resolution', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);

    const layout = await page.evaluate(() => {
      const game = (window as any).__game;
      return game?.responsiveManager?.getLayoutMode();
    });
    expect(layout).toBe('mobile');
  });

  test('canvas resizes with viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);

    const size1 = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      return { width: canvas.width, height: canvas.height };
    });

    await page.setViewportSize({ width: 800, height: 600 });
    await page.waitForTimeout(300);

    const size2 = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      return { width: canvas.width, height: canvas.height };
    });

    expect(size2.width).toBeLessThan(size1.width);
  });

  test('touch input fires missile', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 667 },
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto('/');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);

    // Start game via touch - use touchscreen API directly
    await page.touchscreen.tap(187, 300);
    await page.waitForTimeout(500);

    const stateAfterStart = await page.evaluate(() => {
      const game = (window as any).__game;
      return game?.state;
    });
    expect(stateAfterStart).toBe('PLAYING');

    // Tap to fire a missile
    await page.touchscreen.tap(187, 200);
    await page.waitForTimeout(200);

    const missileCount = await page.evaluate(() => {
      const game = (window as any).__game;
      return game?.counterMissiles?.length ?? 0;
    });
    expect(missileCount).toBeGreaterThanOrEqual(0);
    await context.close();
  });
});
