export interface UpgradeDefinition {
  id: string;
  name: string;
  description: string;
  maxLevel: number;
  costs: number[];
  effects: number[];
}

export const BATTERY_UPGRADES: UpgradeDefinition[] = [
  {
    id: 'reload_speed',
    name: 'Reload Speed',
    description: 'Reduces cooldown between shots',
    maxLevel: 5,
    costs: [200, 500, 1000, 2000, 4000],
    effects: [0.22, 0.18, 0.15, 0.12, 0.08],
  },
  {
    id: 'blast_radius',
    name: 'Blast Radius',
    description: 'Increases explosion size of counter missiles',
    maxLevel: 5,
    costs: [300, 600, 1200, 2500, 5000],
    effects: [1.1, 1.2, 1.35, 1.5, 1.75],
  },
  {
    id: 'ammo_capacity',
    name: 'Ammo Capacity',
    description: 'Increases maximum ammo per battery',
    maxLevel: 5,
    costs: [250, 500, 1000, 2000, 4000],
    effects: [12, 14, 16, 20, 25],
  },
  {
    id: 'auto_repair',
    name: 'Auto Repair',
    description: 'Automatically repairs destroyed batteries after N waves',
    maxLevel: 3,
    costs: [500, 1500, 4000],
    effects: [5, 3, 2],
  },
];

export const CITY_UPGRADES: UpgradeDefinition[] = [
  {
    id: 'shield_generator',
    name: 'Shield Generator',
    description: 'Surviving cities gain a shield that absorbs one hit',
    maxLevel: 3,
    costs: [400, 1200, 3000],
    effects: [1, 1, 1],
  },
  {
    id: 'reconstruction',
    name: 'Reconstruction',
    description: 'Rebuild one destroyed city every N waves',
    maxLevel: 3,
    costs: [600, 1500, 4000],
    effects: [6, 4, 3],
  },
];

export const ALL_UPGRADES: UpgradeDefinition[] = [...BATTERY_UPGRADES, ...CITY_UPGRADES];

export function getUpgradeById(id: string): UpgradeDefinition | undefined {
  return ALL_UPGRADES.find((u) => u.id === id);
}
