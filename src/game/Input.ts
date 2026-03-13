import type { Vec2 } from '../types';

export type FireCallback = (target: Vec2) => void;
export type PauseCallback = () => void;

export class Input {
  private canvas: HTMLCanvasElement | null = null;
  private fireCallback: FireCallback | null = null;
  private pauseCallback: PauseCallback | null = null;
  private enabled: boolean = true;
  private defenseLineY: number = 0;
  private scaleX: number = 1;
  private scaleY: number = 1;

  private boundClickHandler: (e: MouseEvent) => void;
  private boundTouchHandler: (e: TouchEvent) => void;
  private boundKeyHandler: (e: KeyboardEvent) => void;

  constructor() {
    this.boundClickHandler = this.handleClick.bind(this);
    this.boundTouchHandler = this.handleTouch.bind(this);
    this.boundKeyHandler = this.handleKey.bind(this);
  }

  attach(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    canvas.addEventListener('click', this.boundClickHandler);
    canvas.addEventListener('touchstart', this.boundTouchHandler, { passive: false });
    window.addEventListener('keydown', this.boundKeyHandler);
  }

  detach(): void {
    if (this.canvas) {
      this.canvas.removeEventListener('click', this.boundClickHandler);
      this.canvas.removeEventListener('touchstart', this.boundTouchHandler);
    }
    window.removeEventListener('keydown', this.boundKeyHandler);
  }

  onFire(callback: FireCallback): void {
    this.fireCallback = callback;
  }

  onPause(callback: PauseCallback): void {
    this.pauseCallback = callback;
  }

  enable(): void {
    this.enabled = true;
  }

  disable(): void {
    this.enabled = false;
  }

  setDefenseLineY(y: number): void {
    this.defenseLineY = y;
  }

  setScale(scaleX: number, scaleY: number): void {
    this.scaleX = scaleX;
    this.scaleY = scaleY;
  }

  private normalizeCoords(clientX: number, clientY: number): Vec2 {
    if (!this.canvas) return { x: clientX, y: clientY };
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (this.canvas.width / rect.width),
      y: (clientY - rect.top) * (this.canvas.height / rect.height),
    };
  }

  private handleClick(e: MouseEvent): void {
    if (!this.enabled || !this.fireCallback) return;
    const pos = this.normalizeCoords(e.clientX, e.clientY);
    if (this.defenseLineY > 0 && pos.y >= this.defenseLineY) return;
    this.fireCallback(pos);
  }

  private handleTouch(e: TouchEvent): void {
    if (!this.enabled || !this.fireCallback) return;
    e.preventDefault();
    const touch = e.touches[0];
    const pos = this.normalizeCoords(touch.clientX, touch.clientY);
    if (this.defenseLineY > 0 && pos.y >= this.defenseLineY) return;
    this.fireCallback(pos);
  }

  private handleKey(e: KeyboardEvent): void {
    if (e.key === 'Escape' && this.pauseCallback) {
      this.pauseCallback();
    }
  }

  // For testing without DOM
  simulateClick(pos: Vec2): void {
    if (!this.enabled || !this.fireCallback) return;
    if (pos.y >= this.defenseLineY) return;
    this.fireCallback(pos);
  }

  simulateTouch(pos: Vec2): void {
    if (!this.enabled || !this.fireCallback) return;
    if (pos.y >= this.defenseLineY) return;
    this.fireCallback(pos);
  }
}
