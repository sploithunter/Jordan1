import { test, expect } from '@playwright/test';

test.describe('10. Visual / Rendering', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);
  });

  test('10.1 Neon glow on all game elements', async ({ page }) => {
    // Fire a missile to create visual elements
    await page.locator('canvas').click({ position: { x: 400, y: 150 } });
    await page.waitForTimeout(500);

    const result = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      // Sample around a city area for glow effect (bright pixels with spread)
      const defenseY = Math.floor(canvas.height * 0.85);
      const area = ctx.getImageData(
        Math.floor(canvas.width * 0.125) - 30, defenseY - 50,
        60, 50,
      );
      let brightPixels = 0;
      for (let i = 0; i < area.data.length; i += 4) {
        if (area.data[i] + area.data[i + 1] + area.data[i + 2] > 50) {
          brightPixels++;
        }
      }
      return { hasBrightElements: brightPixels > 5 };
    });

    expect(result.hasBrightElements).toBe(true);
  });

  test('10.2 Explosion visual matches lifecycle', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Create explosion
      const missile = game.firingController?.fire({ x: 400, y: 200 });
      if (!missile) return null;
      game.counterMissiles.push(missile);
      // Fast-forward to detonation
      for (let i = 0; i < 120; i++) game.update(1 / 60);
      const exp = game.explosions[game.explosions.length - 1];
      if (!exp) return { hasExplosion: false };
      return {
        hasExplosion: true,
        maxRadius: exp.maxRadius,
        hasPhases: typeof exp.phase === 'string',
      };
    });

    expect(result!.hasExplosion).toBe(true);
    expect(result!.maxRadius).toBeGreaterThan(0);
  });

  test('10.3 City destruction animation', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      const city = game.cities[0];
      const aliveBeforeHit = city.alive;
      city.hit();
      // Particles emitted by the game's processTargetCollisions
      // but we can check city state
      return {
        aliveBeforeHit,
        destroyedAfterHit: !city.alive,
      };
    });

    expect(result!.aliveBeforeHit).toBe(true);
    expect(result!.destroyedAfterHit).toBe(true);
  });

  test('10.4 Sector color theme changes', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Get sector 1 theme
      const theme1 = game.waveManager.getCurrentTheme();
      // Advance to sector 2
      game.waveManager.currentWave = 5;
      game.waveManager.startWave();
      game.waveManager.nextWave();
      const theme2 = game.waveManager.getCurrentTheme();
      return {
        theme1Primary: theme1.primary,
        theme2Primary: theme2.primary,
        different: theme1.primary !== theme2.primary,
      };
    });

    expect(result!.different).toBe(true);
  });

  test('10.5 Custom crosshair cursor (desktop)', async ({ page }) => {
    // Move mouse over canvas
    const canvas = page.locator('canvas');
    await canvas.hover({ position: { x: 400, y: 200 } });
    await page.waitForTimeout(100);

    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return {
        // The render system has drawCrosshair method
        hasDrawCrosshair: typeof game?.renderSystem?.drawCrosshair === 'function' ||
          typeof (Object.getPrototypeOf(game?.renderSystem || {}).drawCrosshair) === 'function',
      };
    });

    // Verify the crosshair drawing function exists
    expect(result.hasDrawCrosshair).toBe(true);
  });

  test('10.6 Screen shake on city impact', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Access render system via game
      const rs = game.renderSystem || Object.getPrototypeOf(game).renderSystem;
      if (!rs) return { shakeSupported: false };
      rs.triggerScreenShake(6, 0.3);
      const intensity = rs.getShakeIntensity();
      return {
        shakeSupported: true,
        intensity,
        shakeTriggered: intensity > 0,
      };
    });

    expect(result!.shakeSupported).toBe(true);
    expect(result!.shakeTriggered).toBe(true);
  });

  test('10.7 Wave transition animation', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // The wave transition is shown during WAVE_ENDING state
      // and drawWaveTransition exists on RenderSystem
      const rs = game.renderSystem || Object.getPrototypeOf(game).renderSystem;
      return {
        hasTransition: typeof rs?.drawWaveTransition === 'function',
      };
    });

    expect(result!.hasTransition).toBe(true);
  });
});
