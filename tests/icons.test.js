import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ICONS, ICON_CATEGORIES } from '../src/icons/rpgIcons.js';

const names = (cat, sub) =>
  RPG_ICONS.filter((i) => i.category === cat && (sub === undefined || i.sub === sub)).map((i) => i.name);

test('removed icons are gone', () => {
  const removed = ['Village / Town', 'Castle / Keep', 'Bridge', 'Forest / Woods', 'Mountains', 'Swamp / Marsh', 'Volcano', 'Doorway', 'Brazier / Torch', 'Party / Heroes'];
  const all = RPG_ICONS.map((i) => i.name);
  for (const n of removed) assert.ok(!all.includes(n), n);
});

test('categories: Terrain merged, Harvesting, NPC and Crafting exist', () => {
  const ids = ICON_CATEGORIES.map((c) => c.id);
  assert.ok(ids.includes('terrain'));
  assert.ok(!ids.includes('settlements'));
  for (const id of ['harvesting', 'npc', 'crafting']) assert.ok(ids.includes(id));
  for (const icon of RPG_ICONS) assert.ok(ids.includes(icon.category), icon.id);
});

test('harvesting sub-categories hold the requested icons', () => {
  assert.deepEqual(names('harvesting', 'Mining'), ['Copper', 'Iron', 'Tin', 'Gold', 'Limestone']);
  assert.deepEqual(names('harvesting', 'Woodcutting'), ['Wood', 'Fine Wood', 'Shroom']);
  assert.deepEqual(names('harvesting', 'Herbalism'), ['Lionweed', 'Shrubs']);
});

test('NPC and crafting categories hold the requested icons', () => {
  assert.deepEqual(names('npc'), ['Tanner', 'Jeweler', 'Armor', 'Weapons', 'Smithing', 'Herbalist', 'Shady Merchant', 'Woodcrafter', 'Fisherman', 'Tailor', 'Leatherworker', 'Guard']);
  assert.deepEqual(names('crafting'), ['Anvil', 'Cauldron', 'Tanning Station', 'Tailor Station', 'Smelting Station', 'Kitchen']);
});

test('icon ids are unique', () => {
  const ids = RPG_ICONS.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
});
