import { ALL_UPGRADES, BATTERY_UPGRADES, CITY_UPGRADES, type UpgradeDefinition } from '../data/upgrades';
import type { UpgradeState } from '../game/UpgradeState';
import type { SectorTheme } from '../data/themes';

export interface UpgradeClickResult {
  purchased: boolean;
  upgradeId?: string;
}

// Layout constants
const CARD_WIDTH = 160;
const CARD_HEIGHT = 120;
const CARD_GAP = 16;
const COLUMNS = 3;
const CONTINUE_WIDTH = 180;
const CONTINUE_HEIGHT = 40;

export class UpgradeScreen {
  private continueButtonRect = { x: 0, y: 0, width: CONTINUE_WIDTH, height: CONTINUE_HEIGHT };
  private cardRects: { x: number; y: number; width: number; height: number; upgradeId: string }[] = [];

  render(ctx: CanvasRenderingContext2D, upgradeState: UpgradeState, theme: SectorTheme): void {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    ctx.save();

    // Semi-transparent background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, w, h);

    // Title
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.primary;
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 10;
    ctx.fillText('UPGRADES', w / 2, 40);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    // Credits display
    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = theme.accent;
    ctx.fillText(`CREDITS: ${upgradeState.credits}`, w / 2, 72);

    // Calculate grid layout
    this.cardRects = [];
    const allUpgrades = ALL_UPGRADES;
    const totalCards = allUpgrades.length;
    const rows = Math.ceil(totalCards / COLUMNS);
    const gridWidth = COLUMNS * CARD_WIDTH + (COLUMNS - 1) * CARD_GAP;
    const startX = (w - gridWidth) / 2;
    const startY = 100;

    for (let i = 0; i < allUpgrades.length; i++) {
      const upgrade = allUpgrades[i];
      const col = i % COLUMNS;
      const row = Math.floor(i / COLUMNS);
      const x = startX + col * (CARD_WIDTH + CARD_GAP);
      const y = startY + row * (CARD_HEIGHT + CARD_GAP);

      this.cardRects.push({ x, y, width: CARD_WIDTH, height: CARD_HEIGHT, upgradeId: upgrade.id });
      this.drawCard(ctx, upgrade, upgradeState, theme, x, y);
    }

    // Continue button
    this.drawContinueButton(ctx, theme);

    ctx.restore();
  }

  private drawCard(
    ctx: CanvasRenderingContext2D,
    upgrade: UpgradeDefinition,
    upgradeState: UpgradeState,
    theme: SectorTheme,
    x: number,
    y: number,
  ): void {
    const level = upgradeState.getLevel(upgrade.id);
    const maxed = level >= upgrade.maxLevel;
    const affordable = upgradeState.canAfford(upgrade.id);
    const dimmed = !affordable && !maxed;

    ctx.save();

    // Card background
    ctx.fillStyle = dimmed ? 'rgba(30, 30, 40, 0.8)' : 'rgba(40, 40, 60, 0.9)';
    ctx.fillRect(x, y, CARD_WIDTH, CARD_HEIGHT);

    // Card border
    ctx.strokeStyle = maxed ? theme.accent : (affordable ? theme.primary : '#444444');
    ctx.lineWidth = maxed ? 2 : 1;
    ctx.strokeRect(x, y, CARD_WIDTH, CARD_HEIGHT);

    if (dimmed) {
      ctx.globalAlpha = 0.5;
    }

    // Name
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = maxed ? theme.accent : theme.primary;
    ctx.fillText(upgrade.name, x + CARD_WIDTH / 2, y + 8);

    // Description
    ctx.font = '9px monospace';
    ctx.fillStyle = '#aaaaaa';
    ctx.fillText(upgrade.description, x + CARD_WIDTH / 2, y + 28);

    // Level indicator
    ctx.font = '11px monospace';
    ctx.fillStyle = theme.accent;
    ctx.fillText(`LVL ${level}/${upgrade.maxLevel}`, x + CARD_WIDTH / 2, y + 50);

    // Cost (or MAXED)
    ctx.font = 'bold 12px monospace';
    if (maxed) {
      ctx.fillStyle = theme.accent;
      ctx.fillText('MAXED', x + CARD_WIDTH / 2, y + 72);
    } else {
      const cost = upgrade.costs[level];
      ctx.fillStyle = affordable ? '#00ff88' : '#ff4444';
      ctx.fillText(`COST: ${cost}`, x + CARD_WIDTH / 2, y + 72);
    }

    // Effect preview
    if (!maxed && level < upgrade.maxLevel) {
      ctx.font = '9px monospace';
      ctx.fillStyle = '#888888';
      const nextEffect = upgrade.effects[level];
      ctx.fillText(`Next: ${nextEffect}`, x + CARD_WIDTH / 2, y + 92);
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  drawContinueButton(ctx: CanvasRenderingContext2D, theme: SectorTheme): void {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    const bx = (w - CONTINUE_WIDTH) / 2;
    const by = h - 60;
    this.continueButtonRect = { x: bx, y: by, width: CONTINUE_WIDTH, height: CONTINUE_HEIGHT };

    ctx.save();

    // Button background
    ctx.fillStyle = theme.primary;
    ctx.globalAlpha = 0.2;
    ctx.fillRect(bx, by, CONTINUE_WIDTH, CONTINUE_HEIGHT);
    ctx.globalAlpha = 1;

    // Button border
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, CONTINUE_WIDTH, CONTINUE_HEIGHT);

    // Button text
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.primary;
    ctx.fillText('NEXT WAVE', bx + CONTINUE_WIDTH / 2, by + CONTINUE_HEIGHT / 2);

    ctx.restore();
  }

  handleClick(x: number, y: number, upgradeState: UpgradeState): UpgradeClickResult {
    // Check card clicks
    for (const card of this.cardRects) {
      if (
        x >= card.x &&
        x <= card.x + card.width &&
        y >= card.y &&
        y <= card.y + card.height
      ) {
        const success = upgradeState.purchase(card.upgradeId);
        return { purchased: success, upgradeId: card.upgradeId };
      }
    }

    return { purchased: false };
  }

  isContinueClicked(x: number, y: number): boolean {
    const r = this.continueButtonRect;
    return (
      x >= r.x &&
      x <= r.x + r.width &&
      y >= r.y &&
      y <= r.y + r.height
    );
  }
}
