import { test, expect } from '@playwright/test';

test.describe('9. Game Over', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);
  });

  test('9.1 Game over triggers when all cities destroyed', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Destroy all 6 cities
      for (const city of game.cities) {
        city.hit();
        if (city.shielded) city.hit(); // handle shields
      }
      // Force a check
      game.update(1 / 60);
      return {
        state: game.state,
        isGameOver: game.state === 'GAME_OVER',
        aliveCities: game.cities.filter((c: any) => c.alive).length,
      };
    });

    expect(result!.isGameOver).toBe(true);
    expect(result!.aliveCities).toBe(0);
  });

  test('9.2 Game over screen displays final score', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      game.scoring.addKill(25);
      game.scoring.addKill(25);
      const scoreBeforeGameOver = game.scoring.score;
      // Destroy all cities
      for (const city of game.cities) {
        city.hit();
        if (city.shielded) city.hit();
      }
      game.update(1 / 60);
      return {
        state: game.state,
        score: game.scoring.score,
        scorePreserved: game.scoring.score === scoreBeforeGameOver,
      };
    });

    expect(result!.state).toBe('GAME_OVER');
    expect(result!.scorePreserved).toBe(true);
  });

  test('9.3 High score persistence', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Give a high score
      game.scoring.score = 10000;
      game.highScore = 0;
      // Trigger game over
      for (const city of game.cities) {
        city.hit();
        if (city.shielded) city.hit();
      }
      game.update(1 / 60);
      return {
        isNewHighScore: game.isNewHighScore,
        highScore: game.highScore,
        savedToStorage: game.highScore === 10000,
      };
    });

    expect(result!.isNewHighScore).toBe(true);
    expect(result!.savedToStorage).toBe(true);
  });

  test('9.4 Play Again resets all state', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Set up some state
      game.scoring.score = 5000;
      game.upgradeState.credits = 1000;
      game.upgradeState.purchase('blast_radius');
      // Game over
      for (const city of game.cities) {
        city.hit();
        if (city.shielded) city.hit();
      }
      game.update(1 / 60);
      // Play again
      game.playAgain();
      return {
        state: game.state,
        score: game.scoring.score,
        wave: game.waveManager?.currentWave,
        cities: game.cities.length,
        allCitiesAlive: game.cities.every((c: any) => c.alive),
        batteries: game.batteries.length,
        allBatteriesAlive: game.batteries.every((b: any) => b.alive),
        upgradeLevel: game.upgradeState.levels.blast_radius,
        credits: game.upgradeState.credits,
      };
    });

    expect(result!.state).toBe('PLAYING');
    expect(result!.score).toBe(0);
    expect(result!.wave).toBe(1);
    expect(result!.allCitiesAlive).toBe(true);
    expect(result!.allBatteriesAlive).toBe(true);
    expect(result!.upgradeLevel).toBe(0);
    expect(result!.credits).toBe(0);
  });
});
