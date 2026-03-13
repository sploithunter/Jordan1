import type { Explosion } from '../entities/Explosion';
import type { EnemyMissile } from '../entities/EnemyMissile';
import type { City } from '../entities/City';
import type { Battery } from '../entities/Battery';
import type { ExplosionMissileCollision, MissileTargetCollision } from '../types/collision';
import { distance } from '../utils/math';

export class CollisionSystem {
  checkExplosionVsMissiles(
    explosions: Explosion[],
    missiles: EnemyMissile[],
  ): ExplosionMissileCollision[] {
    const results: ExplosionMissileCollision[] = [];

    for (const explosion of explosions) {
      if (!explosion.isActive()) continue;

      for (const missile of missiles) {
        if (!missile.active || missile.arrived) continue;

        if (explosion.containsPoint(missile.position)) {
          results.push({ explosion, missile });
        }
      }
    }

    return results;
  }

  checkMissileVsTargets(
    missiles: EnemyMissile[],
    cities: City[],
    batteries: Battery[],
  ): MissileTargetCollision[] {
    const results: MissileTargetCollision[] = [];

    for (const missile of missiles) {
      if (!missile.active || !missile.arrived) continue;

      // Check cities
      for (const city of cities) {
        if (!city.alive) continue;
        const dist = distance(missile.target, city.position);
        if (dist < 30) {
          results.push({ missile, target: city, targetType: 'city' });
          break;
        }
      }

      // Check batteries
      for (const battery of batteries) {
        if (!battery.alive) continue;
        const dist = distance(missile.target, battery.position);
        if (dist < 30) {
          results.push({ missile, target: battery, targetType: 'battery' });
          break;
        }
      }
    }

    return results;
  }

  checkLaserVsMissiles(
    laserStart: { x: number; y: number },
    laserEnd: { x: number; y: number },
    missiles: EnemyMissile[],
  ): EnemyMissile[] {
    const hits: EnemyMissile[] = [];
    for (const missile of missiles) {
      if (!missile.active || missile.arrived) continue;
      if (this.pointToSegmentDistance(missile.position, laserStart, laserEnd) < 10) {
        hits.push(missile);
      }
    }
    return hits;
  }

  private pointToSegmentDistance(
    point: { x: number; y: number },
    a: { x: number; y: number },
    b: { x: number; y: number },
  ): number {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return distance(point, a);
    let t = ((point.x - a.x) * dx + (point.y - a.y) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const proj = { x: a.x + t * dx, y: a.y + t * dy };
    return distance(point, proj);
  }
}
