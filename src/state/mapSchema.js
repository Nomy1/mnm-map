export const MAP_STYLES = Object.freeze({
  parchment: {
    id: 'parchment',
    name: 'Parchment & Ink',
    shortName: 'Parchment',
    description: 'Warm aged vellum with iron-gall ink and classic cartography',
  },
  modern: {
    id: 'modern',
    name: 'Modern Vector',
    shortName: 'Modern',
    description: 'Clean studio vector canvas with crisp geometry',
  },
  tabletop: {
    id: 'tabletop',
    name: 'Tabletop Grid',
    shortName: 'Tabletop',
    description: 'Tactile RPG graph-paper notebook with drafting pen ink',
  },
});

export const GRID_MODES = ['none', 'square'];
export const DEFAULT_GRID_SIZE = 48;
export const MIN_GRID_SIZE = 16;
export const MAX_GRID_SIZE = 200;

export function clampGridSize(v) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return DEFAULT_GRID_SIZE;
  return Math.min(MAX_GRID_SIZE, Math.max(MIN_GRID_SIZE, n));
}

export const PALETTE_KEYS = ['ink', 'crimson', 'water', 'forest', 'gold', 'earth', 'slate'];

export const PALETTE_LABELS = {
  ink: 'Ink',
  crimson: 'Crimson',
  water: 'River Blue',
  forest: 'Forest',
  gold: 'Gold',
  earth: 'Umber',
  slate: 'Slate',
};

export const THEME_PALETTES = {
  parchment: {
    ink: '#2d1e12',
    crimson: '#9b2924',
    water: '#2b5876',
    forest: '#2d5a34',
    gold: '#a6741e',
    earth: '#7c4d2b',
    slate: '#565047',
  },
  modern: {
    ink: '#1a202c',
    crimson: '#c53030',
    water: '#2563eb',
    forest: '#15803d',
    gold: '#b45309',
    earth: '#7c4a21',
    slate: '#64748b',
  },
  tabletop: {
    ink: '#152d47',
    crimson: '#b52b2b',
    water: '#1d6fa5',
    forest: '#1c6b48',
    gold: '#b27514',
    earth: '#6e472b',
    slate: '#4b6580',
  },
};

export function resolveColor(colorKey, style = 'parchment') {
  const palette = THEME_PALETTES[style] || THEME_PALETTES.parchment;
  if (palette[colorKey]) return palette[colorKey];
  if (typeof colorKey === 'string' && /^#[0-9a-fA-F]{6}$/.test(colorKey)) {
    return colorKey;
  }
  return palette.ink;
}

export function createId(prefix = 'el') {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}

export function createBlankMap(style = 'parchment') {
  return {
    title: 'Untitled Realm',
    subtitle: 'Campaign Notes',
    style: MAP_STYLES[style] ? style : 'parchment',
    grid: style === 'tabletop' ? 'square' : 'none',
    gridSize: DEFAULT_GRID_SIZE,
    showTrail: true,
    elements: [],
  };
}

export function createSampleMap() {
  return {
    title: 'The Shattered Coast',
    subtitle: 'Party Journey · Sessions 1–4',
    style: 'parchment',
    grid: 'none',
    gridSize: DEFAULT_GRID_SIZE,
    showTrail: true,
    elements: [
      {
        id: 'el_reg1',
        type: 'shape',
        shape: 'ellipse',
        x: 560,
        y: -140,
        w: 220,
        h: 130,
        color: 'water',
        fill: 'tint',
        strokeWidth: 2,
        strokeStyle: 'solid',
        label: 'Mirror Mere',
        note: 'Still alpine lake reflecting stars even at noon. The drowned bell tower lies beneath the eastern shelf.',
      },
      {
        id: 'el_riv1',
        type: 'curve',
        x1: 590,
        y1: -20,
        cx: 415,
        cy: 175,
        x2: 145,
        y2: 265,
        color: 'water',
        strokeWidth: 4.5,
        strokeStyle: 'solid',
        arrow: 'none',
        label: 'Silverrun River',
        note: 'Fast snowmelt current. Ferrymen refuse crossings after dusk.',
      },
      {
        id: 'el_road1',
        type: 'curve',
        x1: -260,
        y1: 120,
        cx: -30,
        cy: 30,
        x2: 210,
        y2: 135,
        color: 'earth',
        strokeWidth: 2.5,
        strokeStyle: 'dashed',
        arrow: 'none',
        label: 'Old King’s Road',
        note: 'Cobbled imperial highway, mostly intact until the washed-out toll bridge.',
      },
      {
        id: 'el_mtn1',
        type: 'icon',
        icon: 'tower',
        x: 110,
        y: -155,
        size: 52,
        color: 'slate',
        label: 'Frostfang Watch',
        note: 'Mountain watchtower. Impassable in winter without dwarven pitons.',
        session: '',
      },
      {
        id: 'el_mtn2',
        type: 'icon',
        icon: 'camp',
        x: 205,
        y: -180,
        size: 46,
        color: 'slate',
        label: '',
        note: '',
        session: '',
      },
      {
        id: 'el_for1',
        type: 'icon',
        icon: 'wood',
        x: -115,
        y: -65,
        size: 46,
        color: 'forest',
        label: 'Briarwood',
        note: 'Dense silver-birch forest. Watch for lantern sprites off the main track.',
        session: 'Session 1',
      },
      {
        id: 'el_for2',
        type: 'icon',
        icon: 'wood',
        x: -45,
        y: -95,
        size: 40,
        color: 'forest',
        label: '',
        note: '',
        session: '',
      },
      {
        id: 'el_town',
        type: 'icon',
        icon: 'tavern',
        x: -285,
        y: 110,
        size: 46,
        color: 'ink',
        label: 'Oakhaven',
        note: 'Starting harbor village. Innkeeper Maren gave us the brass astrolabe and warned about red sails.',
        session: 'Session 1',
      },
      {
        id: 'el_bridge',
        type: 'icon',
        icon: 'locked-door',
        x: 245,
        y: 155,
        size: 40,
        color: 'earth',
        label: 'Toll Gate',
        note: 'Bandits demanded 40 silver; we parleyed with their captain, Vex, instead of fighting.',
        session: 'Session 2',
      },
      {
        id: 'el_ruins',
        type: 'icon',
        icon: 'ruins',
        x: 355,
        y: -78,
        size: 44,
        color: 'ink',
        label: 'Watch of Arin',
        note: 'Crumbling observatory. Found the third cipher stone hidden beneath the mosaic floor.',
        session: 'Session 3',
      },
      {
        id: 'el_cave',
        type: 'icon',
        icon: 'cave',
        x: 505,
        y: 215,
        size: 46,
        color: 'crimson',
        label: 'Cinder Vault',
        note: 'Sealed volcanic entrance — opens only when all three cipher stones are aligned.',
        session: 'Session 4',
      },
      {
        id: 'el_dragon',
        type: 'icon',
        icon: 'dragon',
        x: 645,
        y: 185,
        size: 44,
        color: 'crimson',
        label: 'Ashwing Lair',
        note: 'Rumored wyrm sleeping over the old mint. Bring cold iron and fire wards.',
        session: 'Session 4',
      },
      {
        id: 'el_title_sea',
        type: 'text',
        x: -180,
        y: 280,
        text: 'THE SHATTERED BAY',
        fontSize: 20,
        color: 'water',
        variant: 'region',
        note: 'Treacherous reefs along the southern shoals.',
      },
      {
        id: 'el_wp1',
        type: 'waypoint',
        x: -200,
        y: 178,
        order: 1,
        color: 'crimson',
        label: 'Departed Oakhaven',
        session: 'Session 1',
        note: 'Met the blind cartographer at The Copper Lantern. Accepted the contract to recover the Sunken Astrolabe.',
      },
      {
        id: 'el_wp2',
        type: 'waypoint',
        x: -35,
        y: 35,
        order: 2,
        color: 'crimson',
        label: 'Ambush in Briarwood',
        session: 'Session 2',
        note: 'Tracked wolf-masked scouts to a hollow oak. Recovered a coded letter signed with a silver crescent.',
      },
      {
        id: 'el_wp3',
        type: 'waypoint',
        x: 315,
        y: 32,
        order: 3,
        color: 'crimson',
        label: 'Cipher at Arin Watch',
        session: 'Session 3',
        note: 'Solved the sundial riddle at midnight. The starlight pointed straight toward the Cinder Vault.',
      },
      {
        id: 'el_wp4',
        type: 'waypoint',
        x: 470,
        y: 112,
        order: 4,
        color: 'gold',
        label: 'Camp Before the Vault',
        session: 'Session 4',
        note: 'Rested behind the basalt ridge. Party is at full strength — entering the Cinder Vault next session!',
      },
    ],
  };
}

export function normalizeMapData(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Map payload must be an object.');
  }

  const style = MAP_STYLES[raw.style] ? raw.style : 'parchment';
  // Hex grids were removed; old maps that used one fall back to the square grid.
  const grid = raw.grid === 'hex' ? 'square' : GRID_MODES.includes(raw.grid) ? raw.grid : 'none';
  const elements = Array.isArray(raw.elements) ? raw.elements.map(normalizeElement).filter(Boolean) : [];

  return {
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.slice(0, 80) : 'Untitled Realm',
    subtitle: typeof raw.subtitle === 'string' ? raw.subtitle.slice(0, 120) : '',
    style,
    grid,
    gridSize: clampGridSize(raw.gridSize ?? DEFAULT_GRID_SIZE),
    showTrail: raw.showTrail !== false,
    elements,
  };
}

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n * 10) / 10 : fallback;
}

function str(v, max = 600) {
  return typeof v === 'string' ? v.slice(0, max) : '';
}

function normalizeElement(el) {
  if (!el || typeof el !== 'object' || typeof el.type !== 'string') return null;
  const id = typeof el.id === 'string' && el.id ? el.id : createId(el.type);
  const color = typeof el.color === 'string' && el.color ? el.color : 'ink';

  switch (el.type) {
    case 'icon':
      return {
        id,
        type: 'icon',
        icon: str(el.icon, 40) || 'tavern',
        x: num(el.x),
        y: num(el.y),
        size: Math.min(96, Math.max(20, num(el.size, 40))),
        color,
        label: str(el.label, 80),
        note: str(el.note, 2000),
        session: str(el.session, 40),
      };
    case 'waypoint':
      return {
        id,
        type: 'waypoint',
        x: num(el.x),
        y: num(el.y),
        order: Math.max(1, Math.round(num(el.order, 1))),
        color: el.color || 'crimson',
        label: str(el.label, 80),
        note: str(el.note, 2000),
        session: str(el.session, 40),
      };
    case 'text':
      return {
        id,
        type: 'text',
        x: num(el.x),
        y: num(el.y),
        text: str(el.text, 200) || 'Label',
        fontSize: Math.min(56, Math.max(11, num(el.fontSize, 18))),
        color,
        variant: ['label', 'region', 'note'].includes(el.variant) ? el.variant : 'label',
        note: str(el.note, 2000),
      };
    case 'line':
      return {
        id,
        type: 'line',
        x1: num(el.x1),
        y1: num(el.y1),
        x2: num(el.x2),
        y2: num(el.y2),
        color,
        strokeWidth: Math.min(14, Math.max(1, num(el.strokeWidth, 2.5))),
        strokeStyle: ['solid', 'dashed', 'dotted'].includes(el.strokeStyle) ? el.strokeStyle : 'solid',
        arrow: ['none', 'end', 'both'].includes(el.arrow) ? el.arrow : 'none',
        label: str(el.label, 80),
        note: str(el.note, 2000),
      };
    case 'curve':
      return {
        id,
        type: 'curve',
        x1: num(el.x1),
        y1: num(el.y1),
        cx: num(el.cx),
        cy: num(el.cy),
        x2: num(el.x2),
        y2: num(el.y2),
        color,
        strokeWidth: Math.min(14, Math.max(1, num(el.strokeWidth, 3))),
        strokeStyle: ['solid', 'dashed', 'dotted'].includes(el.strokeStyle) ? el.strokeStyle : 'solid',
        arrow: ['none', 'end', 'both'].includes(el.arrow) ? el.arrow : 'none',
        label: str(el.label, 80),
        note: str(el.note, 2000),
      };
    case 'path': {
      const points = Array.isArray(el.points)
        ? el.points
            .filter((p) => Array.isArray(p) && p.length >= 2)
            .map((p) => [num(p[0]), num(p[1])])
        : [];
      if (points.length < 2) return null;
      return {
        id,
        type: 'path',
        points,
        color,
        strokeWidth: Math.min(14, Math.max(1, num(el.strokeWidth, 2.5))),
        strokeStyle: ['solid', 'dashed', 'dotted'].includes(el.strokeStyle) ? el.strokeStyle : 'solid',
        closed: Boolean(el.closed),
        label: str(el.label, 80),
        note: str(el.note, 2000),
      };
    }
    case 'shape':
      return {
        id,
        type: 'shape',
        shape: ['rect', 'ellipse', 'diamond', 'hex'].includes(el.shape) ? el.shape : 'rect',
        x: num(el.x),
        y: num(el.y),
        w: Math.max(12, num(el.w, 100)),
        h: Math.max(12, num(el.h, 70)),
        color,
        fill: ['none', 'tint', 'solid'].includes(el.fill) ? el.fill : 'tint',
        strokeWidth: Math.min(12, Math.max(1, num(el.strokeWidth, 2.2))),
        strokeStyle: ['solid', 'dashed'].includes(el.strokeStyle) ? el.strokeStyle : 'solid',
        label: str(el.label, 80),
        note: str(el.note, 2000),
      };
    default:
      return null;
  }
}
