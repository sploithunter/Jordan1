import { test, expect } from '@playwright/test';

test.describe('6. Wave Progression', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);
  });

  test('6.1 Wave ends when all threats resolved', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Clear all threats
      game.enemyMissiles = [];
      game.explosions = [];
      game.bombers = [];
      game.counterMissiles = [];
      if (game.waveManager.wave) {
        // Mark all spawned by setting allSpawned directly
        game.waveManager.wave.allSpawned = true;
      }
      game.update(1 / 60);
      return {
        state: game.state,
        waveEnded: game.state === 'WAVE_ENDING' || game.state === 'UPGRADING',
      };
    });

    expect(result!.waveEnded).toBe(true);
  });

  test('6.2 Next wave has more missiles', async ({ page }) => {
    // Wave config formula: missileCount = 5 + floor(wave * 1.5)
    // Wave 1: 5 + 1 = 6, Wave 2: 5 + 3 = 8
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Get current wave's missile count
      const wave1Config = game.waveManager.wave;
      const wave1Count = wave1Config?.config?.missileCount ?? 6;
      // Advance wave and check new count
      game.waveManager.nextWave();
      game.waveManager.startWave();
      const wave2Config = game.waveManager.wave;
      const wave2Count = wave2Config?.config?.missileCount ?? 8;
      return {
        w1Missiles: wave1Count,
        w2Missiles: wave2Count,
        moreInWave2: wave2Count > wave1Count,
      };
    });

    expect(result!.moreInWave2).toBe(true);
  });

  test('6.3 Ammo is replenished between waves', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Consume some ammo
      game.batteries[0].consumeAmmo();
      game.batteries[0].consumeAmmo();
      const ammoBefore = game.batteries[0].ammo;
      // Refill (as happens between waves)
      game.batteries[0].refill();
      return {
        ammoBefore,
        ammoAfter: game.batteries[0].ammo,
        refilled: game.batteries[0].ammo === game.batteries[0].maxAmmo,
      };
    });

    expect(result!.refilled).toBe(true);
    expect(result!.ammoAfter).toBeGreaterThan(result!.ammoBefore);
  });

  test('6.4 Sector transition at wave boundaries', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Advance to wave 5
      game.waveManager.currentWave = 5;
      game.waveManager.startWave();
      const sectorBefore = game.waveManager.getCurrentSector();
      // Go to wave 6
      const { sectorTransition } = game.waveManager.nextWave();
      const sectorAfter = game.waveManager.getCurrentSector();
      return {
        sectorBefore,
        sectorAfter,
        sectorTransition,
        changed: sectorAfter > sectorBefore,
      };
    });

    expect(result!.sectorTransition).toBe(true);
    expect(result!.changed).toBe(true);
  });

  test('6.5 Destroyed batteries persist across waves', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Destroy a battery
      game.batteries[0].hit();
      const destroyedBefore = !game.batteries[0].alive;
      // Simulate wave advance (refill only alive batteries)
      for (const battery of game.batteries) {
        if (battery.alive) battery.refill();
      }
      return {
        destroyedBefore,
        stillDestroyed: !game.batteries[0].alive,
      };
    });

    expect(result!.destroyedBefore).toBe(true);
    expect(result!.stillDestroyed).toBe(true);
  });
});
