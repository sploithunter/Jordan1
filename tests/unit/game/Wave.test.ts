import { describe, it, expect } from 'vitest';
import { Wave } from '../../../src/game/Wave';
import { getWaveConfig } from '../../../src/data/waves';
import { SeededRandom } from '../../../src/types';

describe('Wave', () => {
  const targets = [
    { x: 100, y: 500 }, { x: 200, y: 500 }, { x: 300, y: 500 },
  ];

  it('spawns missiles over time', () => {
    const config = getWaveConfig(1);
    const wave = new Wave(config, 800, targets, new SeededRandom(42));
    const missiles = wave.update(config.spawnInterval);
    expect(missiles.length).toBeGreaterThan(0);
  });

  it('allSpawned flag set after all missiles spawned', () => {
    const config = getWaveConfig(1);
    const wave = new Wave(config, 800, targets, new SeededRandom(42));
    expect(wave.allSpawned).toBe(false);
    // Spawn all missiles
    wave.update(config.spawnInterval * config.missileCount + 1);
    expect(wave.allSpawned).toBe(true);
  });

  it('isComplete true when all spawned and no active enemies/explosions', () => {
    const config = getWaveConfig(1);
    const wave = new Wave(config, 800, targets, new SeededRandom(42));
    wave.update(config.spawnInterval * config.missileCount + 1);
    expect(wave.isComplete(0, 0)).toBe(true);
  });

  it('isComplete false when active enemies remain', () => {
    const config = getWaveConfig(1);
    const wave = new Wave(config, 800, targets, new SeededRandom(42));
    wave.update(config.spawnInterval * config.missileCount + 1);
    expect(wave.isComplete(3, 0)).toBe(false);
  });

  it('isComplete false when not all spawned', () => {
    const config = getWaveConfig(1);
    const wave = new Wave(config, 800, targets, new SeededRandom(42));
    wave.update(0.1);
    expect(wave.isComplete(0, 0)).toBe(false);
  });
});
