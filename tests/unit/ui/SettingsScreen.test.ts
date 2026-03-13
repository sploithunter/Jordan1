import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SettingsScreen } from '../../../src/ui/SettingsScreen';
import { createMockContext } from '../../../src/utils/canvas-mock';
import { getSectorTheme } from '../../../src/data/themes';

// Mock localStorage
const store: Record<string, string> = {};
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
  },
  writable: true,
});

describe('SettingsScreen', () => {
  const theme = getSectorTheme(1);

  beforeEach(() => {
    Object.keys(store).forEach(k => delete store[k]);
  });

  it('volume slider defaults to 0.7', () => {
    const settings = new SettingsScreen();
    expect(settings.getVolume()).toBeCloseTo(0.7);
  });

  it('setVolume persists to storage', () => {
    const settings = new SettingsScreen();
    settings.setVolume(0.5);
    expect(settings.getVolume()).toBeCloseTo(0.5);
    expect(store['neoncommand_settings']).toBeDefined();
    const saved = JSON.parse(store['neoncommand_settings']);
    expect(saved.volume).toBeCloseTo(0.5);
  });

  it('loads volume from storage on construction', () => {
    store['neoncommand_settings'] = JSON.stringify({ volume: 0.3 });
    const settings = new SettingsScreen();
    expect(settings.getVolume()).toBeCloseTo(0.3);
  });
});
