export type UpdateCallback = (dt: number) => void;
export type RenderCallback = () => void;

export class GameLoop {
  private updateFn: UpdateCallback;
  private renderFn: RenderCallback;
  private running: boolean = false;
  private paused: boolean = false;
  private rafId: number = 0;
  private lastTime: number = 0;
  private accumulator: number = 0;

  static readonly FIXED_TIMESTEP: number = 1 / 60; // ~16.67ms in seconds
  static readonly MAX_FRAME_TIME: number = 0.25; // cap to avoid spiral of death

  constructor(update: UpdateCallback, render: RenderCallback) {
    this.updateFn = update;
    this.renderFn = render;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.paused = false;
    this.lastTime = 0;
    this.accumulator = 0;
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop(): void {
    this.running = false;
    this.paused = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.lastTime = 0;
    this.accumulator = 0;
  }

  pause(): void {
    if (!this.running) return;
    this.paused = true;
  }

  resume(): void {
    if (!this.running) return;
    this.paused = false;
    this.lastTime = 0; // Reset to avoid a large dt on resume
  }

  isRunning(): boolean {
    return this.running;
  }

  isPaused(): boolean {
    return this.paused;
  }

  private tick = (timestamp: number): void => {
    if (!this.running) return;

    if (this.lastTime === 0) {
      this.lastTime = timestamp;
      this.rafId = requestAnimationFrame(this.tick);
      return;
    }

    let frameTime = (timestamp - this.lastTime) / 1000; // Convert ms to seconds
    this.lastTime = timestamp;

    // Clamp to avoid spiral of death after tab switch or breakpoint
    if (frameTime > GameLoop.MAX_FRAME_TIME) {
      frameTime = GameLoop.MAX_FRAME_TIME;
    }

    if (!this.paused) {
      this.accumulator += frameTime;

      while (this.accumulator >= GameLoop.FIXED_TIMESTEP) {
        this.updateFn(GameLoop.FIXED_TIMESTEP);
        this.accumulator -= GameLoop.FIXED_TIMESTEP;
      }
    }

    this.renderFn();

    this.rafId = requestAnimationFrame(this.tick);
  };
}
