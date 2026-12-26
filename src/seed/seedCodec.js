import { packUtf8, unpackUtf8 } from './compression.js';
import { normalizeMapData, createId, DEFAULT_GRID_SIZE } from '../state/mapSchema.js';

export const SEED_PREFIX = 'MNM1-';

const STYLE_TO_CODE = { parchment: 0, modern: 1, tabletop: 2 };
const CODE_TO_STYLE = ['parchment', 'modern', 'tabletop'];

const GRID_TO_CODE = { none: 0, square: 1, hex: 2 };
const CODE_TO_GRID = ['none', 'square', 'hex'];

const STROKE_TO_CODE = { solid: 0, dashed: 1, dotted: 2 };
const CODE_TO_STROKE = ['solid', 'dashed', 'dotted'];

const ARROW_TO_CODE = { none: 0, end: 1, both: 2 };
const CODE_TO_ARROW = ['none', 'end', 'both'];

const FILL_TO_CODE = { none: 0, tint: 1, solid: 2 };
const CODE_TO_FILL = ['none', 'tint', 'solid'];

const VARIANT_TO_CODE = { label: 0, region: 1, note: 2 };
const CODE_TO_VARIANT = ['label', 'region', 'note'];

function r(n) {
  return Math.round(Number(n) * 10) / 10;
}

function compactElement(el) {
  switch (el.type) {
    case 'icon': {
      const o = { t: 'i', k: el.icon, x: r(el.x), y: r(el.y) };
      if (el.size !== 40) o.z = r(el.size);
      if (el.color && el.color !== 'ink') o.c = el.color;
      if (el.label) o.l = el.label;
      if (el.note) o.n = el.note;
      if (el.session) o.s = el.session;
      return o;
    }
    case 'waypoint': {
      const o = { t: 'w', x: r(el.x), y: r(el.y), o: el.order };
      if (el.color && el.color !== 'crimson') o.c = el.color;
      if (el.label) o.l = el.label;
      if (el.note) o.n = el.note;
      if (el.session) o.s = el.session;
      return o;
    }
    case 'text': {
      const o = { t: 't', x: r(el.x), y: r(el.y), v: el.text };
      if (el.fontSize !== 18) o.z = r(el.fontSize);
      if (el.color && el.color !== 'ink') o.c = el.color;
      if (el.variant && el.variant !== 'label') o.r = VARIANT_TO_CODE[el.variant] ?? 0;
      if (el.note) o.n = el.note;
      return o;
    }
    case 'line': {
      const o = { t: 'l', a: [r(el.x1), r(el.y1), r(el.x2), r(el.y2)] };
      if (el.color && el.color !== 'ink') o.c = el.color;
      if (el.strokeWidth !== 2.5) o.w = r(el.strokeWidth);
      if (el.strokeStyle !== 'solid') o.d = STROKE_TO_CODE[el.strokeStyle] ?? 0;
      if (el.arrow !== 'none') o.h = ARROW_TO_CODE[el.arrow] ?? 0;
      if (el.label) o.l = el.label;
      if (el.note) o.n = el.note;
      return o;
    }
    case 'curve': {
      const o = { t: 'q', a: [r(el.x1), r(el.y1), r(el.cx), r(el.cy), r(el.x2), r(el.y2)] };
      if (el.color && el.color !== 'water') o.c = el.color;
      if (el.strokeWidth !== 3) o.w = r(el.strokeWidth);
      if (el.strokeStyle !== 'solid') o.d = STROKE_TO_CODE[el.strokeStyle] ?? 0;
      if (el.arrow !== 'none') o.h = ARROW_TO_CODE[el.arrow] ?? 0;
      if (el.label) o.l = el.label;
      if (el.note) o.n = el.note;
      return o;
    }
    case 'path': {
      const flat = [];
      for (const pt of el.points) {
        flat.push(r(pt[0]), r(pt[1]));
      }
      const o = { t: 'p', p: flat };
      if (el.color && el.color !== 'ink') o.c = el.color;
      if (el.strokeWidth !== 2.5) o.w = r(el.strokeWidth);
      if (el.strokeStyle !== 'solid') o.d = STROKE_TO_CODE[el.strokeStyle] ?? 0;
      if (el.closed) o.x = 1;
      if (el.label) o.l = el.label;
      if (el.note) o.n = el.note;
      return o;
    }
    case 'shape': {
      const o = { t: 's', k: el.shape, a: [r(el.x), r(el.y), r(el.w), r(el.h)] };
      if (el.color && el.color !== 'ink') o.c = el.color;
      if (el.fill !== 'tint') o.f = FILL_TO_CODE[el.fill] ?? 1;
      if (el.strokeWidth !== 2.2) o.w = r(el.strokeWidth);
      if (el.strokeStyle !== 'solid') o.d = STROKE_TO_CODE[el.strokeStyle] ?? 0;
      if (el.label) o.l = el.label;
      if (el.note) o.n = el.note;
      return o;
    }
    default:
      return null;
  }
}

function expandElement(o, idx) {
  if (!o || typeof o !== 'object') return null;
  const id = createId(`m${idx}`);

  switch (o.t) {
    case 'i':
      return {
        id,
        type: 'icon',
        icon: o.k || 'tavern',
        x: o.x ?? 0,
        y: o.y ?? 0,
        size: o.z ?? 40,
        color: o.c || 'ink',
        label: o.l || '',
        note: o.n || '',
        session: o.s || '',
      };
    case 'w':
      return {
        id,
        type: 'waypoint',
        x: o.x ?? 0,
        y: o.y ?? 0,
        order: o.o ?? 1,
        color: o.c || 'crimson',
        label: o.l || '',
        note: o.n || '',
        session: o.s || '',
      };
    case 't':
      return {
        id,
        type: 'text',
        x: o.x ?? 0,
        y: o.y ?? 0,
        text: o.v || 'Label',
        fontSize: o.z ?? 18,
        color: o.c || 'ink',
        variant: CODE_TO_VARIANT[o.r] || 'label',
        note: o.n || '',
      };
    case 'l': {
      const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = Array.isArray(o.a) ? o.a : [];
      return {
        id,
        type: 'line',
        x1,
        y1,
        x2,
        y2,
        color: o.c || 'ink',
        strokeWidth: o.w ?? 2.5,
        strokeStyle: CODE_TO_STROKE[o.d] || 'solid',
        arrow: CODE_TO_ARROW[o.h] || 'none',
        label: o.l || '',
        note: o.n || '',
      };
    }
    case 'q': {
      const [x1 = 0, y1 = 0, cx = 0, cy = 0, x2 = 0, y2 = 0] = Array.isArray(o.a) ? o.a : [];
      return {
        id,
        type: 'curve',
        x1,
        y1,
        cx,
        cy,
        x2,
        y2,
        color: o.c || 'water',
        strokeWidth: o.w ?? 3,
        strokeStyle: CODE_TO_STROKE[o.d] || 'solid',
        arrow: CODE_TO_ARROW[o.h] || 'none',
        label: o.l || '',
        note: o.n || '',
      };
    }
    case 'p': {
      const pts = [];
      if (Array.isArray(o.p)) {
        for (let i = 0; i + 1 < o.p.length; i += 2) {
          pts.push([o.p[i], o.p[i + 1]]);
        }
      }
      return {
        id,
        type: 'path',
        points: pts,
        color: o.c || 'ink',
        strokeWidth: o.w ?? 2.5,
        strokeStyle: CODE_TO_STROKE[o.d] || 'solid',
        closed: Boolean(o.x),
        label: o.l || '',
        note: o.n || '',
      };
    }
    case 's': {
      const [x = 0, y = 0, w = 80, h = 60] = Array.isArray(o.a) ? o.a : [];
      return {
        id,
        type: 'shape',
        shape: o.k || 'rect',
        x,
        y,
        w,
        h,
        color: o.c || 'ink',
        fill: CODE_TO_FILL[o.f] || 'tint',
        strokeWidth: o.w ?? 2.2,
        strokeStyle: CODE_TO_STROKE[o.d] || 'solid',
        label: o.l || '',
        note: o.n || '',
      };
    }
    default:
      return null;
  }
}

/**
 * Encodes a map object into a portable self-contained MNM1-... seed key.
 */
export function encodeMapSeed(mapData) {
  const clean = normalizeMapData(mapData);
  const compact = {
    n: clean.title,
    e: clean.elements.map(compactElement).filter(Boolean),
  };
  if (clean.subtitle) compact.u = clean.subtitle;
  if (clean.style !== 'parchment') compact.s = STYLE_TO_CODE[clean.style] ?? 0;
  if (clean.grid !== 'none') compact.g = GRID_TO_CODE[clean.grid] ?? 0;
  if (clean.gridSize !== DEFAULT_GRID_SIZE) compact.z = clean.gridSize;
  if (!clean.showTrail) compact.r = 0;

  const json = JSON.stringify(compact);
  return SEED_PREFIX + packUtf8(json);
}

/**
 * Decodes an MNM1-... seed key (or full share URL containing #seed= or ?seed=) back into map data.
 */
export function decodeMapSeed(input) {
  if (typeof input !== 'string' || !input.trim()) {
    throw new Error('Paste a seed key starting with MNM1- to recreate a map.');
  }

  let seedText = input.trim();

  // Also accept full shareable links pasted directly into the seed box
  const urlMatch = seedText.match(/[?#&]seed=([A-Za-z0-9_-]+)/);
  if (urlMatch) {
    seedText = decodeURIComponent(urlMatch[1]);
  }

  seedText = seedText.replace(/\s+/g, '');

  if (!seedText.startsWith(SEED_PREFIX)) {
    throw new Error('Invalid seed key format — keys must begin with "MNM1-".');
  }

  const body = seedText.slice(SEED_PREFIX.length);
  if (!body) {
    throw new Error('Seed key body is empty.');
  }

  const json = unpackUtf8(body);
  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('Seed key payload could not be parsed as map data.');
  }

  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.e)) {
    throw new Error('Seed key is missing map elements.');
  }

  return normalizeMapData({
    title: parsed.n || 'Untitled Realm',
    subtitle: parsed.u || '',
    style: CODE_TO_STYLE[parsed.s ?? 0] || 'parchment',
    grid: CODE_TO_GRID[parsed.g ?? 0] || 'none',
    gridSize: parsed.z ?? DEFAULT_GRID_SIZE,
    showTrail: parsed.r !== 0,
    elements: parsed.e.map(expandElement).filter(Boolean),
  });
}

export function extractSeedFromLocation(loc) {
  if (!loc) return null;
  const hash = loc.hash || '';
  const hashMatch = hash.match(/seed=([A-Za-z0-9_-]+)/);
  if (hashMatch) return decodeURIComponent(hashMatch[1]);
  const search = loc.search || '';
  const searchMatch = search.match(/[?&]seed=([A-Za-z0-9_-]+)/);
  if (searchMatch) return decodeURIComponent(searchMatch[1]);
  return null;
}
