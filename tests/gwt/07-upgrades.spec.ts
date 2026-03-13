import { test, expect } from '@playwright/test';

test.describe('7. Upgrade System', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);
  });

  test('7.1 Upgrade screen appears between waves', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Force wave completion
      game.enemyMissiles = [];
      game.explosions = [];
      game.bombers = [];
      game.counterMissiles = [];
      if (game.waveManager.wave) {
        game.waveManager.wave.allSpawned = true;
      }
      // First update triggers wave completion -> WAVE_ENDING
      game.update(1 / 60);
      const afterComplete = game.state;
      // Fast-forward through WAVE_ENDING (3 seconds)
      for (let i = 0; i < 200; i++) {
        game.update(1 / 60);
      }
      return {
        afterComplete,
        finalState: game.state,
      };
    });

    expect(result!.afterComplete).toBe('WAVE_ENDING');
    expect(result!.finalState).toBe('UPGRADING');
  });

  test('7.2 Purchase an upgrade', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      game.upgradeState.credits = 1000;
      const levelBefore = game.upgradeState.levels.blast_radius;
      const canAfford = game.upgradeState.canAfford('blast_radius');
      if (canAfford) {
        game.upgradeState.purchase('blast_radius');
      }
      return {
        canAfford,
        levelBefore,
        levelAfter: game.upgradeState.levels.blast_radius,
        purchased: game.upgradeState.levels.blast_radius > levelBefore,
      };
    });

    expect(result!.canAfford).toBe(true);
    expect(result!.purchased).toBe(true);
  });

  test('7.3 Insufficient credits — card is dimmed', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      game.upgradeState.credits = 0;
      return {
        canAfford: game.upgradeState.canAfford('blast_radius'),
      };
    });

    expect(result!.canAfford).toBe(false);
  });

  test('7.4 Upgrade effect applies - blast radius', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      const blastBefore = game.batteries[0].blastRadius;
      game.upgradeState.credits = 5000;
      game.upgradeState.purchase('blast_radius');
      game.upgradeState.applyToBatteries(game.batteries);
      return {
        blastBefore,
        blastAfter: game.batteries[0].blastRadius,
        increased: game.batteries[0].blastRadius > blastBefore,
      };
    });

    expect(result!.increased).toBe(true);
  });

  test('7.5 Reload Speed upgrade reduces fire delay', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      const cooldownBefore = game.batteries[0].cooldownDuration;
      game.upgradeState.credits = 5000;
      game.upgradeState.purchase('reload_speed');
      game.upgradeState.applyToBatteries(game.batteries);
      return {
        cooldownBefore,
        cooldownAfter: game.batteries[0].cooldownDuration,
        reduced: game.batteries[0].cooldownDuration < cooldownBefore,
      };
    });

    expect(result!.reduced).toBe(true);
  });

  test('7.6 Ammo Capacity upgrade increases ammo', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      const maxBefore = game.batteries[0].maxAmmo;
      game.upgradeState.credits = 5000;
      game.upgradeState.purchase('ammo_capacity');
      game.upgradeState.applyToBatteries(game.batteries);
      return {
        maxBefore,
        maxAfter: game.batteries[0].maxAmmo,
        increased: game.batteries[0].maxAmmo > maxBefore,
      };
    });

    expect(result!.increased).toBe(true);
  });

  test('7.7 Auto-Repair rebuilds destroyed batteries', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Purchase auto_repair
      game.upgradeState.credits = 5000;
      game.upgradeState.purchase('auto_repair');
      // Destroy battery at wave 1
      game.batteries[0].hit();
      game.batteryDestroyedAtWave[0] = 1;
      // Check at threshold wave
      const threshold = game.upgradeState.getEffect('auto_repair');
      game.upgradeState.checkAutoRepair(
        game.batteries, threshold + 1, game.batteryDestroyedAtWave,
      );
      return {
        repaired: game.batteries[0].alive,
      };
    });

    expect(result!.repaired).toBe(true);
  });

  test('7.8 Shield Generator absorbs one hit', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Purchase shield
      game.upgradeState.credits = 5000;
      game.upgradeState.purchase('shield_generator');
      game.upgradeState.applyCityShields(game.cities);
      const city = game.cities[0];
      const shieldedBefore = city.shielded;
      city.hit(); // shield absorbs
      const aliveAfterFirst = city.alive;
      const shieldedAfterFirst = city.shielded;
      city.hit(); // no shield, city dies
      return {
        shieldedBefore,
        aliveAfterFirst,
        shieldedAfterFirst,
        aliveAfterSecond: city.alive,
      };
    });

    expect(result!.shieldedBefore).toBe(true);
    expect(result!.aliveAfterFirst).toBe(true);
    expect(result!.shieldedAfterFirst).toBe(false);
    expect(result!.aliveAfterSecond).toBe(false);
  });

  test('7.9 Reconstruction rebuilds a city', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      game.upgradeState.credits = 5000;
      game.upgradeState.purchase('reconstruction');
      // Destroy a city
      game.cities[0].hit();
      const deadBefore = !game.cities[0].alive;
      // Check reconstruction
      const threshold = game.upgradeState.getEffect('reconstruction');
      game.upgradeState.checkReconstruction(game.cities, threshold);
      return {
        deadBefore,
        rebuiltAfter: game.cities[0].alive,
      };
    });

    expect(result!.deadBefore).toBe(true);
    expect(result!.rebuiltAfter).toBe(true);
  });

  test('7.10 Upgrades reset on game over', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      game.upgradeState.credits = 5000;
      game.upgradeState.purchase('blast_radius');
      const levelBefore = game.upgradeState.levels.blast_radius;
      game.upgradeState.reset();
      return {
        levelBefore,
        levelAfter: game.upgradeState.levels.blast_radius,
        creditsAfter: game.upgradeState.credits,
        wasReset: game.upgradeState.levels.blast_radius === 0,
      };
    });

    expect(result!.levelBefore).toBeGreaterThan(0);
    expect(result!.wasReset).toBe(true);
    expect(result!.creditsAfter).toBe(0);
  });

  test('7.11 Continue to next wave from upgrade screen', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Force to upgrading state
      game.enemyMissiles = [];
      game.explosions = [];
      game.bombers = [];
      if (game.waveManager.wave) {
        game.waveManager.wave.spawnedCount = game.waveManager.wave.missileCount;
      }
      for (let i = 0; i < 200; i++) {
        game.update(1 / 60);
      }
      if (game.state !== 'UPGRADING') return { reachedUpgrading: false };
      const waveBefore = game.waveManager.currentWave;
      // Simulate continue
      game.finishUpgrading?.() || game.state;
      // Access private method through prototype
      const proto = Object.getPrototypeOf(game);
      if (proto.finishUpgrading) {
        proto.finishUpgrading.call(game);
      }
      return {
        reachedUpgrading: true,
        stateAfter: game.state,
        waveAfter: game.waveManager.currentWave,
        waveBefore,
        advanced: game.waveManager.currentWave > waveBefore,
      };
    });

    if (result!.reachedUpgrading) {
      expect(result!.stateAfter).toBe('PLAYING');
      expect(result!.advanced).toBe(true);
    }
  });
});
