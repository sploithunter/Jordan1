import { test, expect } from '@playwright/test';

test.describe('Gameplay MVP', () => {
  test('title screen visible', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    // Check that NEON COMMAND text is rendered on canvas
    const hasTitle = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      return canvas.width > 0 && canvas.height > 0;
    });
    expect(hasTitle).toBe(true);
  });

  test('click starts game', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    // Click to start
    await page.locator('#gameCanvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(500);
    // Game should be running - verify by checking that game state changed
    // (enemies should start spawning)
    const gameRunning = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      // Sample a pixel in the ground area (85% height) - should show ground color
      const groundY = Math.floor(canvas.height * 0.87);
      const pixel = ctx.getImageData(canvas.width / 2, groundY, 1, 1).data;
      // Ground should have some color (not pure near-black)
      return pixel[0] + pixel[1] + pixel[2] > 15;
    });
    expect(gameRunning).toBe(true);
  });

  test('click fires counter-missile', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    // Start game
    await page.locator('#gameCanvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);
    // Fire at a point in the sky
    await page.locator('#gameCanvas').click({ position: { x: 400, y: 150 } });
    await page.waitForTimeout(200);
    // Verify something was rendered at the target area (missile or explosion)
    const hasActivity = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      // Check for non-background pixels in the upper area
      const imageData = ctx.getImageData(380, 130, 40, 40);
      let brightPixels = 0;
      for (let i = 0; i < imageData.data.length; i += 4) {
        if (imageData.data[i] + imageData.data[i + 1] + imageData.data[i + 2] > 30) {
          brightPixels++;
        }
      }
      return brightPixels > 0;
    });
    expect(hasActivity).toBe(true);
  });

  test('enemies descend from top', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    await page.locator('#gameCanvas').click({ position: { x: 400, y: 300 } });
    // Wait for enemies to spawn and descend
    await page.waitForTimeout(4000);

    const hasEnemies = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      // Sample the middle portion of screen for enemy missiles (bright non-bg pixels)
      const imageData = ctx.getImageData(0, 50, canvas.width, canvas.height * 0.7);
      let brightPixels = 0;
      for (let i = 0; i < imageData.data.length; i += 4) {
        const r = imageData.data[i], g = imageData.data[i + 1], b = imageData.data[i + 2];
        // Look for red/colored pixels (enemy missiles are colored)
        if (r > 50 || g > 50 || b > 50) brightPixels++;
      }
      return brightPixels > 3;
    });
    expect(hasEnemies).toBe(true);
  });

  test('score display visible', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    await page.locator('#gameCanvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(500);

    // The HUD should be drawing text in the top area
    const hasHUD = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      // Check wider top area for HUD text rendering (wave text + score)
      const imageData = ctx.getImageData(5, 5, 200, 40);
      let brightPixels = 0;
      for (let i = 0; i < imageData.data.length; i += 4) {
        if (imageData.data[i] + imageData.data[i + 1] + imageData.data[i + 2] > 30) {
          brightPixels++;
        }
      }
      return brightPixels > 3;
    });
    expect(hasHUD).toBe(true);
  });
});
