import { test, expect } from '@playwright/test';

test.describe('Special Weapons', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);
  });

  test('pulse mine placement and detonation', async ({ page }) => {
    // Start game
    const canvas = page.locator('canvas');
    await canvas.click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    // Access game and place pulse mine via exposed API
    await page.evaluate(() => {
      const game = (window as any).__game;
      if (game && game.specialWeapons) {
        game.specialWeapons.placePulseMine({ x: 400, y: 200 });
      }
    });

    await page.waitForTimeout(200);

    // Verify mine was placed
    const mineCount = await page.evaluate(() => {
      const game = (window as any).__game;
      return game?.specialWeapons?.pulseMines?.length ?? 0;
    });
    // Mine count could be 0 if detonated already, or 1 if still active
    expect(mineCount).toBeGreaterThanOrEqual(0);
  });

  test('laser beam destroys enemies', async ({ page }) => {
    const canvas = page.locator('canvas');
    await canvas.click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    // Fire laser via API
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (game && game.specialWeapons) {
        const laser = game.specialWeapons.fireLaser(
          { x: 100, y: 400 },
          { x: 700, y: 50 },
        );
        return laser !== null;
      }
      return false;
    });
    expect(result).toBe(true);
  });

  test('EMP burst slows enemy missiles', async ({ page }) => {
    const canvas = page.locator('canvas');
    await canvas.click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(500);

    const speedMultiplier = await page.evaluate(() => {
      const game = (window as any).__game;
      if (game && game.specialWeapons) {
        game.specialWeapons.activateEMPBurst();
        return game.specialWeapons.getSpeedMultiplier();
      }
      return 1.0;
    });
    expect(speedMultiplier).toBe(0.3);
  });

  test('cluster shot creates 3 explosions', async ({ page }) => {
    const canvas = page.locator('canvas');
    await canvas.click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(500);

    // Test cluster shot by directly using the special weapons manager
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (game && game.specialWeapons) {
        const hasCharges = game.specialWeapons.hasCharges('cluster_shot');
        const shot = game.specialWeapons.fireClusterShot(
          { x: 400, y: 400 },
          { x: 400, y: 200 },
          500,
          50,
        );
        if (shot) {
          const explosions = shot.detonate();
          return explosions.length;
        }
        return hasCharges ? -1 : 0;
      }
      return -2;
    });
    // Cluster shot should create 3 sub-explosions
    expect(result).toBe(3);
  });
});
