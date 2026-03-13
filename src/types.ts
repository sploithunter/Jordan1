export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
  UPGRADING = 'UPGRADING',
  WAVE_ENDING = 'WAVE_ENDING',
}

export interface Clock {
  now(): number;
  delta(): number;
}

export interface Random {
  next(): number;
  range(min: number, max: number): number;
}

export class FakeClock implements Clock {
  private _now: number = 0;
  private _delta: number = 0;

  now(): number {
    return this._now;
  }

  delta(): number {
    return this._delta;
  }

  advance(ms: number): void {
    this._delta = ms;
    this._now += ms;
  }

  set(ms: number): void {
    this._now = ms;
  }
}

export class SeededRandom implements Random {
  private seed: number;

  constructor(seed: number = 42) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 16807 + 0) % 2147483647;
    return this.seed / 2147483647;
  }

  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
}

export class GameRandom implements Random {
  next(): number {
    return Math.random();
  }

  range(min: number, max: number): number {
    return min + Math.random() * (max - min);
  }
}

export class GameClock implements Clock {
  private lastTime: number = 0;
  private _delta: number = 0;

  now(): number {
    return performance.now();
  }

  delta(): number {
    return this._delta;
  }

  update(): number {
    const current = performance.now();
    this._delta = this.lastTime === 0 ? 0 : current - this.lastTime;
    this.lastTime = current;
    return this._delta;
  }
}
