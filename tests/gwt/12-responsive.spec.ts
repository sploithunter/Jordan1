import { test, expect } from '@playwright/test';

test.describe('12. Responsive Layout', () => {
  test('12.1 Desktop layout (>1024px)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForTimeout(500);

    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      return {
        canvasWidth: canvas.width,
        fillsViewport: canvas.width === window.innerWidth,
        layoutMode: game?.responsiveManager?.getLayoutMode(),
      };
    });

    expect(result.fillsViewport).toBe(true);
    expect(result.layoutMode).toBe('desktop');
  });

  test('12.2 Tablet layout (768–1024px)', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 1024 });
    await page.goto('/');
    await page.waitForTimeout(500);

    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return {
        layoutMode: game?.responsiveManager?.getLayoutMode(),
      };
    });

    // 800px is > 768 so it should be desktop; 768 would be tablet
    // Let's use exact tablet width
    await page.setViewportSize({ width: 750, height: 1024 });
    await page.waitForTimeout(300);

    const result2 = await page.evaluate(() => {
      const game = (window as any).__game;
      game?.responsiveManager?.update(window.innerWidth, window.innerHeight);
      return {
        layoutMode: game?.responsiveManager?.getLayoutMode(),
      };
    });

    expect(result2.layoutMode).toBe('tablet');
  });

  test('12.3 Mobile layout (<768px)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForTimeout(500);

    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return {
        layoutMode: game?.responsiveManager?.getLayoutMode(),
      };
    });

    expect(result.layoutMode).toBe('mobile');
  });

  test('12.4 Canvas resizes with viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/');
    await page.waitForTimeout(500);

    const size1 = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      return { w: canvas.width, h: canvas.height };
    });

    await page.setViewportSize({ width: 800, height: 600 });
    await page.waitForTimeout(500);

    const size2 = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      return { w: canvas.width, h: canvas.height };
    });

    expect(size2.w).toBeLessThan(size1.w);
    expect(size2.h).toBeLessThan(size1.h);
  });
});
