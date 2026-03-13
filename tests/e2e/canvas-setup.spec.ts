import { test, expect } from '@playwright/test';

test.describe('Canvas Setup', () => {
  test('canvas element exists on page', async ({ page }) => {
    await page.goto('/');
    const canvas = page.locator('#gameCanvas');
    await expect(canvas).toBeVisible();
  });

  test('canvas fills viewport', async ({ page }) => {
    await page.goto('/');
    const viewport = page.viewportSize()!;
    const canvasSize = await page.locator('#gameCanvas').evaluate((el) => {
      const canvas = el as HTMLCanvasElement;
      return { width: canvas.width, height: canvas.height };
    });
    expect(canvasSize.width).toBe(viewport.width);
    expect(canvasSize.height).toBe(viewport.height);
  });

  test('canvas background is near-black (#0a0a0f)', async ({ page }) => {
    await page.goto('/');
    // Wait for canvas to render
    await page.waitForTimeout(100);
    const color = await page.locator('#gameCanvas').evaluate((el) => {
      const canvas = el as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      const pixel = ctx.getImageData(10, 10, 1, 1).data;
      return { r: pixel[0], g: pixel[1], b: pixel[2] };
    });
    // #0a0a0f = rgb(10, 10, 15)
    expect(color.r).toBeLessThan(20);
    expect(color.g).toBeLessThan(20);
    expect(color.b).toBeLessThan(25);
  });

  test('canvas resizes with window', async ({ page }) => {
    await page.goto('/');
    await page.setViewportSize({ width: 800, height: 600 });
    await page.waitForTimeout(100);
    const size1 = await page.locator('#gameCanvas').evaluate((el) => {
      const canvas = el as HTMLCanvasElement;
      return { width: canvas.width, height: canvas.height };
    });
    expect(size1.width).toBe(800);
    expect(size1.height).toBe(600);

    await page.setViewportSize({ width: 1024, height: 768 });
    await page.waitForTimeout(100);
    const size2 = await page.locator('#gameCanvas').evaluate((el) => {
      const canvas = el as HTMLCanvasElement;
      return { width: canvas.width, height: canvas.height };
    });
    expect(size2.width).toBe(1024);
    expect(size2.height).toBe(768);
  });
});
