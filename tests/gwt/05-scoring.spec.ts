import { test, expect } from '@playwright/test';

test.describe('5. Scoring', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    await page.locator('canvas').click({ position: { x: 400, y: 300 } });
    await page.waitForTimeout(300);
  });

  test('5.1 Score increases on enemy kill', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      const scoreBefore = game.scoring.score;
      game.scoring.addKill(25);
      return {
        scoreBefore,
        scoreAfter: game.scoring.score,
        increased: game.scoring.score > scoreBefore,
      };
    });

    expect(result!.increased).toBe(true);
  });

  test('5.2 Chain detonation bonus', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      game.scoring.reset();
      // Single kill (killCount=1, no chain)
      const pointsNoChain = game.scoring.addKill(25, 1);
      game.scoring.reset();
      // Chain kill (killCount=3, chain bonus applies)
      const pointsWithChain = game.scoring.addKill(25, 3);

      return {
        pointsNoChain,
        pointsWithChain,
        chainBonusApplied: pointsWithChain > pointsNoChain,
      };
    });

    expect(result!.chainBonusApplied).toBe(true);
  });

  test('5.3 End-of-wave bonus', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      game.scoring.reset();
      const scoreBefore = game.scoring.score;
      const bonus = game.scoring.addWaveBonus(4, 8); // 4 cities, 8 ammo
      return {
        scoreBefore,
        scoreAfter: game.scoring.score,
        bonusValue: bonus,
        bonusApplied: game.scoring.score > scoreBefore,
      };
    });

    expect(result!.bonusApplied).toBe(true);
    expect(result!.bonusValue).toBeGreaterThan(0);
  });

  test('5.4 Score multiplier scales with wave', async ({ page }) => {
    const result = await page.evaluate(() => {
      const game = (window as any).__game;
      if (!game) return null;
      // Wave 1 multiplier
      game.scoring.updateMultiplier(1);
      const mult1 = game.scoring.multiplier;
      // Wave 10 multiplier
      game.scoring.updateMultiplier(10);
      const mult10 = game.scoring.multiplier;
      return { mult1, mult10, scales: mult10 > mult1 };
    });

    expect(result!.scales).toBe(true);
  });
});
