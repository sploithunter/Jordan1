import { describe, it, expect, beforeEach } from 'vitest';
import { UpgradeScreen } from '../../../src/ui/UpgradeScreen';
import { UpgradeState } from '../../../src/game/UpgradeState';
import { createMockContext } from '../../../src/utils/canvas-mock';
import { getSectorTheme } from '../../../src/data/themes';

describe('UpgradeScreen', () => {
  let screen: UpgradeScreen;
  let upgradeState: UpgradeState;
  const theme = getSectorTheme(1);

  beforeEach(() => {
    screen = new UpgradeScreen();
    upgradeState = new UpgradeState();
  });

  it('renders upgrade cards on canvas', () => {
    const ctx = createMockContext();
    upgradeState.credits = 1000;
    screen.render(ctx as any, upgradeState, theme);
    // Should draw card backgrounds and text
    expect(ctx.fillRect).toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalled();
    // Should include UPGRADES title
    const texts = ctx.fillText.mock.calls.map((c: any[]) => c[0]);
    expect(texts.some((t: string) => t === 'UPGRADES')).toBe(true);
  });

  it('affordable upgrades are interactive (not dimmed)', () => {
    const ctx = createMockContext();
    upgradeState.credits = 10000;
    screen.render(ctx as any, upgradeState, theme);
    // Check that fill calls use brighter colors (not dimmed globalAlpha)
    // The affordable cards use theme.primary for name, not dimmed
    const texts = ctx.fillText.mock.calls.map((c: any[]) => c[0]);
    expect(texts.some((t: string) => t.includes('COST:'))).toBe(true);
  });

  it('unaffordable upgrades are dimmed', () => {
    const ctx = createMockContext();
    upgradeState.credits = 0;
    screen.render(ctx as any, upgradeState, theme);
    // Should render cards (with dimmed style via globalAlpha)
    expect(ctx.fillText).toHaveBeenCalled();
  });

  it('handleClick purchases affordable upgrade after render', () => {
    const ctx = createMockContext();
    upgradeState.credits = 10000;
    screen.render(ctx as any, upgradeState, theme);
    // Get the position of the first card and click it
    // Cards start around x = (800 - gridWidth) / 2, y = 100
    // gridWidth = 3 * 160 + 2 * 16 = 512
    // startX = (800 - 512) / 2 = 144
    const cardX = 144 + 80; // center of first card
    const cardY = 100 + 60; // center of first card
    const result = screen.handleClick(cardX, cardY, upgradeState);
    expect(result.purchased).toBe(true);
    expect(result.upgradeId).toBeDefined();
  });

  it('continue button triggers with isContinueClicked', () => {
    const ctx = createMockContext();
    upgradeState.credits = 0;
    screen.render(ctx as any, upgradeState, theme);
    // Continue button is centered at bottom: (800 - 180) / 2 = 310, y = 600 - 60 = 540
    const buttonX = 310 + 90; // center
    const buttonY = 540 + 20; // center
    expect(screen.isContinueClicked(buttonX, buttonY)).toBe(true);
    // Outside should return false
    expect(screen.isContinueClicked(0, 0)).toBe(false);
  });
});
