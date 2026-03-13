import type { Vec2 } from '../types';
import type { City } from '../entities/City';
import type { Battery } from '../entities/Battery';
import type { CounterMissile } from '../entities/CounterMissile';
import type { EnemyMissile } from '../entities/EnemyMissile';
import type { Explosion } from '../entities/Explosion';
import type { Bomber } from '../entities/Bomber';
import type { PulseMine } from '../entities/PulseMine';
import type { LaserBeam } from '../entities/LaserBeam';
import type { SectorTheme } from '../data/themes';

export class RenderSystem {
  // Screen shake state
  private shakeIntensity: number = 0;
  private shakeDuration: number = 0;
  private shakeElapsed: number = 0;
  private shakeOffsetX: number = 0;
  private shakeOffsetY: number = 0;
  clear(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, width, height);
  }

  drawGround(ctx: CanvasRenderingContext2D, width: number, height: number, theme: SectorTheme): void {
    const groundY = height * 0.85;
    ctx.fillStyle = theme.secondary;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(0, groundY, width, height - groundY);
    ctx.globalAlpha = 1;

    // Defense line
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(width, groundY);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  drawCity(ctx: CanvasRenderingContext2D, city: City, theme: SectorTheme): void {
    if (!city.alive) return;

    const x = city.position.x;
    const y = city.position.y;
    const baseWidth = 30;
    const maxHeight = 40;

    ctx.save();

    // Building silhouettes - 3 buildings per city
    const buildings = [
      { ox: -10, w: 12, h: maxHeight * 0.7 },
      { ox: 0, w: 14, h: maxHeight },
      { ox: 12, w: 10, h: maxHeight * 0.5 },
    ];

    for (const b of buildings) {
      ctx.fillStyle = theme.secondary;
      ctx.fillRect(x + b.ox - b.w / 2, y - b.h, b.w, b.h);

      // Window lights
      ctx.fillStyle = theme.accent;
      ctx.globalAlpha = 0.6;
      const rows = Math.floor(b.h / 10);
      const cols = Math.max(1, Math.floor(b.w / 6));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lightIndex = (r * cols + c) % city.windowLights.length;
          if (city.windowLights[lightIndex]) {
            const wx = x + b.ox - b.w / 2 + 3 + c * 6;
            const wy = y - b.h + 4 + r * 10;
            ctx.fillRect(wx, wy, 3, 4);
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    // Shield indicator
    if (city.shielded) {
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(x, y - maxHeight / 2, baseWidth, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  drawBattery(ctx: CanvasRenderingContext2D, battery: Battery, theme: SectorTheme): void {
    if (!battery.alive) return;

    const x = battery.position.x;
    const y = battery.position.y;

    ctx.save();

    // Base structure - trapezoid
    ctx.fillStyle = theme.primary;
    ctx.beginPath();
    ctx.moveTo(x - 20, y);
    ctx.lineTo(x - 12, y - 16);
    ctx.lineTo(x + 12, y - 16);
    ctx.lineTo(x + 20, y);
    ctx.closePath();
    ctx.fill();

    // Turret top
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(x, y - 16, 6, Math.PI, 0);
    ctx.fill();

    // Ammo indicator dots
    const maxDots = Math.min(battery.maxAmmo, 10);
    const dotsToShow = Math.ceil((battery.ammo / battery.maxAmmo) * maxDots);
    const dotSpacing = 3;
    const totalDotsWidth = (maxDots - 1) * dotSpacing;
    const dotStartX = x - totalDotsWidth / 2;

    for (let i = 0; i < maxDots; i++) {
      ctx.fillStyle = i < dotsToShow ? theme.accent : '#333333';
      ctx.fillRect(dotStartX + i * dotSpacing, y + 4, 2, 2);
    }

    // Disabled overlay
    if (battery.disabled) {
      ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
      ctx.fillRect(x - 20, y - 22, 40, 28);
    }

    ctx.restore();
  }

  drawCounterMissile(
    ctx: CanvasRenderingContext2D,
    missile: CounterMissile,
    theme: SectorTheme,
  ): void {
    if (!missile.active) return;

    ctx.save();

    // Trail
    if (missile.trail.length > 1) {
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const start = missile.trail[0];
      ctx.moveTo(start.x, start.y);
      for (let i = 1; i < missile.trail.length; i++) {
        ctx.globalAlpha = i / missile.trail.length * 0.7;
        ctx.lineTo(missile.trail[i].x, missile.trail[i].y);
      }
      ctx.globalAlpha = 1;
      ctx.stroke();
    }

    // Missile head
    this.applyGlow(ctx, theme.primary, 8);
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(missile.position.x, missile.position.y, 3, 0, Math.PI * 2);
    ctx.fill();
    this.clearGlow(ctx);

    // Target crosshair (small)
    if (!missile.arrived) {
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.5;
      const t = missile.target;
      const s = 5;
      ctx.beginPath();
      ctx.moveTo(t.x - s, t.y);
      ctx.lineTo(t.x + s, t.y);
      ctx.moveTo(t.x, t.y - s);
      ctx.lineTo(t.x, t.y + s);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  drawEnemyMissile(
    ctx: CanvasRenderingContext2D,
    missile: EnemyMissile,
    theme: SectorTheme,
  ): void {
    if (!missile.active || missile.arrived) return;

    ctx.save();

    // Trail
    if (missile.trail.length > 1) {
      ctx.strokeStyle = theme.missileColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const start = missile.trail[0];
      ctx.moveTo(start.x, start.y);
      for (let i = 1; i < missile.trail.length; i++) {
        ctx.globalAlpha = i / missile.trail.length * 0.5;
        ctx.lineTo(missile.trail[i].x, missile.trail[i].y);
      }
      ctx.globalAlpha = 1;
      ctx.stroke();
    }

    // Missile head
    this.applyGlow(ctx, theme.missileColor, 6);
    ctx.fillStyle = theme.missileColor;
    ctx.beginPath();
    ctx.arc(missile.position.x, missile.position.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
    this.clearGlow(ctx);

    // Type indicator for special missiles
    if (missile.type === 'mirv' && !missile.hasSplit) {
      ctx.strokeStyle = '#ffff00';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(missile.position.x, missile.position.y, 5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (missile.type === 'smart') {
      ctx.strokeStyle = '#00ff00';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(missile.position.x, missile.position.y, 5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (missile.type === 'emp') {
      ctx.strokeStyle = '#8800ff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(missile.position.x, missile.position.y, 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawBomber(
    ctx: CanvasRenderingContext2D,
    bomber: Bomber,
    theme: SectorTheme,
  ): void {
    if (!bomber.active) return;

    ctx.save();

    const x = bomber.position.x;
    const y = bomber.position.y;

    // Body - elongated shape
    this.applyGlow(ctx, theme.missileColor, 8);
    ctx.fillStyle = theme.missileColor;
    ctx.beginPath();
    ctx.moveTo(x - 20 * bomber.direction, y);
    ctx.lineTo(x + 15 * bomber.direction, y - 5);
    ctx.lineTo(x + 20 * bomber.direction, y);
    ctx.lineTo(x + 15 * bomber.direction, y + 5);
    ctx.closePath();
    ctx.fill();

    // Wings
    ctx.strokeStyle = theme.missileColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 5 * bomber.direction, y);
    ctx.lineTo(x, y - 10);
    ctx.moveTo(x - 5 * bomber.direction, y);
    ctx.lineTo(x, y + 10);
    ctx.stroke();

    // Health indicator
    if (bomber.health > 1) {
      ctx.strokeStyle = '#ffff00';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.stroke();
    }

    this.clearGlow(ctx);
    ctx.restore();
  }

  drawExplosion(
    ctx: CanvasRenderingContext2D,
    explosion: Explosion,
    theme: SectorTheme,
  ): void {
    if (!explosion.isActive() || explosion.currentRadius <= 0) return;

    ctx.save();

    // Outer glow
    this.applyGlow(ctx, theme.explosionColor, 20);
    ctx.fillStyle = theme.explosionColor;
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.arc(
      explosion.position.x,
      explosion.position.y,
      explosion.currentRadius * 1.3,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    // Inner core
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(
      explosion.position.x,
      explosion.position.y,
      explosion.currentRadius,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    // Bright center
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(
      explosion.position.x,
      explosion.position.y,
      explosion.currentRadius * 0.3,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    this.clearGlow(ctx);
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  applyGlow(ctx: CanvasRenderingContext2D, color: string, blur: number): void {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
  }

  clearGlow(ctx: CanvasRenderingContext2D): void {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
  }

  drawPulseMine(ctx: CanvasRenderingContext2D, mine: PulseMine, theme: SectorTheme): void {
    if (!mine.active) return;

    ctx.save();

    const x = mine.position.x;
    const y = mine.position.y;
    const pulse = Math.sin(mine.pulsePhase) * 0.3 + 0.7;

    // Trigger radius indicator (subtle)
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.15 * pulse;
    ctx.beginPath();
    ctx.arc(x, y, mine.triggerRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Mine body
    this.applyGlow(ctx, theme.accent, 10 * pulse);
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();

    // Inner core
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();

    this.clearGlow(ctx);
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  drawLaserBeam(ctx: CanvasRenderingContext2D, laser: LaserBeam, theme: SectorTheme): void {
    if (!laser.active) return;

    ctx.save();

    const fadeProgress = laser.elapsed / laser.duration;
    const alpha = 1 - fadeProgress;

    // Outer beam glow
    this.applyGlow(ctx, theme.accent, 15);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.globalAlpha = alpha * 0.4;
    ctx.beginPath();
    ctx.moveTo(laser.start.x, laser.start.y);
    ctx.lineTo(laser.end.x, laser.end.y);
    ctx.stroke();

    // Inner beam
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.globalAlpha = alpha * 0.9;
    ctx.beginPath();
    ctx.moveTo(laser.start.x, laser.start.y);
    ctx.lineTo(laser.end.x, laser.end.y);
    ctx.stroke();

    this.clearGlow(ctx);
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  drawCrosshair(ctx: CanvasRenderingContext2D, pos: Vec2, theme: SectorTheme): void {
    ctx.save();

    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 1.5;
    this.applyGlow(ctx, theme.primary, 6);

    const size = 12;
    const gap = 4;

    // Crosshair lines with center gap
    ctx.beginPath();
    // Left
    ctx.moveTo(pos.x - size, pos.y);
    ctx.lineTo(pos.x - gap, pos.y);
    // Right
    ctx.moveTo(pos.x + gap, pos.y);
    ctx.lineTo(pos.x + size, pos.y);
    // Top
    ctx.moveTo(pos.x, pos.y - size);
    ctx.lineTo(pos.x, pos.y - gap);
    // Bottom
    ctx.moveTo(pos.x, pos.y + gap);
    ctx.lineTo(pos.x, pos.y + size);
    ctx.stroke();

    // Center dot
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 1.5, 0, Math.PI * 2);
    ctx.fill();

    this.clearGlow(ctx);
    ctx.restore();
  }

  drawCitySkyline(ctx: CanvasRenderingContext2D, width: number, height: number, theme: SectorTheme): void {
    const groundY = height * 0.85;
    ctx.save();

    // Background buildings silhouette (distant skyline)
    ctx.fillStyle = theme.secondary;
    ctx.globalAlpha = 0.15;

    const buildingCount = 12;
    const segmentWidth = width / buildingCount;
    for (let i = 0; i < buildingCount; i++) {
      const bx = i * segmentWidth;
      const bh = 20 + ((i * 37) % 60);
      ctx.fillRect(bx, groundY - bh, segmentWidth - 2, bh);
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  applyBloom(ctx: CanvasRenderingContext2D): void {
    // Simulated bloom effect using composite operation
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.1;
    // Draw a slight glow overlay
    ctx.filter = 'blur(4px)';
    ctx.drawImage(ctx.canvas, 0, 0);
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
  }

  triggerScreenShake(intensity: number, duration: number): void {
    this.shakeIntensity = intensity;
    this.shakeDuration = duration;
    this.shakeElapsed = 0;
  }

  applyScreenShake(ctx: CanvasRenderingContext2D, dt: number): boolean {
    if (this.shakeElapsed >= this.shakeDuration) {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
      return false;
    }

    this.shakeElapsed += dt;
    const progress = this.shakeElapsed / this.shakeDuration;
    const decay = 1 - progress; // Linear decay
    const currentIntensity = this.shakeIntensity * decay;

    this.shakeOffsetX = (Math.random() * 2 - 1) * currentIntensity;
    this.shakeOffsetY = (Math.random() * 2 - 1) * currentIntensity;

    ctx.save();
    ctx.translate(this.shakeOffsetX, this.shakeOffsetY);
    return true;
  }

  endScreenShake(ctx: CanvasRenderingContext2D): void {
    ctx.restore();
  }

  getShakeIntensity(): number {
    if (this.shakeElapsed >= this.shakeDuration) return 0;
    const progress = this.shakeElapsed / this.shakeDuration;
    return this.shakeIntensity * (1 - progress);
  }

  drawWaveTransition(
    ctx: CanvasRenderingContext2D,
    wave: number,
    progress: number,
    theme: SectorTheme,
  ): void {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    ctx.save();

    // Fade in/out based on progress
    const alpha = progress < 0.5
      ? progress * 2
      : (1 - progress) * 2;

    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.primary;
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 20;
    ctx.fillText(`WAVE ${wave}`, w / 2, h / 2);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    ctx.globalAlpha = 1;
    ctx.restore();
  }
}
