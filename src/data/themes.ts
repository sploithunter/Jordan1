export interface SectorTheme {
  sector: number;
  name: string;
  subtitle: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  missileColor: string;
  explosionColor: string;
}

const SECTOR_THEMES: SectorTheme[] = [
  {
    sector: 1,
    name: 'Neon Blue',
    subtitle: 'The First Strike',
    primary: '#00aaff',
    secondary: '#0066cc',
    accent: '#66ddff',
    background: '#0a0a0f',
    missileColor: '#ff3333',
    explosionColor: '#00aaff',
  },
  {
    sector: 2,
    name: 'Electric Violet',
    subtitle: 'Escalation',
    primary: '#aa44ff',
    secondary: '#6622cc',
    accent: '#cc88ff',
    background: '#0a0a0f',
    missileColor: '#ff4444',
    explosionColor: '#aa44ff',
  },
  {
    sector: 3,
    name: 'Plasma Red',
    subtitle: 'Counterstrike',
    primary: '#ff3344',
    secondary: '#cc1122',
    accent: '#ff6677',
    background: '#0a0a0f',
    missileColor: '#ffaa00',
    explosionColor: '#ff3344',
  },
  {
    sector: 4,
    name: 'Solar Gold',
    subtitle: 'Saturation',
    primary: '#ffaa00',
    secondary: '#cc8800',
    accent: '#ffcc44',
    background: '#0a0a0f',
    missileColor: '#ff3333',
    explosionColor: '#ffaa00',
  },
  {
    sector: 5,
    name: 'Void Green',
    subtitle: 'Endgame',
    primary: '#00ff88',
    secondary: '#00cc66',
    accent: '#66ffaa',
    background: '#0a0a0f',
    missileColor: '#ff3333',
    explosionColor: '#00ff88',
  },
  {
    sector: 6,
    name: 'Chromatic Shift',
    subtitle: 'Infinite',
    primary: '#ffffff',
    secondary: '#aaaaaa',
    accent: '#ff00ff',
    background: '#0a0a0f',
    missileColor: '#ff3333',
    explosionColor: '#ff00ff',
  },
];

export function getSectorTheme(waveNumber: number): SectorTheme {
  const sectorIndex = Math.min(Math.floor((waveNumber - 1) / 5), SECTOR_THEMES.length - 1);
  return SECTOR_THEMES[sectorIndex];
}

export function getSectorNumber(waveNumber: number): number {
  return Math.floor((waveNumber - 1) / 5) + 1;
}
