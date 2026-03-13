import { describe, it, expect } from 'vitest';
import { ResponsiveManager } from '../../../src/game/ResponsiveManager';

describe('ResponsiveManager', () => {
  it('detects desktop layout', () => {
    const rm = new ResponsiveManager();
    rm.update(1024, 768);
    expect(rm.getLayoutMode()).toBe('desktop');
  });

  it('detects tablet layout', () => {
    const rm = new ResponsiveManager();
    rm.update(700, 1024);
    expect(rm.getLayoutMode()).toBe('tablet');
  });

  it('detects mobile layout', () => {
    const rm = new ResponsiveManager();
    rm.update(375, 667);
    expect(rm.getLayoutMode()).toBe('mobile');
  });

  it('positions scale with layout', () => {
    const rm = new ResponsiveManager();
    rm.update(1024, 768);
    const desktopLayout = rm.getLayout();
    expect(desktopLayout.batteryPositions).toHaveLength(3);
    expect(desktopLayout.cityPositions).toHaveLength(6);
  });

  it('defense line adjusts with height', () => {
    const rm = new ResponsiveManager();
    rm.update(800, 600);
    expect(rm.getDefenseLineY()).toBe(600 * 0.85);
    rm.update(800, 1000);
    expect(rm.getDefenseLineY()).toBe(1000 * 0.85);
  });

  it('scale factor varies by mode', () => {
    const rm = new ResponsiveManager();
    rm.update(1024, 768);
    const desktopScale = rm.getScaleFactor();
    rm.update(375, 667);
    const mobileScale = rm.getScaleFactor();
    expect(desktopScale).toBeGreaterThan(mobileScale);
  });

  it('getWidth and getHeight return dimensions', () => {
    const rm = new ResponsiveManager();
    rm.update(800, 600);
    expect(rm.getWidth()).toBe(800);
    expect(rm.getHeight()).toBe(600);
  });
});
