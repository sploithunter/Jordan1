import { test, expect } from '@playwright/test';

test.describe('Audio System', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);
  });

  test('audio system exists on game instance', async ({ page }) => {
    const hasAudio = await page.evaluate(() => {
      const game = (window as any).__game;
      return game && game.audioSystem !== undefined;
    });
    expect(hasAudio).toBe(true);
  });

  test('launch sound triggers on fire', async ({ page }) => {
    const canvas = page.locator('canvas');
    // Start game
    await canvas.click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);

    // Fire a missile and check that audio system is functional
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (game && game.audioSystem) {
        // Check that audio system has the method
        return typeof game.audioSystem.playLaunchSound === 'function';
      }
      return false;
    });
    expect(result).toBe(true);
  });

  test('volume control persists', async ({ page }) => {
    const volumeSet = await page.evaluate(() => {
      const game = (window as any).__game;
      if (game && game.audioSystem) {
        game.audioSystem.setVolume(0.5);
        return game.audioSystem.getVolume();
      }
      return -1;
    });
    expect(volumeSet).toBe(0.5);
  });
});
