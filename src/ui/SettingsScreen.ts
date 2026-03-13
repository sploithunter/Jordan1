import { loadSettings, saveSettings, type GameSettings } from '../utils/storage';
import type { SectorTheme } from '../data/themes';

export class SettingsScreen {
  private settings: GameSettings;

  constructor() {
    this.settings = loadSettings();
  }

  getVolume(): number {
    return this.settings.volume;
  }

  setVolume(volume: number): void {
    this.settings.volume = Math.max(0, Math.min(1, volume));
    saveSettings(this.settings);
  }

  reload(): void {
    this.settings = loadSettings();
  }

  draw(ctx: CanvasRenderingContext2D, theme: SectorTheme): void {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    ctx.save();

    // Overlay background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, w, h);

    // Title
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.primary;
    ctx.fillText('SETTINGS', w / 2, h / 2 - 60);

    // Volume label
    ctx.font = '16px monospace';
    ctx.fillStyle = theme.accent;
    ctx.fillText(`VOLUME: ${Math.round(this.settings.volume * 100)}%`, w / 2, h / 2 - 10);

    // Volume slider track
    const sliderW = 200;
    const sliderH = 6;
    const sliderX = w / 2 - sliderW / 2;
    const sliderY = h / 2 + 20;

    // Track background
    ctx.fillStyle = theme.secondary;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(sliderX, sliderY, sliderW, sliderH);
    ctx.globalAlpha = 1;

    // Track fill
    ctx.fillStyle = theme.primary;
    ctx.fillRect(sliderX, sliderY, sliderW * this.settings.volume, sliderH);

    // Handle
    const handleX = sliderX + sliderW * this.settings.volume;
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(handleX, sliderY + sliderH / 2, 8, 0, Math.PI * 2);
    ctx.fill();

    // Back instruction
    ctx.font = '14px monospace';
    ctx.fillStyle = theme.primary;
    ctx.fillText('ESC TO GO BACK', w / 2, h / 2 + 70);

    ctx.restore();
  }
}
