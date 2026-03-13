import { CounterMissile } from './CounterMissile';
import { Explosion } from './Explosion';
import type { Vec2 } from '../types';

export class ClusterShot extends CounterMissile {
  private subBlastRadius: number;

  constructor(origin: Vec2, target: Vec2, speed: number, blastRadius: number) {
    super(origin, target, speed, blastRadius);
    this.subBlastRadius = blastRadius * 0.6;
  }

  detonate(): Explosion[] {
    const offset = this.subBlastRadius * 0.8;
    // Triangle arrangement around target
    const positions: Vec2[] = [
      { x: this.target.x, y: this.target.y - offset },
      { x: this.target.x - offset * 0.866, y: this.target.y + offset * 0.5 },
      { x: this.target.x + offset * 0.866, y: this.target.y + offset * 0.5 },
    ];

    return positions.map(
      (pos) => new Explosion(pos, this.subBlastRadius),
    );
  }
}
