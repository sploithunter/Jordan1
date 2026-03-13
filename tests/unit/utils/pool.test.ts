import { describe, it, expect, vi } from 'vitest';
import { ObjectPool } from '../../../src/utils/pool';

interface TestObj {
  value: number;
}

describe('ObjectPool', () => {
  it('creates with initial size', () => {
    const pool = new ObjectPool<TestObj>(() => ({ value: 0 }), (o) => { o.value = 0; }, 5);
    expect(pool.availableCount).toBe(5);
    expect(pool.activeCount).toBe(0);
  });

  it('acquires an object', () => {
    const pool = new ObjectPool<TestObj>(() => ({ value: 0 }), (o) => { o.value = 0; }, 5);
    const obj = pool.acquire();
    expect(obj).toBeDefined();
    expect(pool.activeCount).toBe(1);
    expect(pool.availableCount).toBe(4);
  });

  it('releases an object back to pool', () => {
    const pool = new ObjectPool<TestObj>(() => ({ value: 0 }), (o) => { o.value = 0; }, 5);
    const obj = pool.acquire();
    pool.release(obj);
    expect(pool.activeCount).toBe(0);
    expect(pool.availableCount).toBe(5);
  });

  it('auto-grows beyond initial size', () => {
    const pool = new ObjectPool<TestObj>(() => ({ value: 0 }), (o) => { o.value = 0; }, 2);
    pool.acquire();
    pool.acquire();
    const obj3 = pool.acquire();
    expect(obj3).toBeDefined();
    expect(pool.activeCount).toBe(3);
  });

  it('calls reset function on acquire', () => {
    const resetFn = vi.fn((o: TestObj) => { o.value = 42; });
    const pool = new ObjectPool<TestObj>(() => ({ value: 0 }), resetFn, 1);
    const obj = pool.acquire();
    expect(resetFn).toHaveBeenCalled();
    expect(obj.value).toBe(42);
  });

  it('tracks active count correctly', () => {
    const pool = new ObjectPool<TestObj>(() => ({ value: 0 }), (o) => { o.value = 0; }, 0);
    const a = pool.acquire();
    const b = pool.acquire();
    expect(pool.activeCount).toBe(2);
    pool.release(a);
    expect(pool.activeCount).toBe(1);
    pool.release(b);
    expect(pool.activeCount).toBe(0);
  });

  it('clears all objects', () => {
    const pool = new ObjectPool<TestObj>(() => ({ value: 0 }), (o) => { o.value = 0; }, 5);
    pool.acquire();
    pool.acquire();
    pool.clear();
    expect(pool.activeCount).toBe(0);
    expect(pool.availableCount).toBe(0);
  });

  it('getActive returns all active objects', () => {
    const pool = new ObjectPool<TestObj>(() => ({ value: 0 }), (o) => { o.value = 0; }, 0);
    pool.acquire();
    pool.acquire();
    expect(pool.getActive()).toHaveLength(2);
  });
});
