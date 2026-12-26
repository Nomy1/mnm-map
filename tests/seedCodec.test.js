import test from 'node:test';
import assert from 'node:assert/strict';
import { createBlankMap, createSampleMap } from '../src/state/mapSchema.js';
import { encodeMapSeed, decodeMapSeed, SEED_PREFIX } from '../src/seed/seedCodec.js';
import { lzCompress, lzDecompress, packUtf8, unpackUtf8 } from '../src/seed/compression.js';

test('LZ77 compression round-trips UTF-8 text including RPG unicode & emoji', () => {
  const sample =
    'Valdör’s Keep — Session 12 🐉🔥\n'.repeat(18) +
    'Notes: Met the silver-eyed alchemist by the northern weir.';
  const raw = new TextEncoder().encode(sample);
  const compressed = lzCompress(raw);
  assert.ok(compressed.length < raw.length, 'Expected compression to shrink repeated payload');
  const restored = lzDecompress(compressed);
  assert.equal(new TextDecoder().decode(restored), sample);
});

test('packUtf8 / unpackUtf8 catches single-character corruption via CRC32', () => {
  const packed = packUtf8('{"title":"Elderglen","elements":[]}');
  const tampered =
    packed.slice(0, -2) + (packed.at(-2) === 'A' ? 'B' : 'A') + packed.slice(-1);
  assert.throws(() => unpackUtf8(tampered), /checksum|corrupt|invalid/i);
});

test('encodeMapSeed & decodeMapSeed round-trip full sample RPG map faithfully', () => {
  const original = createSampleMap();
  const seed = encodeMapSeed(original);

  assert.ok(seed.startsWith(SEED_PREFIX));
  assert.ok(seed.length < JSON.stringify(original).length, 'Seed should be shorter than raw JSON');

  const restored = decodeMapSeed(seed);
  assert.equal(restored.title, original.title);
  assert.equal(restored.subtitle, original.subtitle);
  assert.equal(restored.style, original.style);
  assert.equal(restored.grid, original.grid);
  assert.equal(restored.showTrail, original.showTrail);
  assert.equal(restored.elements.length, original.elements.length);

  for (let i = 0; i < original.elements.length; i++) {
    const a = { ...original.elements[i] };
    const b = { ...restored.elements[i] };
    delete a.id;
    delete b.id;
    assert.deepEqual(b, a);
  }
});

test('decodeMapSeed accepts full shareable URLs and whitespace-wrapped seeds', () => {
  const map = createBlankMap('tabletop');
  map.title = 'Sunken Crypt';
  map.elements.push(
    {
      id: 'l1',
      type: 'line',
      x1: 10,
      y1: 20,
      x2: 140,
      y2: 20,
      color: 'ink',
      strokeWidth: 3,
      strokeStyle: 'dashed',
      arrow: 'end',
      label: 'Hallway',
      note: 'Pit trap halfway down.',
    },
    {
      id: 'p1',
      type: 'path',
      points: [
        [0, 0],
        [30, 15],
        [75, -10],
      ],
      color: 'water',
      strokeWidth: 4,
      strokeStyle: 'solid',
      closed: false,
      label: 'Subterranean Stream',
      note: '',
    }
  );

  const seed = encodeMapSeed(map);
  const fromUrl = decodeMapSeed(`https://example.github.io/mnm-map/#seed=${seed}`);
  assert.equal(fromUrl.title, 'Sunken Crypt');
  assert.equal(fromUrl.style, 'tabletop');
  assert.equal(fromUrl.grid, 'square');
  assert.equal(fromUrl.elements.length, 2);

  const wrapped = seed.slice(0, 20) + '\n  ' + seed.slice(20);
  const fromWrapped = decodeMapSeed(wrapped);
  assert.equal(fromWrapped.title, 'Sunken Crypt');
});

test('decodeMapSeed rejects malformed or wrong-prefix seeds cleanly', () => {
  assert.throws(() => decodeMapSeed(''), /paste a seed key/i);
  assert.throws(() => decodeMapSeed('BADPREFIX-12345'), /MNM1-/i);
  assert.throws(() => decodeMapSeed('MNM1-!!!not-base64!!!'), /invalid/i);
});

test('grid size round-trips through a seed key and old hex grids become square', () => {
  const map = createBlankMap('parchment');
  map.grid = 'square';
  map.gridSize = 72;
  const restored = decodeMapSeed(encodeMapSeed(map));
  assert.equal(restored.grid, 'square');
  assert.equal(restored.gridSize, 72);

  const legacy = createBlankMap('parchment');
  legacy.grid = 'hex';
  assert.equal(decodeMapSeed(encodeMapSeed(legacy)).grid, 'square');
});

test('maps using removed icons still decode and render with a fallback icon', async () => {
  const { getRpgIcon, RPG_ICONS } = await import('../src/icons/rpgIcons.js');
  const map = createBlankMap('parchment');
  map.elements.push({ id: 'i1', type: 'icon', icon: 'castle', x: 0, y: 0, size: 40, color: 'ink', label: 'Old', note: '', session: '' });
  const restored = decodeMapSeed(encodeMapSeed(map));
  assert.equal(restored.elements[0].label, 'Old');
  assert.equal(getRpgIcon('castle'), RPG_ICONS[0]);
});
