import type { Battery } from '../entities/Battery';
import type { SectorTheme } from '../data/themes';

export interface WaveBonusBreakdown {
  cityBonus: number;
  ammoBonus: number;
  totalBonus: number;
  survivingCities: number;
  remainingAmmo: number;
}

export class HUD {
  // Animated counter state
  private displayScore: number = 0;
  private targetScore: number = 0;
  private counterSpeed: number = 500; // points per second
  drawWaveNumber(
    ctx: CanvasRenderingContext2D,
    wave: number,
    theme: SectorTheme,
  ): void {
    ctx.save();

    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = theme.primary;
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 8;
    ctx.fillText(`WAVE ${wave}`, 16, 16);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    ctx.restore();
  }

  drawScore(
    ctx: CanvasRenderingContext2D,
    score: number,
    theme: SectorTheme,
  ): void {
    ctx.save();

    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = theme.accent;
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = 8;
    ctx.fillText(score.toLocaleString(), ctx.canvas.width / 2, 16);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    ctx.restore();
  }

  drawAmmo(
    ctx: CanvasRenderingContext2D,
    batteries: Battery[],
    theme: SectorTheme,
  ): void {
    ctx.save();

    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    for (const battery of batteries) {
      if (!battery.alive) continue;

      const x = battery.position.x;
      const y = battery.position.y + 14;

      // Ammo count text
      ctx.fillStyle = battery.ammo > 0 ? theme.accent : '#ff3333';
      ctx.fillText(`${battery.ammo}`, x, y);
    }

    ctx.restore();
  }

  drawMultiplier(
    ctx: CanvasRenderingContext2D,
    multiplier: number,
    theme: SectorTheme,
  ): void {
    if (multiplier <= 1) return;

    ctx.save();

    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillStyle = theme.accent;
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = 6;
    ctx.fillText(`x${multiplier}`, ctx.canvas.width - 16, 16);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    ctx.restore();
  }

  drawCityCount(
    ctx: CanvasRenderingContext2D,
    alive: number,
    total: number,
    theme: SectorTheme,
  ): void {
    ctx.save();

    ctx.font = '12px monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillStyle = alive > 0 ? theme.primary : '#ff3333';
    ctx.fillText(`CITIES: ${alive}/${total}`, ctx.canvas.width - 16, 36);

    ctx.restore();
  }

  updateAnimatedScore(actualScore: number, dt: number): void {
    this.targetScore = actualScore;
    if (this.displayScore < this.targetScore) {
      const diff = this.targetScore - this.displayScore;
      const increment = Math.max(1, Math.min(diff, this.counterSpeed * dt));
      this.displayScore = Math.min(this.targetScore, this.displayScore + increment);
    } else {
      this.displayScore = this.targetScore;
    }
  }

  getDisplayScore(): number {
    return Math.floor(this.displayScore);
  }

  resetDisplayScore(): void {
    this.displayScore = 0;
    this.targetScore = 0;
  }

  drawAnimatedScore(
    ctx: CanvasRenderingContext2D,
    theme: SectorTheme,
  ): void {
    ctx.save();

    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // Glow effect when counter is catching up
    const isAnimating = this.displayScore < this.targetScore;
    ctx.fillStyle = isAnimating ? '#ffffff' : theme.accent;
    ctx.shadowColor = isAnimating ? '#ffffff' : theme.accent;
    ctx.shadowBlur = isAnimating ? 12 : 8;
    ctx.fillText(Math.floor(this.displayScore).toLocaleString(), ctx.canvas.width / 2, 16);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    ctx.restore();
  }

  drawMultiplierBadge(
    ctx: CanvasRenderingContext2D,
    multiplier: number,
    theme: SectorTheme,
  ): void {
    if (multiplier <= 1) return;

    ctx.save();

    const x = ctx.canvas.width - 40;
    const y = 16;
    const w = 32;
    const h = 20;

    // Badge background
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.2;
    ctx.fillRect(x - w / 2, y, w, h);
    ctx.globalAlpha = 1;

    // Badge border
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1;
    ctx.strokeRect(x - w / 2, y, w, h);

    // Badge text
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.accent;
    ctx.fillText(`x${multiplier}`, x, y + h / 2);

    ctx.restore();
  }

  drawWaveBonusBreakdown(
    ctx: CanvasRenderingContext2D,
    breakdown: WaveBonusBreakdown,
    progress: number,
    theme: SectorTheme,
  ): void {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    ctx.save();

    // Semi-transparent overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.globalAlpha = Math.min(1, progress * 2);
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Wave Complete title
    ctx.font = 'bold 28px monospace';
    ctx.fillStyle = theme.primary;
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 10;
    ctx.fillText('WAVE COMPLETE', w / 2, h / 2 - 70);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    // City bonus line (show if progress > 0.2)
    if (progress > 0.2) {
      ctx.font = '16px monospace';
      ctx.fillStyle = theme.accent;
      ctx.fillText(
        `CITIES SAVED: ${breakdown.survivingCities} x 100 = +${breakdown.cityBonus}`,
        w / 2,
        h / 2 - 25,
      );
    }

    // Ammo bonus line (show if progress > 0.4)
    if (progress > 0.4) {
      ctx.fillText(
        `AMMO REMAINING: ${breakdown.remainingAmmo} x 10 = +${breakdown.ammoBonus}`,
        w / 2,
        h / 2 + 5,
      );
    }

    // Total (show if progress > 0.6)
    if (progress > 0.6) {
      ctx.font = 'bold 20px monospace';
      ctx.fillStyle = theme.primary;
      ctx.fillText(
        `TOTAL BONUS: +${breakdown.totalBonus}`,
        w / 2,
        h / 2 + 45,
      );
    }

    ctx.restore();
  }

  drawGameOver(
    ctx: CanvasRenderingContext2D,
    score: number,
    wave: number,
    theme: SectorTheme,
  ): void {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    ctx.save();

    // Dimmed overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, w, h);

    // GAME OVER title
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.missileColor;
    ctx.shadowColor = theme.missileColor;
    ctx.shadowBlur = 20;
    ctx.fillText('GAME OVER', w / 2, h / 2 - 60);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    // Final score
    ctx.font = 'bold 24px monospace';
    ctx.fillStyle = theme.accent;
    ctx.fillText(`SCORE: ${score.toLocaleString()}`, w / 2, h / 2);

    // Wave reached
    ctx.font = '18px monospace';
    ctx.fillStyle = theme.primary;
    ctx.fillText(`WAVE ${wave}`, w / 2, h / 2 + 40);

    // Restart prompt
    ctx.font = '14px monospace';
    ctx.fillStyle = theme.primary;
    ctx.globalAlpha = 0.6 + Math.sin(Date.now() / 500) * 0.4;
    ctx.fillText('CLICK TO RESTART', w / 2, h / 2 + 90);
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  drawPaused(
    ctx: CanvasRenderingContext2D,
    theme: SectorTheme,
  ): void {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    ctx.save();

    // Dimmed overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, w, h);

    // PAUSED text
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.primary;
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 15;
    ctx.fillText('PAUSED', w / 2, h / 2);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    // Resume prompt
    ctx.font = '14px monospace';
    ctx.fillStyle = theme.accent;
    ctx.fillText('PRESS ESC TO RESUME', w / 2, h / 2 + 40);

    ctx.restore();
  }

  drawMenu(
    ctx: CanvasRenderingContext2D,
    theme: SectorTheme,
  ): void {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    ctx.save();

    // Title
    ctx.font = 'bold 52px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.primary;
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 25;
    ctx.fillText('NEON COMMAND', w / 2, h / 2 - 40);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    // Start prompt
    ctx.font = '16px monospace';
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.6 + Math.sin(Date.now() / 500) * 0.4;
    ctx.fillText('CLICK TO START', w / 2, h / 2 + 30);
    ctx.globalAlpha = 1;

    ctx.restore();
  }
}
