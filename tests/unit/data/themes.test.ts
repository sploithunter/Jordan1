import { describe, it, expect } from 'vitest';
import { getSectorTheme, getSectorNumber } from '../../../src/data/themes';

describe('Sector Themes', () => {
  it('sector 1 for waves 1-5 is Neon Blue', () => {
    const theme = getSectorTheme(1);
    expect(theme.name).toBe('Neon Blue');
    expect(getSectorTheme(5).name).toBe('Neon Blue');
  });

  it('sector 2 for waves 6-10 is Electric Violet', () => {
    expect(getSectorTheme(6).name).toBe('Electric Violet');
    expect(getSectorTheme(10).name).toBe('Electric Violet');
  });

  it('sector 3 for waves 11-15 is Plasma Red', () => {
    expect(getSectorTheme(11).name).toBe('Plasma Red');
  });

  it('sector 4 for waves 16-20 is Solar Gold', () => {
    expect(getSectorTheme(16).name).toBe('Solar Gold');
  });

  it('sector 5 for waves 21-25 is Void Green', () => {
    expect(getSectorTheme(21).name).toBe('Void Green');
  });

  it('sector 6+ for waves 26+ is Chromatic Shift', () => {
    expect(getSectorTheme(26).name).toBe('Chromatic Shift');
    expect(getSectorTheme(100).name).toBe('Chromatic Shift');
  });
});

describe('getSectorNumber', () => {
  it('returns correct sector numbers', () => {
    expect(getSectorNumber(1)).toBe(1);
    expect(getSectorNumber(5)).toBe(1);
    expect(getSectorNumber(6)).toBe(2);
    expect(getSectorNumber(10)).toBe(2);
    expect(getSectorNumber(11)).toBe(3);
  });
});
