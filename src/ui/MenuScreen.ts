import type { SectorTheme } from '../data/themes';

export type MenuOption = 'resume' | 'settings' | 'quit';

export class MenuScreen {
  private animTime: number = 0;

  update(dt: number): void {
    this.animTime += dt;
  }

  drawTitleScreen(ctx: CanvasRenderingContext2D, theme: SectorTheme): void {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    ctx.save();

    // Animated background stars
    this.drawAnimatedBackground(ctx, w, h, theme);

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

    // Subtitle
    ctx.font = '14px monospace';
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.7;
    ctx.fillText('DEFEND THE CITIES', w / 2, h / 2);
    ctx.globalAlpha = 1;

    // Start button
    const pulse = 0.6 + Math.sin(this.animTime * 3) * 0.4;
    ctx.font = '16px monospace';
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = pulse;
    ctx.fillText('CLICK TO START', w / 2, h / 2 + 50);
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  drawGameOverScreen(
    ctx: CanvasRenderingContext2D,
    score: number,
    wave: number,
    highScore: number,
    isNewHighScore: boolean,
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
    ctx.fillText('GAME OVER', w / 2, h / 2 - 80);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    // Final score
    ctx.font = 'bold 24px monospace';
    ctx.fillStyle = theme.accent;
    ctx.fillText(`SCORE: ${score.toLocaleString()}`, w / 2, h / 2 - 20);

    // Wave reached
    ctx.font = '18px monospace';
    ctx.fillStyle = theme.primary;
    ctx.fillText(`WAVE ${wave}`, w / 2, h / 2 + 20);

    // High score indicator
    if (isNewHighScore) {
      const pulse = 0.6 + Math.sin(this.animTime * 4) * 0.4;
      ctx.font = 'bold 16px monospace';
      ctx.fillStyle = theme.accent;
      ctx.globalAlpha = pulse;
      ctx.fillText('NEW HIGH SCORE!', w / 2, h / 2 + 55);
      ctx.globalAlpha = 1;
    } else {
      ctx.font = '14px monospace';
      ctx.fillStyle = theme.secondary;
      ctx.fillText(`HIGH SCORE: ${highScore.toLocaleString()}`, w / 2, h / 2 + 55);
    }

    // Play Again prompt
    const playPulse = 0.6 + Math.sin(this.animTime * 3) * 0.4;
    ctx.font = '14px monospace';
    ctx.fillStyle = theme.primary;
    ctx.globalAlpha = playPulse;
    ctx.fillText('CLICK TO PLAY AGAIN', w / 2, h / 2 + 100);
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  drawPauseOverlay(
    ctx: CanvasRenderingContext2D,
    theme: SectorTheme,
  ): void {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    ctx.save();

    // Frosted glass overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, w, h);

    // PAUSED text
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.primary;
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 15;
    ctx.fillText('PAUSED', w / 2, h / 2 - 50);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    // Options
    const options: { label: string; y: number }[] = [
      { label: 'RESUME (ESC)', y: h / 2 },
      { label: 'SETTINGS', y: h / 2 + 35 },
      { label: 'QUIT TO MENU', y: h / 2 + 70 },
    ];

    ctx.font = '16px monospace';
    for (const opt of options) {
      ctx.fillStyle = theme.accent;
      ctx.fillText(opt.label, w / 2, opt.y);
    }

    ctx.restore();
  }

  private drawAnimatedBackground(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    theme: SectorTheme,
  ): void {
    // Simple star-like dots that twinkle
    const starCount = 30;
    ctx.fillStyle = theme.primary;
    for (let i = 0; i < starCount; i++) {
      // Deterministic positions based on index, animated alpha
      const sx = ((i * 137.5) % w);
      const sy = ((i * 97.3) % h);
      const flicker = 0.2 + Math.sin(this.animTime * 2 + i * 0.7) * 0.3;
      ctx.globalAlpha = flicker;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  getAnimTime(): number {
    return this.animTime;
  }

  resetAnimTime(): void {
    this.animTime = 0;
  }
}
