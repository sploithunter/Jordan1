const HIGH_SCORE_KEY = 'neoncommand_highscore';
const SETTINGS_KEY = 'neoncommand_settings';

export interface GameSettings {
  volume: number;
}

const DEFAULT_SETTINGS: GameSettings = {
  volume: 0.7,
};

export function saveHighScore(score: number): void {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, JSON.stringify(score));
  } catch {
    // localStorage unavailable
  }
}

export function loadHighScore(): number {
  try {
    const val = localStorage.getItem(HIGH_SCORE_KEY);
    if (val === null) return 0;
    return JSON.parse(val);
  } catch {
    return 0;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // localStorage unavailable
  }
}

export function loadSettings(): GameSettings {
  try {
    const val = localStorage.getItem(SETTINGS_KEY);
    if (val === null) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(val) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function clearAll(): void {
  try {
    localStorage.removeItem(HIGH_SCORE_KEY);
    localStorage.removeItem(SETTINGS_KEY);
  } catch {
    // localStorage unavailable
  }
}
