import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock localStorage before importing storage module
const store: Record<string, string> = {};
const localStorageMock = {
  getItem: vi.fn((key: string) => store[key] ?? null),
  setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
  removeItem: vi.fn((key: string) => { delete store[key]; }),
  clear: vi.fn(() => { Object.keys(store).forEach(k => delete store[k]); }),
  get length() { return Object.keys(store).length; },
  key: vi.fn((i: number) => Object.keys(store)[i] ?? null),
};

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

import { saveHighScore, loadHighScore, saveSettings, loadSettings, clearAll } from '../../../src/utils/storage';

describe('Storage', () => {
  beforeEach(() => {
    Object.keys(store).forEach(k => delete store[k]);
    vi.clearAllMocks();
  });

  it('saves and loads high score', () => {
    saveHighScore(12345);
    expect(loadHighScore()).toBe(12345);
  });

  it('returns 0 for no high score', () => {
    expect(loadHighScore()).toBe(0);
  });

  it('saves and loads settings', () => {
    saveSettings({ volume: 0.5 });
    const settings = loadSettings();
    expect(settings.volume).toBe(0.5);
  });

  it('returns default settings when none saved', () => {
    const settings = loadSettings();
    expect(settings.volume).toBe(0.7);
  });

  it('clearAll removes all data', () => {
    saveHighScore(999);
    saveSettings({ volume: 0.3 });
    clearAll();
    expect(loadHighScore()).toBe(0);
    expect(loadSettings().volume).toBe(0.7);
  });

  it('handles corrupted localStorage gracefully', () => {
    store['neoncommand_highscore'] = 'not-json{{{';
    expect(loadHighScore()).toBe(0);
  });
});
