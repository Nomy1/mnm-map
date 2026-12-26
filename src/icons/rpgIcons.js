import { EXTRA_ICONS } from './extraIcons.js';

export const ICON_CATEGORIES = [
  { id: 'terrain', label: 'Terrain' },
  { id: 'harvesting', label: 'Harvesting' },
  { id: 'npc', label: 'NPC' },
  { id: 'crafting', label: 'Crafting' },
  { id: 'dungeon', label: 'Dungeon' },
  { id: 'encounters', label: 'Quests & Foes' },
];

/**
 * 32 custom cartographic RPG icons on a 32x32 viewBox.
 * Uses stroke="currentColor" and soft currentColor tint fills so icons adapt
 * seamlessly across Parchment, Modern Vector, and Tabletop Grid themes.
 */
export const RPG_ICONS = [
  // Terrain & settlements
  {
    id: 'tower',
    name: 'Watchtower',
    category: 'terrain',
    svg: `
      <path d="M11 26l1.5-15h7L21 26z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M9.5 11V7h3v2h2V7h3v2h2V7h3v4z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M14.5 16h3v3.5h-3zM8 26h16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    `,
  },
  {
    id: 'ruins',
    name: 'Ancient Ruins',
    category: 'terrain',
    svg: `
      <path d="M5 26h22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M8 26V12l3-2v16M15 26V15l3 2v9M22 26V9l3 2v15" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M7 11l6-3.5M19 8.5l7 2.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
    `,
  },
  {
    id: 'tavern',
    name: 'Tavern / Inn',
    category: 'terrain',
    svg: `
      <path d="M8 10h12v13a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M20 13h3.5a2.5 2.5 0 0 1 0 5H20" stroke="currentColor" stroke-width="1.8" fill="none"/>
      <path d="M7 10c0-2.5 2-3.5 4-3 1-1.8 4-1.8 5 0 2-.5 4 .5 4 3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="currentColor" fill-opacity="0.1"/>
      <path d="M12 14v8M16 14v8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'camp',
    name: 'Campfire',
    category: 'terrain',
    svg: `
      <path d="M16 5c2.5 3.5 5.5 6.2 5.5 10.2a5.5 5.5 0 0 1-11 0c0-2.4 1.3-4.6 2.5-6.2.3 1.8 1.5 2.6 2.2 2.4-.5-2.2-.3-4.6.8-6.4z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M7 23l18 4M25 23L7 27" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'ship',
    name: 'Port / Ship',
    category: 'terrain',
    svg: `
      <path d="M15 6v14M15 7l9 6-9 4z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M6 20h20l-3 5H9z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M4 27c2.5-1.2 5.5 1.2 8 0s5.5 1.2 8 0 5.5 1.2 8 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    `,
  },
  {
    id: 'temple',
    name: 'Temple / Shrine',
    category: 'terrain',
    svg: `
      <path d="M5 12l11-6 11 6z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M8 12v11M13.5 12v11M18.5 12v11M24 12v11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M4 26h24M6 23h20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },

  // More terrain
  {
    id: 'cave',
    name: 'Cave / Dungeon',
    category: 'terrain',
    svg: `
      <path d="M4 25c1-11 5.5-17 12-17s11 6 12 17z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M10.5 25c.6-6.2 2.6-9.5 5.5-9.5s4.9 3.3 5.5 9.5z" fill="currentColor" fill-opacity="0.55" stroke="currentColor" stroke-width="1.6"/>
      <path d="M3 25h26" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },
  {
    id: 'lake',
    name: 'Spring / Lake',
    category: 'terrain',
    svg: `
      <ellipse cx="16" cy="18" rx="12" ry="7" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/>
      <path d="M9 17c2-1.2 4 1.2 6 0s4 1.2 6 0M11 21c1.8-.9 3.2.9 5 0s3.2.9 5 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    `,
  },
  {
    id: 'signpost',
    name: 'Crossroads',
    category: 'terrain',
    svg: `
      <path d="M16 5v22M11 27h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M8 9h14l3 2.5-3 2.5H8z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M24 16H10l-3 2.5 3 2.5h14z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    `,
  },

  // Dungeon (8)
  {
    id: 'locked-door',
    name: 'Locked Gate',
    category: 'dungeon',
    svg: `
      <rect x="8" y="14" width="16" height="12" rx="2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/>
      <path d="M11.5 14v-3.5a4.5 4.5 0 0 1 9 0V14" stroke="currentColor" stroke-width="1.8" fill="none"/>
      <circle cx="16" cy="19.5" r="1.7" fill="currentColor"/>
      <path d="M16 21v2.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
    `,
  },
  {
    id: 'stairs',
    name: 'Stairs',
    category: 'dungeon',
    svg: `
      <path d="M6 25h20V7h-5v4.5h-5V16h-5v4.5H6z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M8 15l7-7m0 0h-4m4 0v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    `,
  },
  {
    id: 'chest',
    name: 'Treasure Chest',
    category: 'dungeon',
    svg: `
      <path d="M5 13a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v12H5z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M5 16h22M11 10v15M21 10v15" stroke="currentColor" stroke-width="1.6"/>
      <rect x="14" y="14.5" width="4" height="4" rx="0.8" fill="currentColor"/>
    `,
  },
  {
    id: 'trap',
    name: 'Trap / Hazard',
    category: 'dungeon',
    svg: `
      <path d="M16 5L4 25h24z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M16 12v6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
      <circle cx="16" cy="21.5" r="1.4" fill="currentColor"/>
    `,
  },
  {
    id: 'secret',
    name: 'Secret Passage',
    category: 'dungeon',
    svg: `
      <rect x="6" y="6" width="20" height="20" rx="3" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.7" stroke-dasharray="3.2 2.4"/>
      <path d="M19.5 11.5c-.8-1.2-2.2-1.8-3.8-1.8-2.2 0-3.7 1.1-3.7 2.7 0 1.7 1.3 2.4 3.7 2.9 2.5.5 4 1.3 4 3.2 0 1.9-1.7 3.2-4.1 3.2-1.9 0-3.5-.7-4.4-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>
    `,
  },
  {
    id: 'altar',
    name: 'Altar / Obelisk',
    category: 'dungeon',
    svg: `
      <path d="M16 5l4 5v12h-8V10z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M8 22h16v4H8zM16 11v6M13.5 14h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="currentColor" fill-opacity="0.12"/>
    `,
  },

  // Encounters & Quests (8)
  {
    id: 'dragon',
    name: 'Dragon / Monster',
    category: 'encounters',
    svg: `
      <path d="M6 22c1-5 4-8 8-9l-3-5 6 2 3-4 1 5c4 1 6 5 5 10l-4-2-2 5-3-4-4 4-2-4z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="19" cy="14" r="1.2" fill="currentColor"/>
    `,
  },
  {
    id: 'skull',
    name: 'Boss / Danger',
    category: 'encounters',
    svg: `
      <path d="M8 15a8 8 0 1 1 16 0c0 3.2-1.5 5.4-3.5 6.6V25h-9v-3.4C9.5 20.4 8 18.2 8 15z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="12.8" cy="15.5" r="2" fill="currentColor"/>
      <circle cx="19.2" cy="15.5" r="2" fill="currentColor"/>
      <path d="M14 25v-3M16 25v-3M18 25v-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'npc',
    name: 'NPC / Merchant',
    category: 'encounters',
    svg: `
      <circle cx="16" cy="10.5" r="4" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/>
      <path d="M8 26c.8-5.2 3.8-8 8-8s7.2 2.8 8 8z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    `,
  },
  {
    id: 'quest',
    name: 'Quest Marker',
    category: 'encounters',
    svg: `
      <path d="M16 4l10 12-10 12L6 16z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M16 10v7" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>
      <circle cx="16" cy="21" r="1.5" fill="currentColor"/>
    `,
  },
  {
    id: 'banner',
    name: 'Faction Banner',
    category: 'encounters',
    svg: `
      <path d="M9 5v22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M9 6h15l-3.5 5 3.5 5H9z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    `,
  },
  {
    id: 'portal',
    name: 'Arcane Portal',
    category: 'encounters',
    svg: `
      <ellipse cx="16" cy="16" rx="8.5" ry="11" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/>
      <path d="M16 9c3 0 5 2.5 5 5.5s-2 5.5-5 5.5-4.5-2-4.5-4.5 1.8-4 4-4 3 1.3 3 3-1.2 2.5-2.5 2.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    `,
  },
  {
    id: 'battle',
    name: 'Battle / Skirmish',
    category: 'encounters',
    svg: `
      <path d="M7 7l18 18M25 7L7 25" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M11 21l-4 4M21 21l4 4M9 17l4 4M23 17l-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },
];

RPG_ICONS.push(...EXTRA_ICONS);

export const RPG_ICON_MAP = Object.fromEntries(RPG_ICONS.map((icon) => [icon.id, icon]));

export function getRpgIcon(id) {
  return RPG_ICON_MAP[id] || RPG_ICONS[0];
}
