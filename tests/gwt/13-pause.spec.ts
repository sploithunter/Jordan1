import { test, expect } from '@playwright/test';

test.describe('13. Pause and Settings', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);
  });

  test('13.1 Pause during gameplay', async ({ page }) => {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return { state: game?.state };
    });

    expect(result.state).toBe('PAUSED');
  });

  test('13.2 Resume from pause', async ({ page }) => {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      return { state: game?.state };
    });

    expect(result.state).toBe('PLAYING');
  });

  test('13.3 Quit to title from pause', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      game.pause();
      game.quitToMenu();
      return { state: game.state };
    });

    expect(result!.state).toBe('MENU');
  });

  test('13.4 Volume control in settings', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      game.audioSystem.setVolume(0.3);
      const volume = game.audioSystem.getVolume();
      return { volume, correct: Math.abs(volume - 0.3) < 0.01 };
    });

    expect(result!.correct).toBe(true);
  });
});
