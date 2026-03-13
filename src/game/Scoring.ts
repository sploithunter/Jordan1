export class Scoring {
  score: number = 0;
  multiplier: number = 1;

  addKill(pointValue: number, killCount: number = 1): number {
    let points = pointValue * this.multiplier;
    // Chain bonus for 3+ kills in one explosion
    if (killCount >= 3) {
      points *= 1 + (killCount - 2) * 0.5;
    }
    points = Math.floor(points);
    this.score += points;
    return points;
  }

  addWaveBonus(survivingCities: number, remainingAmmo: number): number {
    const cityBonus = survivingCities * 100 * this.multiplier;
    const ammoBonus = remainingAmmo * 10 * this.multiplier;
    const total = Math.floor(cityBonus + ammoBonus);
    this.score += total;
    return total;
  }

  getMultiplier(waveNumber: number): number {
    return 1 + Math.floor((waveNumber - 1) / 4);
  }

  updateMultiplier(waveNumber: number): void {
    this.multiplier = this.getMultiplier(waveNumber);
  }

  reset(): void {
    this.score = 0;
    this.multiplier = 1;
  }
}
