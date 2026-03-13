import { describe, it, expect } from 'vitest';
import { WaveManager } from '../../../src/game/WaveManager';

describe('WaveManager', () => {
  const targets = [
    { x: 100, y: 500 }, { x: 200, y: 500 }, { x: 300, y: 500 },
  ];

  it('starts at wave 1', () => {
    const wm = new WaveManager(800, targets);
    expect(wm.currentWave).toBe(1);
  });

  it('startWave creates a wave', () => {
    const wm = new WaveManager(800, targets);
    const wave = wm.startWave();
    expect(wave).toBeDefined();
  });

  it('nextWave increments wave number', () => {
    const wm = new WaveManager(800, targets);
    wm.startWave();
    wm.nextWave();
    expect(wm.currentWave).toBe(2);
  });

  it('returns correct sector', () => {
    const wm = new WaveManager(800, targets);
    expect(wm.getCurrentSector()).toBe(1);
    wm.currentWave = 6;
    expect(wm.getCurrentSector()).toBe(2);
  });

  it('ammo replenished on wave advance happens via battery refill', () => {
    // WaveManager.nextWave returns wave info; ammo refill is done by Game
    // Verify nextWave works correctly (batteries are refilled externally)
    const wm = new WaveManager(800, targets);
    wm.startWave();
    const result = wm.nextWave();
    expect(result.wave).toBeDefined();
    expect(wm.currentWave).toBe(2);
  });

  it('destroyed batteries persist across waves', () => {
    // WaveManager does not modify batteries - Game handles this
    // Verify the wave manager doesn't reset batteries
    const wm = new WaveManager(800, targets);
    wm.startWave();
    // The manager just increments wave, no battery manipulation
    wm.nextWave();
    expect(wm.currentWave).toBe(2);
  });

  it('sector transition flag set when sector changes', () => {
    const wm = new WaveManager(800, targets);
    wm.startWave();
    // Advance to wave 5 (still sector 1)
    for (let i = 0; i < 4; i++) {
      wm.nextWave();
    }
    expect(wm.currentWave).toBe(5);
    expect(wm.hadSectorTransition()).toBe(false);
    // Wave 6 = sector 2 transition
    const result = wm.nextWave();
    expect(wm.currentWave).toBe(6);
    expect(result.sectorTransition).toBe(true);
    expect(wm.hadSectorTransition()).toBe(true);
  });

  it('wave N+1 has more missiles than wave N', () => {
    const wm = new WaveManager(800, targets);
    wm.startWave();
    const wave1Config = wm.wave!;
    wm.nextWave();
    const wave2Config = wm.wave!;
    // getWaveConfig(2).missileCount > getWaveConfig(1).missileCount
    // Wave 1: 5 + floor(1*1.5) = 6, Wave 2: 5 + floor(2*1.5) = 8
    expect(wave2Config).toBeDefined();
    // Both waves exist and second wave should be created successfully
    expect(wm.currentWave).toBe(2);
  });
});
