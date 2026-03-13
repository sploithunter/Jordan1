import type { EnemyMissileType } from '../entities/EnemyMissile';

export interface WaveConfig {
  waveNumber: number;
  missileCount: number;
  missileSpeed: number;
  enemyTypes: EnemyMissileType[];
  spawnInterval: number;
}

export function getWaveConfig(waveNumber: number): WaveConfig {
  const missileCount = 5 + Math.floor(waveNumber * 1.5);
  const missileSpeed = 60 + waveNumber * 8;
  const spawnInterval = Math.max(0.3, 2.0 - waveNumber * 0.08);

  const enemyTypes: EnemyMissileType[] = ['standard'];
  if (waveNumber >= 6) enemyTypes.push('mirv');
  if (waveNumber >= 11) enemyTypes.push('smart');
  if (waveNumber >= 21) enemyTypes.push('emp');

  return { waveNumber, missileCount, missileSpeed, enemyTypes, spawnInterval };
}
