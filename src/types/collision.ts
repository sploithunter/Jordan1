import type { Explosion } from '../entities/Explosion';
import type { EnemyMissile } from '../entities/EnemyMissile';
import type { City } from '../entities/City';
import type { Battery } from '../entities/Battery';

export interface ExplosionMissileCollision {
  explosion: Explosion;
  missile: EnemyMissile;
}

export interface MissileTargetCollision {
  missile: EnemyMissile;
  target: City | Battery;
  targetType: 'city' | 'battery';
}
