import { test, expect } from '@playwright/test';

test.describe('2. Player Input — Firing Counter-Missiles', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    // Start game
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);
  });

  test('2.1 Mouse click fires a counter-missile (desktop)', async ({ page }) => {
    // Fire at a point in the sky
    await page.locator('canvas').click({ position: { x: 400, y: 150 } });
    await page.waitForTimeout(200);

    const missileCount = await page.evaluate(() => {
      const game = (window as any).__game;
      // Check if counter missiles exist (may already have arrived and exploded)
      return (game?.counterMissiles?.length ?? 0) + (game?.explosions?.length ?? 0);
    });
    expect(missileCount).toBeGreaterThan(0);
  });

  test('2.2 Tap fires a counter-missile (mobile)', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 667 },
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto('/');
    await page.waitForTimeout(500);

    // Start game via touch
    await page.touchscreen.tap(187, 300);
    await page.waitForTimeout(500);

    // Fire missile via touch
    await page.touchscreen.tap(187, 150);
    await page.waitForTimeout(200);

    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return (game?.counterMissiles?.length ?? 0) + (game?.explosions?.length ?? 0);
    });
    expect(result).toBeGreaterThan(0);
    await context.close();
  });

  test('2.3 Nearest battery selection', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Get left battery position
      const leftBattery = game.batteries[0];
      const leftX = leftBattery.position.x;
      // Check ammo before fire
      const ammoBefore = [
        game.batteries[0].ammo,
        game.batteries[1].ammo,
        game.batteries[2].ammo,
      ];
      // Fire near the left battery
      game.counterMissiles = []; // clear
      const target = { x: leftX, y: 100 };
      // Simulate fire through the firing controller
      const missile = game.firingController?.fire(target);
      if (!missile) return null;
      return {
        firedFromX: missile.origin.x,
        leftBatteryX: leftX,
        ammoAfter: [
          game.batteries[0].ammo,
          game.batteries[1].ammo,
          game.batteries[2].ammo,
        ],
        ammoBefore,
      };
    });

    expect(result).not.toBeNull();
    // The missile should fire from the left battery (closest)
    expect(result!.firedFromX).toBe(result!.leftBatteryX);
    // Left battery should have consumed ammo
    expect(result!.ammoAfter[0]).toBe(result!.ammoBefore[0] - 1);
  });

  test('2.4 Skip destroyed battery', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Destroy the left battery
      game.batteries[0].hit();
      const leftX = game.batteries[0].position.x;
      // Fire near the destroyed battery
      const missile = game.firingController?.fire({ x: leftX, y: 100 });
      if (!missile) return { skipped: true, firedFromDestroyed: false };
      return {
        skipped: false,
        firedFromDestroyed: missile.origin.x === leftX,
        firedFromX: missile.origin.x,
      };
    });

    expect(result).not.toBeNull();
    // Should NOT fire from the destroyed battery
    expect(result!.firedFromDestroyed).toBe(false);
  });

  test('2.5 No ammo — no fire', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Drain all batteries
      for (const b of game.batteries) {
        b.ammo = 0;
      }
      const missileBefore = game.counterMissiles.length;
      // Try to fire
      const missile = game.firingController?.fire({ x: 400, y: 100 });
      return { missile: missile, countBefore: missileBefore };
    });

    expect(result!.missile).toBeNull();
  });

  test('2.6 Click below the defense line is ignored', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      const countBefore = game.counterMissiles.length;
      // Simulate click below defense line
      const defenseY = game.height * 0.85;
      game.input?.simulateClick({ x: 400, y: defenseY + 10 });
      return {
        countBefore,
        countAfter: game.counterMissiles.length,
      };
    });

    expect(result!.countBefore).toBe(result!.countAfter);
  });
});
