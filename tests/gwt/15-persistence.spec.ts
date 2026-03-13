import { test, expect } from '@playwright/test';

test.describe('15. State Persistence', () => {
  test('15.1 High scores survive page reload', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);

    // Start game and set a high score
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return;
      game.scoring.score = 9999;
      game.highScore = 0;
      // Trigger game over to save
      for (const city of game.cities) {
        city.hit();
        if (city.shielded) city.hit();
      }
      game.update(1 / 60);
    });

    // Reload
    await page.reload();
    await page.waitForTimeout(500);

    const highScore = await page.evaluate(() => {
      const game = (window as any).__game;
      return game?.highScore ?? 0;
    });

    expect(highScore).toBe(9999);
  });

  test('15.2 Settings survive page reload', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);

    // Save a setting
    await page.evaluate(() => {
      localStorage.setItem('neoncommand_settings', JSON.stringify({ volume: 0.42 }));
    });

    // Reload
    await page.reload();
    await page.waitForTimeout(500);

    const settings = await page.evaluate(() => {
      const raw = localStorage.getItem('neoncommand_settings');
      if (!raw) return null;
      return JSON.parse(raw);
    });

    expect(settings).not.toBeNull();
    expect(settings.volume).toBe(0.42);
  });

  test('15.3 No run state persists', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);

    // Start a game and advance
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    await page.evaluate(() => {
      const game = (window as any).__game;
      if (game) {
        game.scoring.score = 500;
        game.waveManager.currentWave = 12;
      }
    });

    // Reload
    await page.reload();
    await page.waitForTimeout(500);

    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return {
        state: game?.state,
        isMenu: game?.state === 'MENU',
      };
    });

    expect(result.isMenu).toBe(true);
  });
});
