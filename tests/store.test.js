import test from 'node:test';
import assert from 'node:assert/strict';
import { createBlankMap } from '../src/state/mapSchema.js';
import { createMapStore } from '../src/state/store.js';

test('store supports element CRUD, undo/redo, and waypoint numbering', () => {
  const store = createMapStore(createBlankMap('parchment'));
  assert.equal(store.nextWaypointOrder(), 1);

  const wp1 = store.addElement({
    type: 'waypoint',
    x: 20,
    y: 30,
    order: store.nextWaypointOrder(),
    label: 'Camp Alpha',
    note: 'First night out.',
  });

  assert.equal(store.getState().map.elements.length, 1);
  assert.equal(store.nextWaypointOrder(), 2);
  assert.equal(store.getState().canUndo, true);

  store.updateElement(wp1.id, { label: 'Whispering Camp' });
  assert.equal(store.getState().selectedElement.label, 'Whispering Camp');

  assert.equal(store.undo(), true);
  assert.equal(store.getState().selectedElement.label, 'Camp Alpha');

  assert.equal(store.redo(), true);
  assert.equal(store.getState().selectedElement.label, 'Whispering Camp');

  const dup = store.duplicateElement(wp1.id);
  assert.equal(dup.order, 2);
  assert.equal(store.getState().map.elements.length, 2);

  store.deleteElement(dup.id);
  assert.equal(store.getState().map.elements.length, 1);
});

test('switching visual style updates theme live without altering map elements', () => {
  const store = createMapStore(createBlankMap('parchment'));
  store.addElement({ type: 'icon', icon: 'tower', x: 0, y: 0, size: 44, color: 'ink', label: 'Keep' });

  store.setStyle('modern');
  assert.equal(store.getState().map.style, 'modern');
  assert.equal(store.getState().map.elements.length, 1);

  store.setStyle('tabletop');
  assert.equal(store.getState().map.style, 'tabletop');
  assert.equal(store.getState().map.grid, 'square');
  assert.equal(store.getState().map.elements[0].label, 'Keep');

  store.setStyle('parchment');
  assert.equal(store.getState().map.style, 'parchment');
  assert.equal(store.getState().map.grid, 'none');
});

test('grid size is clamped to a sensible range', () => {
  const store = createMapStore(createBlankMap('parchment'));
  store.setMapMeta({ grid: 'square', gridSize: 4 });
  assert.equal(store.getState().map.gridSize, 16);
  store.setMapMeta({ gridSize: 5000 });
  assert.equal(store.getState().map.gridSize, 200);
  store.setMapMeta({ gridSize: 64 });
  assert.equal(store.getState().map.gridSize, 64);
});
