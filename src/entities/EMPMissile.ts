import { EnemyMissile } from './EnemyMissile';
import type { Vec2 } from '../types';

export class EMPMissile extends EnemyMissile {
  disableDuration: number;

  constructor(
    origin: Vec2,
    target: Vec2,
    speed: number,
    disableDuration: number = 3,
  ) {
    super(origin, target, speed, 'emp');
    this.disableDuration = disableDuration;
  }
}
