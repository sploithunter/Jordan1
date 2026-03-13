import { test, expect } from '@playwright/test';

test.describe('14. Performance', () => {
  test('14.1 Frame rate target on desktop', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(500);

    const frameData = await page.evaluate(() => {
      return new Promise<{ avgFrameTime: number; maxFrame: number; frameCount: number }>((resolve) => {
        const frames: number[] = [];
        let lastTime = performance.now();
        let count = 0;

        function measure() {
          const now = performance.now();
          frames.push(now - lastTime);
          lastTime = now;
          count++;
          if (count < 60) {
            requestAnimationFrame(measure);
          } else {
            const avg = frames.reduce((a, b) => a + b, 0) / frames.length;
            resolve({
              avgFrameTime: avg,
              maxFrame: Math.max(...frames),
              frameCount: frames.length,
            });
          }
        }
        requestAnimationFrame(measure);
      });
    });

    // Average frame time should be under 33ms (30fps)
    expect(frameData.avgFrameTime).toBeLessThan(33);
    // No single frame should exceed 100ms (allows for CI overhead)
    expect(frameData.maxFrame).toBeLessThan(100);
  });

  test('14.2 Particle budget is enforced', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Emit many particles
      for (let i = 0; i < 100; i++) {
        game.particleSystem.emit({
          position: { x: Math.random() * 800, y: Math.random() * 600 },
          count: 10,
          speed: 50,
          lifetime: 5,
          color: '#ffffff',
          size: 2,
        });
      }
      return {
        count: game.particleSystem.getActiveCount(),
        withinBudget: game.particleSystem.getActiveCount() <= 500,
      };
    });

    expect(result!.withinBudget).toBe(true);
  });
});
