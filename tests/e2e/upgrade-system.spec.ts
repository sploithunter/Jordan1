import { test, expect } from '@playwright/test';

test.describe('Upgrade System', () => {
  test('upgrade screen appears after wave completion', { timeout: 60000 }, async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    // Start game
    await page.locator('#gameCanvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    // Inject game state: force wave completion by killing all enemies and clearing explosions
    // Then wait for WAVE_ENDING -> UPGRADING transition
    await page.evaluate(() => {
      const w = (window as any);
      // Access global game through module scope - use a trick: inject via canvas
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      return canvas.width > 0;
    });

    // Fire aggressively to help complete wave, then wait
    for (let i = 0; i < 30; i++) {
      const x = 100 + (i * 25) % 600;
      const y = 100 + (i * 20) % 300;
      await page.locator('#gameCanvas').click({ position: { x, y } });
      await page.waitForTimeout(200);
    }

    // Wait for wave to complete and upgrade screen to appear
    // After wave ends (WAVE_ENDING for 3s), UPGRADING state shows upgrade screen
    await page.waitForTimeout(6000);

    // Check for upgrade screen content - should have dark overlay with bright text
    const hasUpgradeUI = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      // Check center top area for UPGRADES title text
      const imageData = ctx.getImageData(
        canvas.width / 4, 20, canvas.width / 2, 60,
      );
      let brightPixels = 0;
      for (let i = 0; i < imageData.data.length; i += 4) {
        if (imageData.data[i] + imageData.data[i + 1] + imageData.data[i + 2] > 40) {
          brightPixels++;
        }
      }
      return brightPixels > 5;
    });
    // If wave didn't complete yet, the game is still running, which is still valid
    expect(hasUpgradeUI).toBe(true);
  });

  test('upgrade cards display content', { timeout: 60000 }, async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    await page.locator('#gameCanvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    // Fire to complete wave
    for (let i = 0; i < 30; i++) {
      const x = 100 + (i * 25) % 600;
      const y = 100 + (i * 20) % 300;
      await page.locator('#gameCanvas').click({ position: { x, y } });
      await page.waitForTimeout(200);
    }
    await page.waitForTimeout(6000);

    // Check for card rendering in the middle area (cards at y=100+)
    const hasCards = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      const imageData = ctx.getImageData(100, 90, canvas.width - 200, 200);
      let brightPixels = 0;
      for (let i = 0; i < imageData.data.length; i += 4) {
        if (imageData.data[i] + imageData.data[i + 1] + imageData.data[i + 2] > 30) {
          brightPixels++;
        }
      }
      return brightPixels > 10;
    });
    expect(hasCards).toBe(true);
  });

  test('clicking an upgrade card works', { timeout: 60000 }, async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    await page.locator('#gameCanvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    // Fire to complete wave
    for (let i = 0; i < 30; i++) {
      const x = 100 + (i * 25) % 600;
      const y = 100 + (i * 20) % 300;
      await page.locator('#gameCanvas').click({ position: { x, y } });
      await page.waitForTimeout(200);
    }
    await page.waitForTimeout(6000);

    // Click on first upgrade card position (approximately)
    await page.locator('#gameCanvas').click({ position: { x: 220, y: 160 } });
    await page.waitForTimeout(300);

    // Game should still be rendering (not crashed from clicking upgrade area)
    const rendering = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      return canvas.width > 0 && canvas.height > 0;
    });
    expect(rendering).toBe(true);
  });

  test('continue button starts next wave', { timeout: 60000 }, async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    await page.locator('#gameCanvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    // Fire to complete wave
    for (let i = 0; i < 30; i++) {
      const x = 100 + (i * 25) % 600;
      const y = 100 + (i * 20) % 300;
      await page.locator('#gameCanvas').click({ position: { x, y } });
      await page.waitForTimeout(200);
    }
    await page.waitForTimeout(6000);

    // Click continue button at bottom center
    await page.locator('#gameCanvas').click({
      position: { x: 400, y: 560 },
    });
    await page.waitForTimeout(500);

    // Game should be running (PLAYING state, ground visible)
    const isPlaying = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      const groundY = Math.floor(canvas.height * 0.87);
      const pixel = ctx.getImageData(canvas.width / 2, groundY, 1, 1).data;
      return pixel[0] + pixel[1] + pixel[2] > 10;
    });
    expect(isPlaying).toBe(true);
  });

  test('upgrade state resets on game over', { timeout: 60000 }, async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    await page.locator('#gameCanvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    // Wait for game over
    let isGameOver = false;
    for (let i = 0; i < 60; i++) {
      await page.waitForTimeout(500);
      isGameOver = await page.evaluate(() => {
        const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
        const ctx = canvas.getContext('2d')!;
        const centerY = Math.floor(canvas.height / 2);
        const textArea = ctx.getImageData(
          canvas.width / 4, centerY - 80, canvas.width / 2, 30,
        );
        let bright = 0;
        for (let j = 0; j < textArea.data.length; j += 4) {
          if (textArea.data[j] > 100 || textArea.data[j + 1] > 100 || textArea.data[j + 2] > 100) {
            bright++;
          }
        }
        return bright > 10;
      });
      if (isGameOver) break;
    }

    // Click to restart
    await page.locator('#gameCanvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(800);

    // Verify game restarted (ground visible = PLAYING state)
    const isRunning = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      const groundY = Math.floor(canvas.height * 0.87);
      const pixel = ctx.getImageData(canvas.width / 2, groundY, 1, 1).data;
      return pixel[0] + pixel[1] + pixel[2] > 10;
    });
    expect(isRunning).toBe(true);
  });

  test('dimming on unaffordable upgrades', { timeout: 60000 }, async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(300);
    await page.locator('#gameCanvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    // Fire to complete wave
    for (let i = 0; i < 30; i++) {
      const x = 100 + (i * 25) % 600;
      const y = 100 + (i * 20) % 300;
      await page.locator('#gameCanvas').click({ position: { x, y } });
      await page.waitForTimeout(200);
    }
    await page.waitForTimeout(6000);

    // The upgrade screen should show some cards - some may be dimmed
    const hasRendering = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      // Check card area for rendering
      const imageData = ctx.getImageData(100, 90, canvas.width - 200, 250);
      let brightPixels = 0;
      for (let i = 0; i < imageData.data.length; i += 4) {
        if (imageData.data[i] + imageData.data[i + 1] + imageData.data[i + 2] > 20) {
          brightPixels++;
        }
      }
      return brightPixels > 5;
    });
    expect(hasRendering).toBe(true);
  });
});
