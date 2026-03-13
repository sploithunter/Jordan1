import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Game } from '../../../src/game/Game';
import { GameState } from '../../../src/types';
import { EnemyMissile } from '../../../src/entities/EnemyMissile';
import { Explosion } from '../../../src/entities/Explosion';
import { CounterMissile } from '../../../src/entities/CounterMissile';

// Mock localStorage
const store: Record<string, string> = {};
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
  },
  writable: true,
});

function createMockCanvas(): HTMLCanvasElement {
  const canvas = {
    width: 800,
    height: 600,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }),
    getContext: () => ({
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      globalAlpha: 1,
      shadowBlur: 0,
      shadowColor: '',
      font: '',
      textAlign: 'start',
      textBaseline: 'alphabetic',
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      closePath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn(() => ({ width: 10 })),
      save: vi.fn(),
      restore: vi.fn(),
      canvas: { width: 800, height: 600 },
    }),
  } as unknown as HTMLCanvasElement;
  return canvas;
}

describe('Game', () => {
  let game: Game;

  beforeEach(() => {
    Object.keys(store).forEach(k => delete store[k]);
    game = new Game();
    game.init(createMockCanvas());
  });

  it('has 3 batteries after start', () => {
    game.startGame();
    expect(game.batteries.length).toBe(3);
  });

  it('has 6 cities after start', () => {
    game.startGame();
    expect(game.cities.length).toBe(6);
  });

  it('starts in MENU state', () => {
    expect(game.state).toBe(GameState.MENU);
  });

  it('startGame transitions to PLAYING', () => {
    game.startGame();
    expect(game.state).toBe(GameState.PLAYING);
  });

  it('spawns enemies during update', () => {
    game.startGame();
    // Run enough updates to spawn enemies
    for (let i = 0; i < 120; i++) {
      game.update(1 / 60);
    }
    // enemies spawned and either active or already arrived
    expect(game.enemyMissiles.length > 0 || game.explosions.length > 0).toBe(true);
  });

  it('collision kills enemy missiles', () => {
    game.startGame();
    // Manually add an enemy and an explosion at same position
    const enemy = new EnemyMissile({ x: 400, y: 200 }, { x: 400, y: 500 }, 100);
    game.enemyMissiles.push(enemy);
    const explosion = new Explosion({ x: 400, y: 200 }, 50);
    explosion.update(0.3); // fully expanded
    game.explosions.push(explosion);

    game.update(1 / 60);

    // Enemy should be cleaned up (destroyed by explosion)
    const active = game.enemyMissiles.filter(m => m.active);
    expect(active.length).toBe(0);
  });

  it('scores on kill', () => {
    game.startGame();
    const initialScore = game.scoring.score;

    const enemy = new EnemyMissile({ x: 400, y: 200 }, { x: 400, y: 500 }, 100);
    game.enemyMissiles.push(enemy);
    const explosion = new Explosion({ x: 400, y: 200 }, 50);
    explosion.update(0.3);
    game.explosions.push(explosion);

    game.update(1 / 60);
    expect(game.scoring.score).toBeGreaterThan(initialScore);
  });

  it('city destruction on enemy arrival', () => {
    game.startGame();
    const cityPos = { ...game.cities[0].position };
    const enemy = new EnemyMissile(
      { x: cityPos.x, y: 0 },
      { x: cityPos.x, y: cityPos.y },
      10000,
    );
    game.enemyMissiles.push(enemy);
    enemy.update(1.0); // should arrive instantly
    game.update(1 / 60);
    expect(game.cities[0].alive).toBe(false);
  });

  it('battery destruction on enemy arrival', () => {
    game.startGame();
    const batPos = { ...game.batteries[0].position };
    const enemy = new EnemyMissile(
      { x: batPos.x, y: 0 },
      { x: batPos.x, y: batPos.y },
      10000,
    );
    game.enemyMissiles.push(enemy);
    enemy.update(1.0);
    game.update(1 / 60);
    expect(game.batteries[0].alive).toBe(false);
  });

  it('game over when all cities destroyed', () => {
    game.startGame();
    // Kill all cities
    for (const city of game.cities) {
      city.hit();
    }
    game.update(1 / 60);
    expect(game.state).toBe(GameState.GAME_OVER);
  });

  it('counter missile creates explosion on arrival', () => {
    game.startGame();
    // Manually fire
    const cm = game.batteries[0].canFire();
    expect(cm).toBe(true);

    // Simulate firing by adding counter missile directly
    const missile = new CounterMissile(
      { ...game.batteries[0].position },
      { x: 400, y: 200 },
      600,
      50,
    );
    game.counterMissiles.push(missile);
    missile.update(5); // ensure arrival
    expect(missile.arrived).toBe(true);

    const prevExplosions = game.explosions.length;
    game.update(1 / 60);
    expect(game.explosions.length).toBeGreaterThan(prevExplosions);
  });

  it('reset restores state', () => {
    game.startGame();
    game.scoring.addKill(100);
    game.reset();
    expect(game.state).toBe(GameState.MENU);
    expect(game.scoring.score).toBe(0);
    expect(game.batteries.length).toBe(0);
    expect(game.cities.length).toBe(0);
  });

  it('Escape pauses the game', () => {
    game.startGame();
    game.pause();
    expect(game.state).toBe(GameState.PAUSED);
  });

  it('resume from pause', () => {
    game.startGame();
    game.pause();
    game.resumeGame();
    expect(game.state).toBe(GameState.PLAYING);
  });

  it('game over saves high score', () => {
    game.startGame();
    game.scoring.score = 5000;
    game.gameOver();
    expect(store['neoncommand_highscore']).toBeDefined();
    expect(JSON.parse(store['neoncommand_highscore'])).toBe(5000);
  });

  it('update does nothing when not PLAYING', () => {
    game.startGame();
    game.pause();
    const enemies = game.enemyMissiles.length;
    game.update(1 / 60);
    // No new enemies should spawn while paused
    expect(game.enemyMissiles.length).toBe(enemies);
  });

  it('quitToMenu transitions to MENU state', () => {
    game.startGame();
    game.pause();
    game.quitToMenu();
    expect(game.state).toBe(GameState.MENU);
    expect(game.batteries.length).toBe(0);
    expect(game.cities.length).toBe(0);
  });

  it('high score saved on game over', () => {
    game.startGame();
    game.scoring.score = 9999;
    game.gameOver();
    expect(game.highScore).toBe(9999);
    expect(store['neoncommand_highscore']).toBe('9999');
  });

  it('play again resets and starts new game', () => {
    game.startGame();
    game.scoring.score = 5000;
    game.gameOver();
    game.playAgain();
    expect(game.state).toBe(GameState.PLAYING);
    expect(game.scoring.score).toBe(0);
    expect(game.batteries.length).toBe(3);
    expect(game.cities.length).toBe(6);
  });

  it('isNewHighScore flag set on game over', () => {
    game.startGame();
    game.scoring.score = 1000;
    game.gameOver();
    expect(game.isNewHighScore).toBe(true);
    // Reset and play again with lower score
    game.playAgain();
    game.scoring.score = 500;
    game.gameOver();
    expect(game.isNewHighScore).toBe(false);
  });
});
