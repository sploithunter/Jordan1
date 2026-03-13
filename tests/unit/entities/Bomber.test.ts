import { describe, it, expect } from 'vitest';
import { Bomber } from '../../../src/entities/Bomber';

describe('Bomber', () => {
  it('moves horizontally in its direction', () => {
    const bomber = new Bomber({ x: 100, y: 50 }, 1, 120);
    bomber.update(1.0);
    expect(bomber.position.x).toBeGreaterThan(100);
    expect(bomber.position.y).toBe(50); // y unchanged
  });

  it('moves left when direction is -1', () => {
    const bomber = new Bomber({ x: 500, y: 50 }, -1, 120);
    bomber.update(1.0);
    expect(bomber.position.x).toBeLessThan(500);
  });

  it('shouldDrop returns true when dropTimer exceeds dropInterval', () => {
    const bomber = new Bomber({ x: 100, y: 50 }, 1, 120, 2.0);
    bomber.update(2.0);
    expect(bomber.shouldDrop()).toBe(true);
  });

  it('shouldDrop returns false before dropInterval', () => {
    const bomber = new Bomber({ x: 100, y: 50 }, 1, 120, 2.0);
    bomber.update(1.0);
    expect(bomber.shouldDrop()).toBe(false);
  });

  it('createPayload creates a missile dropping toward targetY', () => {
    const bomber = new Bomber({ x: 300, y: 50 }, 1, 120, 2.0, 100);
    const payload = bomber.createPayload(500);
    expect(payload.origin.x).toBe(300);
    expect(payload.origin.y).toBe(50);
    expect(payload.target.y).toBe(500);
    expect(payload.type).toBe('standard');
    // dropTimer should be reset
    expect(bomber.dropTimer).toBe(0);
  });

  it('hit decrements health and returns true when destroyed', () => {
    const bomber = new Bomber({ x: 100, y: 50 }, 1);
    expect(bomber.health).toBe(2);
    const destroyed1 = bomber.hit();
    expect(destroyed1).toBe(false);
    expect(bomber.health).toBe(1);
    expect(bomber.active).toBe(true);
    const destroyed2 = bomber.hit();
    expect(destroyed2).toBe(true);
    expect(bomber.health).toBe(0);
    expect(bomber.active).toBe(false);
  });

  it('isOffScreen returns true when bomber exits opposite edge', () => {
    const canvasWidth = 800;

    // Moving right, past right edge
    const bomberRight = new Bomber({ x: canvasWidth + 60, y: 50 }, 1);
    expect(bomberRight.isOffScreen(canvasWidth)).toBe(true);

    // Moving right, still on screen
    const bomberOnScreen = new Bomber({ x: 400, y: 50 }, 1);
    expect(bomberOnScreen.isOffScreen(canvasWidth)).toBe(false);

    // Moving left, past left edge
    const bomberLeft = new Bomber({ x: -60, y: 50 }, -1);
    expect(bomberLeft.isOffScreen(canvasWidth)).toBe(true);

    // Moving left, still on screen
    const bomberLeftOnScreen = new Bomber({ x: 100, y: 50 }, -1);
    expect(bomberLeftOnScreen.isOffScreen(canvasWidth)).toBe(false);
  });
});
