import { test, expect } from '@playwright/test';

test.describe('1. Game Initialization', () => {
  test('1.1 Game loads and renders', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);

    const result = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      if (!canvas) return { exists: false, fillsViewport: false, nearBlack: false, hasTitle: false };

      const fillsViewport = canvas.width === window.innerWidth && canvas.height === window.innerHeight;

      const ctx = canvas.getContext('2d')!;
      // Check background is near-black
      const bgPixel = ctx.getImageData(5, canvas.height - 5, 1, 1).data;
      const nearBlack = bgPixel[0] < 30 && bgPixel[1] < 30 && bgPixel[2] < 30;

      // Check that title text is rendered (look for bright pixels in center area)
      const centerArea = ctx.getImageData(
        canvas.width / 2 - 150, canvas.height / 2 - 50,
        300, 100,
      );
      let brightPixels = 0;
      for (let i = 0; i < centerArea.data.length; i += 4) {
        if (centerArea.data[i] + centerArea.data[i + 1] + centerArea.data[i + 2] > 100) {
          brightPixels++;
        }
      }
      const hasTitle = brightPixels > 10;

      return { exists: true, fillsViewport, nearBlack, hasTitle };
    });

    expect(result.exists).toBe(true);
    expect(result.fillsViewport).toBe(true);
    expect(result.nearBlack).toBe(true);
    expect(result.hasTitle).toBe(true);
  });

  test('1.2 Game starts from title screen', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);

    // Click to start
    const canvas = page.locator('canvas');
    await canvas.click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(500);

    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return {
        state: game?.state,
        batteries: game?.batteries?.length ?? 0,
        cities: game?.cities?.length ?? 0,
        wave: game?.waveManager?.currentWave ?? 0,
        score: game?.scoring?.score ?? -1,
      };
    });

    expect(result.state).toBe('PLAYING');
    expect(result.batteries).toBe(3);
    expect(result.cities).toBe(6);
    expect(result.wave).toBe(1);
    expect(result.score).toBe(0);
  });

  test('1.3 Initial game state is correct', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);

    const canvas = page.locator('canvas');
    await canvas.click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      return {
        allBatteriesAlive: game.batteries.every((b: any) => b.alive),
        allBatteriesHaveAmmo: game.batteries.every((b: any) => b.ammo > 0),
        allCitiesAlive: game.cities.every((c: any) => c.alive),
        wave: game.waveManager?.currentWave,
        score: game.scoring?.score,
      };
    });

    expect(result).not.toBeNull();
    expect(result!.allBatteriesAlive).toBe(true);
    expect(result!.allBatteriesHaveAmmo).toBe(true);
    expect(result!.allCitiesAlive).toBe(true);
    expect(result!.wave).toBe(1);
    expect(result!.score).toBe(0);
  });
});
