// Additional RPG icons on a 32x32 viewBox. Like the core set they use
// currentColor so they follow the active ink color and map style.

const S = 'stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';

// ---------- Harvesting: Mining ----------
function ore(id, name, decor) {
  return {
    id,
    name,
    category: 'harvesting',
    sub: 'Mining',
    svg: `
      <path d="M4 25l3-9 5-5 6 2 5-1 5 6 1 7z" fill="currentColor" fill-opacity="0.16" ${S} stroke-width="1.8"/>
      <path d="M12 11l2 7-7-2M18 13l-4 5 5 7M23 12l-4 1" fill="none" ${S} stroke-width="1.2" opacity="0.55"/>
      ${decor}
    `,
  };
}

const MINING = [
  ore(
    'ore-copper',
    'Copper',
    `<circle cx="11" cy="21" r="2.2" fill="currentColor"/><circle cx="19" cy="20" r="2.6" fill="currentColor"/><circle cx="24" cy="23" r="1.6" fill="currentColor"/>`
  ),
  ore(
    'ore-iron',
    'Iron',
    `<path d="M9 22l3-3 3 3-3 3zM17 21l3.5-3.5 3.5 3.5-3.5 3.5z" fill="currentColor" fill-opacity="0.75" ${S} stroke-width="1.2"/>`
  ),
  ore(
    'ore-tin',
    'Tin',
    `<path d="M8 22h7l1.5 3H9.5zM17 19.5h7l1.5 3H18.5z" fill="currentColor" fill-opacity="0.35" ${S} stroke-width="1.4"/>`
  ),
  ore(
    'ore-gold',
    'Gold',
    `<circle cx="11" cy="22" r="2.4" fill="currentColor" fill-opacity="0.8"/><circle cx="19" cy="21" r="3" fill="currentColor" fill-opacity="0.8"/>
     <path d="M24 6v6M21 9h6M8 8v4M6 10h4" fill="none" ${S} stroke-width="1.5"/>`
  ),
  ore(
    'ore-limestone',
    'Limestone',
    `<path d="M7 23h18M9 20h14M12 17h9" fill="none" ${S} stroke-width="1.5"/><path d="M15 17v3M19 20v3M11 20v3" fill="none" ${S} stroke-width="1.3"/>`
  ),
];

// ---------- Harvesting: Woodcutting ----------
const WOODCUTTING = [
  {
    id: 'wood',
    name: 'Wood',
    category: 'harvesting',
    sub: 'Woodcutting',
    svg: `
      <ellipse cx="10" cy="22" rx="4.5" ry="4.5" fill="currentColor" fill-opacity="0.18" ${S} stroke-width="1.7"/>
      <ellipse cx="22" cy="22" rx="4.5" ry="4.5" fill="currentColor" fill-opacity="0.18" ${S} stroke-width="1.7"/>
      <ellipse cx="16" cy="13" rx="4.5" ry="4.5" fill="currentColor" fill-opacity="0.18" ${S} stroke-width="1.7"/>
      <circle cx="10" cy="22" r="1.6" fill="none" ${S} stroke-width="1.2"/>
      <circle cx="22" cy="22" r="1.6" fill="none" ${S} stroke-width="1.2"/>
      <circle cx="16" cy="13" r="1.6" fill="none" ${S} stroke-width="1.2"/>
    `,
  },
  {
    id: 'fine-wood',
    name: 'Fine Wood',
    category: 'harvesting',
    sub: 'Woodcutting',
    svg: `
      <path d="M6 20c0-4 4-7 10-7s10 3 10 7-4 6-10 6-10-2-10-6z" fill="currentColor" fill-opacity="0.18" ${S} stroke-width="1.8"/>
      <ellipse cx="16" cy="20" rx="5.5" ry="3.3" fill="none" ${S} stroke-width="1.3"/>
      <ellipse cx="16" cy="20" rx="2.2" ry="1.3" fill="none" ${S} stroke-width="1.2"/>
      <path d="M16 3l1.6 3.6 3.6 1.6-3.6 1.6L16 13.4l-1.6-3.6-3.6-1.6 3.6-1.6z" fill="currentColor" fill-opacity="0.45" ${S} stroke-width="1.2"/>
    `,
  },
  {
    id: 'shroom',
    name: 'Shroom',
    category: 'harvesting',
    sub: 'Woodcutting',
    svg: `
      <path d="M5 16c0-6 5-10 11-10s11 4 11 10z" fill="currentColor" fill-opacity="0.2" ${S} stroke-width="1.8"/>
      <path d="M12 16v6c0 3 1.5 5 4 5s4-2 4-5v-6" fill="currentColor" fill-opacity="0.1" ${S} stroke-width="1.8"/>
      <circle cx="11" cy="12" r="1.6" fill="currentColor"/><circle cx="17" cy="10" r="1.8" fill="currentColor"/><circle cx="22" cy="13" r="1.4" fill="currentColor"/>
    `,
  },
];

// ---------- Harvesting: Herbalism ----------
const HERBALISM = [
  {
    id: 'lionweed',
    name: 'Lionweed',
    category: 'harvesting',
    sub: 'Herbalism',
    svg: `
      <path d="M16 28V15" fill="none" ${S} stroke-width="1.8"/>
      <circle cx="16" cy="11" r="3" fill="currentColor" fill-opacity="0.35" ${S} stroke-width="1.5"/>
      <path d="M16 4v3M16 15v-1M9 11h3M20 11h3M11 6l2 2.2M21 6l-2 2.2M11 16l2-2.2M21 16l-2-2.2" fill="none" ${S} stroke-width="1.5"/>
      <path d="M16 26c-3-1-6-3-8-6 3 0 6 1 8 3M16 24c3-1 6-3 8-6-3 0-6 1-8 3" fill="currentColor" fill-opacity="0.18" ${S} stroke-width="1.5"/>
    `,
  },
  {
    id: 'shrubs',
    name: 'Shrubs',
    category: 'harvesting',
    sub: 'Herbalism',
    svg: `
      <path d="M4 25c-1-5 2-8 5-8 0-4 3-7 7-7s7 3 7 7c3 0 6 3 5 8z" fill="currentColor" fill-opacity="0.18" ${S} stroke-width="1.8"/>
      <path d="M10 25c0-3 1-5 3-6M17 25c0-3 0-6 2-8M22 25c0-2 1-3 2-4" fill="none" ${S} stroke-width="1.4"/>
      <circle cx="12" cy="15" r="1.2" fill="currentColor"/><circle cx="20" cy="14" r="1.2" fill="currentColor"/>
    `,
  },
];

// ---------- NPCs ----------
// Shared bust (head + shoulders) on the left with a role glyph at lower right.
function npc(id, name, glyph, hood = false) {
  const head = hood
    ? `<path d="M7 12a6 6 0 0 1 12 0v3H7z" fill="currentColor" fill-opacity="0.3" ${S} stroke-width="1.7"/><circle cx="13" cy="13" r="3" fill="currentColor" fill-opacity="0.12" ${S} stroke-width="1.5"/>`
    : `<circle cx="13" cy="10" r="4.2" fill="currentColor" fill-opacity="0.18" ${S} stroke-width="1.8"/>`;
  return {
    id,
    name,
    category: 'npc',
    svg: `
      ${head}
      <path d="M3 27c.6-6 4-9.5 10-9.5S22.4 21 23 27z" fill="currentColor" fill-opacity="0.14" ${S} stroke-width="1.8"/>
      ${glyph}
    `,
  };
}

const NPCS = [
  npc(
    'npc-tanner',
    'Tanner',
    `<path d="M21 14l3 1 3-1 2.5 3-2 2.5 2 3-3 2.5-3-1-3 1-1.5-3 2-2.5-2-2z" fill="currentColor" fill-opacity="0.3" ${S} stroke-width="1.5"/>`
  ),
  npc(
    'npc-jeweler',
    'Jeweler',
    `<path d="M20 16h8l2.5 3.5L24 28l-6.5-8.5z" fill="currentColor" fill-opacity="0.3" ${S} stroke-width="1.5"/><path d="M17.5 19.5h13M22 16l2 3.5 2-3.5M24 19.5V28" fill="none" ${S} stroke-width="1.2"/>`
  ),
  npc(
    'npc-armor',
    'Armor',
    `<path d="M24 14l6 2v5c0 4-3 6.5-6 7.5-3-1-6-3.5-6-7.5v-5z" fill="currentColor" fill-opacity="0.3" ${S} stroke-width="1.6"/><path d="M24 17v9M20.5 20.5h7" fill="none" ${S} stroke-width="1.3"/>`
  ),
  npc(
    'npc-weapons',
    'Weapons',
    `<path d="M30 14l-9 11M30 14l-.5 5M30 14l-5 .8" fill="none" ${S} stroke-width="1.8"/><path d="M19 24l4 4" fill="none" ${S} stroke-width="2"/><path d="M19 14l9 11" fill="none" ${S} stroke-width="1.6" opacity="0.7"/>`
  ),
  npc(
    'npc-smithing',
    'Smithing',
    `<path d="M20 29l8-10" fill="none" ${S} stroke-width="2"/><path d="M23 15l7 5-2.5 2.5-7-5z" fill="currentColor" fill-opacity="0.45" ${S} stroke-width="1.6"/>`
  ),
  npc(
    'npc-herbalist',
    'Herbalist',
    `<path d="M20 28c0-8 4-12 11-13 0 7-4 12-11 13z" fill="currentColor" fill-opacity="0.3" ${S} stroke-width="1.6"/><path d="M20 28l7-8" fill="none" ${S} stroke-width="1.3"/>`,
  ),
  npc(
    'npc-shady-merchant',
    'Shady Merchant',
    `<path d="M22 16h6l-1.8 2.5c3 2 4 5 3 8.5h-10c-1-3.5 0-6.500 3-8.500z" fill="currentColor" fill-opacity="0.3" ${S} stroke-width="1.5"/><path d="M25 21v5M23.200 22.500h3.200M23.200 25h3.200" fill="none" ${S} stroke-width="1.2"/>`,
    true
  ),
  npc(
    'npc-woodcrafter',
    'Woodcrafter',
    `<path d="M20 17h8a3 5 0 0 1 0 10h-8a3 5 0 0 1 0-10z" fill="currentColor" fill-opacity="0.3" ${S} stroke-width="1.5"/><ellipse cx="28" cy="22" rx="1.4" ry="2.4" fill="none" ${S} stroke-width="1.1"/>`
  ),
  npc(
    'npc-fisherman',
    'Fisherman',
    `<path d="M18.500 22c3-4.500 8-4.500 11 0-3 4.500-8 4.500-11 0z" fill="currentColor" fill-opacity="0.3" ${S} stroke-width="1.6"/><path d="M29.500 22l2.500-3v6z" fill="currentColor" fill-opacity="0.5" ${S} stroke-width="1.2"/><circle cx="22" cy="21" r="0.9" fill="currentColor"/>`
  ),
  npc(
    'npc-tailor',
    'Tailor',
    `<path d="M20 15l10 13M30 15L20 28" fill="none" ${S} stroke-width="1.8"/><circle cx="21" cy="28" r="2" fill="none" ${S} stroke-width="1.5"/><circle cx="29" cy="28" r="2" fill="none" ${S} stroke-width="1.5"/>`
  ),
  npc(
    'npc-leatherworker',
    'Leatherworker',
    `<path d="M21 14h6v9l4 2v4H20z" fill="currentColor" fill-opacity="0.3" ${S} stroke-width="1.6"/><path d="M21 18h6" fill="none" ${S} stroke-width="1.2"/>`
  ),
  npc(
    'npc-guard',
    'Guard',
    `<path d="M26 13v16" fill="none" ${S} stroke-width="1.8"/><path d="M26 11l-3 5h6z" fill="currentColor" fill-opacity="0.5" ${S} stroke-width="1.4"/>`
  ),
];

// ---------- Crafting stations ----------
function craft(id, name, svg) {
  return { id, name, category: 'crafting', svg };
}

const CRAFTING = [
  craft(
    'craft-anvil',
    'Anvil',
    `<path d="M4 12h18c2 0 4 1 6 3-2 2-4 3-6 3h-3v3h3v4H9v-4h3v-3H9c-3 0-5-3-5-6z" fill="currentColor" fill-opacity="0.2" ${S} stroke-width="1.8"/><path d="M7 12v1" ${S}/>`
  ),
  craft(
    'craft-cauldron',
    'Cauldron',
    `<path d="M6 13h20v5a10 8 0 0 1-20 0z" fill="currentColor" fill-opacity="0.2" ${S} stroke-width="1.8"/><path d="M4 13h24M9 26l-2 3M23 26l2 3" fill="none" ${S} stroke-width="1.8"/><path d="M12 9c-1-2 1-3 0-5M17 9c-1-2 1-3 0-5M22 9c-1-2 1-3 0-5" fill="none" ${S} stroke-width="1.4"/>`
  ),
  craft(
    'craft-tanning',
    'Tanning Station',
    `<path d="M5 5v23M27 5v23M5 6h22" fill="none" ${S} stroke-width="1.8"/><path d="M9 9l7 1 7-1 2 5-2 4 2 5-5 2-4-1-4 1-5-2 2-5-2-4z" fill="currentColor" fill-opacity="0.25" ${S} stroke-width="1.5"/><path d="M5 12l4 0M27 12l-4 0M5 22h4M27 22h-4" fill="none" ${S} stroke-width="1.2"/>`
  ),
  craft(
    'craft-tailor',
    'Tailor Station',
    `<path d="M12 5h8l-1 3c3 2 4 5 4 9H9c0-4 1-7 4-9z" fill="currentColor" fill-opacity="0.22" ${S} stroke-width="1.7"/><path d="M16 17v11M10 28h12" fill="none" ${S} stroke-width="1.8"/><path d="M16 8v3" fill="none" ${S} stroke-width="1.2"/>`
  ),
  craft(
    'craft-smelting',
    'Smelting Station',
    `<path d="M6 28V13l10-5 10 5v15z" fill="currentColor" fill-opacity="0.18" ${S} stroke-width="1.8"/><path d="M22 10V4h4v8" fill="none" ${S} stroke-width="1.7"/><path d="M11 28v-7a5 5 0 0 1 10 0v7" fill="currentColor" fill-opacity="0.5" ${S} stroke-width="1.6"/><path d="M16 27c-2-1-2-3 0-5 2 2 2 4 0 5z" fill="none" ${S} stroke-width="1.3" stroke="#fff" stroke-opacity="0.7"/>`
  ),
  craft(
    'craft-kitchen',
    'Kitchen',
    `<ellipse cx="14" cy="19" rx="9" ry="5" fill="currentColor" fill-opacity="0.2" ${S} stroke-width="1.8"/><path d="M23 18l7-4" fill="none" ${S} stroke-width="2.2"/><path d="M9 11c-1-2 1-3 0-5M14 11c-1-2 1-3 0-5M19 11c-1-2 1-3 0-5" fill="none" ${S} stroke-width="1.4"/><path d="M6 24h16" fill="none" ${S} stroke-width="1.4"/>`
  ),
];

export const EXTRA_ICONS = [...MINING, ...WOODCUTTING, ...HERBALISM, ...NPCS, ...CRAFTING];
