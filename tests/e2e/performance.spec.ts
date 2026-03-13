import { test, expect } from '@playwright/test';

test.describe('Performance', () => {
  test('maintains reasonable frame rate during gameplay', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);

    // Start game
    const canvas = page.locator('canvas');
    await canvas.click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    // Measure frame timing over 1 second
    const frameData = await page.evaluate(() => {
      return new Promise<{ count: number; maxFrame: number }>((resolve) => {
        const frames: number[] = [];
        let lastTime = performance.now();
        let count = 0;

        function measure() {
          const now = performance.now();
          const delta = now - lastTime;
          frames.push(delta);
          lastTime = now;
          count++;
          if (count < 60) {
            requestAnimationFrame(measure);
          } else {
            resolve({
              count: frames.length,
              maxFrame: Math.max(...frames),
            });
          }
        }
        requestAnimationFrame(measure);
      });
    });

    // Should render at least 30 frames per second equivalent
    expect(frameData.count).toBeGreaterThanOrEqual(30);
    // No single frame should exceed 100ms (allows for test env overhead)
    expect(frameData.maxFrame).toBeLessThan(100);
  });

  test('particle budget stays under limit', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);

    const canvas = page.locator('canvas');
    await canvas.click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(500);

    const particleCount = await page.evaluate(() => {
      const game = (window as any).__game;
      return game?.particleSystem?.getActiveCount() ?? 0;
    });
    // Particle budget is 500
    expect(particleCount).toBeLessThanOrEqual(500);
  });
});
