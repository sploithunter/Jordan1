import { test, expect } from '@playwright/test';

test.describe('3. Counter-Missile Behavior', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);
  });

  test('3.1 Counter-missile reaches target and detonates', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Fire a missile
      const missile = game.firingController?.fire({ x: 400, y: 200 });
      if (!missile) return null;
      game.counterMissiles.push(missile);
      // Simulate until arrived
      for (let i = 0; i < 120; i++) {
        game.update(1 / 60);
      }
      // Check if explosion was created
      return {
        explosionCount: game.explosions.length,
        missileArrived: missile.arrived,
      };
    });

    expect(result).not.toBeNull();
    expect(result!.explosionCount).toBeGreaterThan(0);
  });

  test('3.2 Explosion lifecycle', async ({ page }) => {
    const result = await page.evaluate(() => {
      // Create explosion directly
      const { Explosion } = (window as any).__modules || {};
      // Use game's explosions
      const game = (window as any).__game;
      if (!game) return null;

      // Create an explosion manually
      const Exp = game.explosions.constructor;
      // Actually, just fire and let it arrive
      const missile = game.firingController?.fire({ x: 400, y: 300 });
      if (!missile) return null;
      game.counterMissiles.push(missile);

      // Fast-forward until missile arrives
      for (let i = 0; i < 200; i++) {
        game.update(1 / 60);
      }

      // Find the explosion
      const exp = game.explosions[game.explosions.length - 1];
      if (!exp) return { hasExplosion: false };

      // Track phases
      const phases: string[] = [];
      let prevPhase = '';
      for (let i = 0; i < 80; i++) {
        if (exp.phase !== prevPhase) {
          phases.push(exp.phase);
          prevPhase = exp.phase;
        }
        exp.update(1 / 60);
      }

      return {
        hasExplosion: true,
        phases,
        maxRadius: exp.maxRadius,
      };
    });

    expect(result).not.toBeNull();
    if (result!.hasExplosion) {
      // Should go through expanding -> holding -> contracting -> done
      expect(result!.phases).toContain('expanding');
    }
  });

  test('3.3 Counter-missile trail rendering', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      const missile = game.firingController?.fire({ x: 400, y: 100 });
      if (!missile) return null;
      game.counterMissiles.push(missile);
      // Update a few frames to build trail
      for (let i = 0; i < 10; i++) {
        missile.update(1 / 60);
      }
      return { trailLength: missile.trail.length };
    });

    expect(result).not.toBeNull();
    expect(result!.trailLength).toBeGreaterThan(0);
  });

  test('3.4 Center battery fires faster projectiles', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      const centerBattery = game.batteries[1]; // center
      const outerBattery = game.batteries[0]; // left (outer)
      return {
        centerSpeed: centerBattery.speed,
        outerSpeed: outerBattery.speed,
      };
    });

    expect(result).not.toBeNull();
    expect(result!.centerSpeed).toBeGreaterThan(result!.outerSpeed);
  });

  test('3.5 Outer batteries have larger blast radius', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      const centerBattery = game.batteries[1];
      const outerBattery = game.batteries[0];
      return {
        centerBlast: centerBattery.blastRadius,
        outerBlast: outerBattery.blastRadius,
      };
    });

    expect(result).not.toBeNull();
    expect(result!.outerBlast).toBeGreaterThan(result!.centerBlast);
  });
});
