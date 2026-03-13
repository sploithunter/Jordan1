import { Wave } from './Wave';
import { getWaveConfig } from '../data/waves';
import { getSectorNumber, getSectorTheme, type SectorTheme } from '../data/themes';
import type { Vec2 } from '../types';
import type { Random } from '../types';

export class WaveManager {
  currentWave: number = 1;
  wave: Wave | null = null;
  private canvasWidth: number;
  private targetPositions: Vec2[];
  private random?: Random;
  private previousSector: number = 1;

  constructor(canvasWidth: number, targetPositions: Vec2[], random?: Random) {
    this.canvasWidth = canvasWidth;
    this.targetPositions = targetPositions;
    this.random = random;
  }

  startWave(): Wave {
    const config = getWaveConfig(this.currentWave);
    this.wave = new Wave(config, this.canvasWidth, this.targetPositions, this.random);
    return this.wave;
  }

  private lastSectorTransition: boolean = false;

  nextWave(): { wave: Wave; sectorTransition: boolean; theme: SectorTheme } {
    const oldSector = getSectorNumber(this.currentWave);
    this.currentWave++;
    const newSector = getSectorNumber(this.currentWave);
    const sectorTransition = newSector !== oldSector;
    this.lastSectorTransition = sectorTransition;
    this.previousSector = newSector;
    const wave = this.startWave();
    return { wave, sectorTransition, theme: getSectorTheme(this.currentWave) };
  }

  hadSectorTransition(): boolean {
    return this.lastSectorTransition;
  }

  getCurrentSector(): number {
    return getSectorNumber(this.currentWave);
  }

  getCurrentTheme(): SectorTheme {
    return getSectorTheme(this.currentWave);
  }

  updateTargetPositions(positions: Vec2[]): void {
    this.targetPositions = positions;
  }

  reset(): void {
    this.currentWave = 1;
    this.wave = null;
    this.previousSector = 1;
    this.lastSectorTransition = false;
  }
}
