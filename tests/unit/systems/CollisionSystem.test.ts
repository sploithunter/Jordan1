import { describe, it, expect } from 'vitest';
import { CollisionSystem } from '../../../src/systems/CollisionSystem';
import { Explosion } from '../../../src/entities/Explosion';
import { EnemyMissile } from '../../../src/entities/EnemyMissile';
import { City } from '../../../src/entities/City';
import { Battery } from '../../../src/entities/Battery';

describe('CollisionSystem', () => {
  const cs = new CollisionSystem();

  describe('checkExplosionVsMissiles', () => {
    it('detects missile inside explosion', () => {
      const exp = new Explosion({ x: 100, y: 100 }, 50);
      exp.update(0.3); // fully expanded
      const missile = new EnemyMissile({ x: 110, y: 110 }, { x: 110, y: 500 }, 100);
      const results = cs.checkExplosionVsMissiles([exp], [missile]);
      expect(results.length).toBe(1);
    });

    it('ignores missile outside explosion', () => {
      const exp = new Explosion({ x: 100, y: 100 }, 50);
      exp.update(0.3);
      const missile = new EnemyMissile({ x: 300, y: 300 }, { x: 300, y: 500 }, 100);
      const results = cs.checkExplosionVsMissiles([exp], [missile]);
      expect(results.length).toBe(0);
    });

    it('detects missile on boundary', () => {
      const exp = new Explosion({ x: 100, y: 100 }, 50);
      exp.update(0.3);
      const missile = new EnemyMissile({ x: 150, y: 100 }, { x: 150, y: 500 }, 100);
      const results = cs.checkExplosionVsMissiles([exp], [missile]);
      expect(results.length).toBe(1);
    });

    it('detects multiple collisions from one explosion', () => {
      const exp = new Explosion({ x: 100, y: 100 }, 50);
      exp.update(0.3);
      const m1 = new EnemyMissile({ x: 105, y: 105 }, { x: 105, y: 500 }, 100);
      const m2 = new EnemyMissile({ x: 110, y: 110 }, { x: 110, y: 500 }, 100);
      const results = cs.checkExplosionVsMissiles([exp], [m1, m2]);
      expect(results.length).toBe(2);
    });

    it('handles empty arrays', () => {
      const results = cs.checkExplosionVsMissiles([], []);
      expect(results.length).toBe(0);
    });

    it('inactive explosion does not collide', () => {
      const exp = new Explosion({ x: 100, y: 100 }, 50);
      exp.update(0.3);
      exp.update(0.4);
      exp.update(0.3); // done
      const missile = new EnemyMissile({ x: 100, y: 100 }, { x: 100, y: 500 }, 100);
      const results = cs.checkExplosionVsMissiles([exp], [missile]);
      expect(results.length).toBe(0);
    });

    it('ignores arrived missiles', () => {
      const exp = new Explosion({ x: 100, y: 100 }, 50);
      exp.update(0.3);
      const missile = new EnemyMissile({ x: 100, y: 100 }, { x: 100, y: 500 }, 100);
      missile.arrived = true;
      const results = cs.checkExplosionVsMissiles([exp], [missile]);
      expect(results.length).toBe(0);
    });
  });

  describe('checkMissileVsTargets', () => {
    it('detects arrived missile hitting city', () => {
      const missile = new EnemyMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 100);
      missile.arrived = true;
      missile.active = true;
      const city = new City({ x: 200, y: 500 }, 0);
      const results = cs.checkMissileVsTargets([missile], [city], []);
      expect(results.length).toBe(1);
      expect(results[0].targetType).toBe('city');
    });

    it('detects arrived missile hitting battery', () => {
      const missile = new EnemyMissile({ x: 100, y: 0 }, { x: 100, y: 500 }, 100);
      missile.arrived = true;
      missile.active = true;
      const battery = new Battery({ x: 100, y: 500 }, 'left');
      const results = cs.checkMissileVsTargets([missile], [], [battery]);
      expect(results.length).toBe(1);
      expect(results[0].targetType).toBe('battery');
    });

    it('non-arrived missile does not trigger impact', () => {
      const missile = new EnemyMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 100);
      missile.arrived = false;
      const city = new City({ x: 200, y: 500 }, 0);
      const results = cs.checkMissileVsTargets([missile], [city], []);
      expect(results.length).toBe(0);
    });

    it('ignores dead cities', () => {
      const missile = new EnemyMissile({ x: 200, y: 0 }, { x: 200, y: 500 }, 100);
      missile.arrived = true;
      missile.active = true;
      const city = new City({ x: 200, y: 500 }, 0);
      city.hit(); // dead
      const results = cs.checkMissileVsTargets([missile], [city], []);
      expect(results.length).toBe(0);
    });
  });
});
