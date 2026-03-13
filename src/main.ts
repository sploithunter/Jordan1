import { Game } from './game/Game';
import { GameLoop } from './game/GameLoop';

const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;

function resizeCanvas(): void {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

// Initial sizing
resizeCanvas();

// Create and initialize the game
const game = new Game();
game.init(canvas);

// Create the game loop
const gameLoop = new GameLoop(
  (dt: number) => game.update(dt),
  () => game.render(),
);

// Handle window resize
window.addEventListener('resize', () => {
  resizeCanvas();
  game.handleResize();
});

// Expose game instance for e2e testing
(window as any).__game = game;

// Start the loop
gameLoop.start();
