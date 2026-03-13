import { describe, it, expect } from 'vitest';
import { Battery } from '../../../src/entities/Battery';

describe('Battery', () => {
  it('starts alive with full ammo', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    expect(b.alive).toBe(true);
    expect(b.ammo).toBe(b.maxAmmo);
  });

  it('center battery is faster than outer', () => {
    const center = new Battery({ x: 400, y: 500 }, 'center');
    const outer = new Battery({ x: 100, y: 500 }, 'left');
    expect(center.speed).toBeGreaterThan(outer.speed);
  });

  it('outer battery has larger blast than center', () => {
    const center = new Battery({ x: 400, y: 500 }, 'center');
    const outer = new Battery({ x: 100, y: 500 }, 'left');
    expect(outer.blastRadius).toBeGreaterThan(center.blastRadius);
  });

  it('canFire is true when alive, has ammo, no cooldown, not disabled', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    expect(b.canFire()).toBe(true);
  });

  it('canFire false when no ammo', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    b.ammo = 0;
    expect(b.canFire()).toBe(false);
  });

  it('canFire false when not alive', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    b.hit();
    expect(b.canFire()).toBe(false);
  });

  it('canFire false during cooldown', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    b.consumeAmmo();
    expect(b.canFire()).toBe(false);
  });

  it('canFire false when disabled', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    b.disable(5);
    expect(b.canFire()).toBe(false);
  });

  it('consumeAmmo decrements ammo and starts cooldown', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    const initialAmmo = b.ammo;
    b.consumeAmmo();
    expect(b.ammo).toBe(initialAmmo - 1);
    expect(b.cooldownRemaining).toBeGreaterThan(0);
  });

  it('update ticks cooldown', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    b.consumeAmmo();
    b.update(b.cooldownDuration);
    expect(b.cooldownRemaining).toBe(0);
    expect(b.canFire()).toBe(true);
  });

  it('update ticks disable timer', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    b.disable(1.0);
    expect(b.disabled).toBe(true);
    b.update(1.0);
    expect(b.disabled).toBe(false);
  });

  it('refill restores ammo', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    b.consumeAmmo();
    b.consumeAmmo();
    b.refill();
    expect(b.ammo).toBe(b.maxAmmo);
  });

  it('hit destroys battery and clears ammo', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    b.hit();
    expect(b.alive).toBe(false);
    expect(b.ammo).toBe(0);
  });

  it('repair restores battery', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    b.hit();
    b.repair();
    expect(b.alive).toBe(true);
    expect(b.ammo).toBe(b.maxAmmo);
  });

  it('reset restores all state', () => {
    const b = new Battery({ x: 100, y: 500 }, 'center');
    b.consumeAmmo();
    b.disable(5);
    b.hit();
    b.reset();
    expect(b.alive).toBe(true);
    expect(b.ammo).toBe(b.maxAmmo);
    expect(b.cooldownRemaining).toBe(0);
    expect(b.disabled).toBe(false);
  });

  it('right battery behaves like left (outer)', () => {
    const right = new Battery({ x: 700, y: 500 }, 'right');
    const left = new Battery({ x: 100, y: 500 }, 'left');
    expect(right.speed).toBe(left.speed);
    expect(right.blastRadius).toBe(left.blastRadius);
  });
});
