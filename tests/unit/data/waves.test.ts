import { describe, it, expect } from 'vitest';
import { getWaveConfig } from '../../../src/data/waves';

describe('Wave Config', () => {
  it('missile count increases with wave', () => {
    const w1 = getWaveConfig(1);
    const w5 = getWaveConfig(5);
    const w10 = getWaveConfig(10);
    expect(w5.missileCount).toBeGreaterThan(w1.missileCount);
    expect(w10.missileCount).toBeGreaterThan(w5.missileCount);
  });

  it('only standard missiles for waves 1-5', () => {
    for (let i = 1; i <= 5; i++) {
      const config = getWaveConfig(i);
      expect(config.enemyTypes).toEqual(['standard']);
    }
  });

  it('MIRVs introduced at wave 6', () => {
    const config = getWaveConfig(6);
    expect(config.enemyTypes).toContain('mirv');
  });

  it('smart missiles introduced at wave 11', () => {
    const config = getWaveConfig(11);
    expect(config.enemyTypes).toContain('smart');
  });

  it('EMP introduced at wave 21', () => {
    const config = getWaveConfig(21);
    expect(config.enemyTypes).toContain('emp');
  });

  it('missile speed scales with wave', () => {
    const w1 = getWaveConfig(1);
    const w10 = getWaveConfig(10);
    expect(w10.missileSpeed).toBeGreaterThan(w1.missileSpeed);
  });

  it('spawn interval decreases with wave', () => {
    const w1 = getWaveConfig(1);
    const w10 = getWaveConfig(10);
    expect(w10.spawnInterval).toBeLessThan(w1.spawnInterval);
  });

  it('wave number is stored', () => {
    expect(getWaveConfig(7).waveNumber).toBe(7);
  });
});
