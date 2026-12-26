import test from 'node:test';
import assert from 'node:assert/strict';
import {
  screenToWorld,
  worldToScreen,
  snapPoint,
  simplifyPath,
  buildJourneyTrailSegments,
  getMapBounds,
} from '../src/canvas/geometry.js';

test('screenToWorld and worldToScreen are exact inverses', () => {
  const rect = { left: 60, top: 58, width: 1000, height: 700 };
  const viewport = { x: 145, y: -80, zoom: 1.5 };

  const world = screenToWorld(412, 320, rect, viewport);
  const screen = worldToScreen(world.x, world.y, rect, viewport);

  assert.ok(Math.abs(screen.x - (412 - rect.left)) < 1e-6);
  assert.ok(Math.abs(screen.y - (320 - rect.top)) < 1e-6);
});

test('snapPoint snaps to the square grid at any square size', () => {
  assert.deepEqual(snapPoint(52, -41, 'square', 48), { x: 48, y: -48 });
  assert.deepEqual(snapPoint(52, -41, 'square', 20), { x: 60, y: -40 });
  assert.deepEqual(snapPoint(10.44, 8.06, 'none', 48), { x: 10.4, y: 8.1 });
});

test('simplifyPath reduces collinear points while preserving corners', () => {
  const pts = [
    [0, 0],
    [10, 0.2],
    [20, -0.1],
    [30, 0],
    [30, 40],
    [30.1, 80],
  ];
  const simplified = simplifyPath(pts, 2);
  assert.equal(simplified.length, 3);
  assert.deepEqual(simplified[0], [0, 0]);
  assert.deepEqual(simplified[1], [30, 0]);
  assert.deepEqual(simplified[2], [30.1, 80]);
});

test('buildJourneyTrailSegments connects waypoints in ascending order', () => {
  const segs = buildJourneyTrailSegments([
    { id: 'w3', order: 3, x: 200, y: 0 },
    { id: 'w1', order: 1, x: 0, y: 0 },
    { id: 'w2', order: 2, x: 100, y: 50 },
  ]);
  assert.equal(segs.length, 2);
  assert.equal(segs[0].from.order, 1);
  assert.equal(segs[0].to.order, 2);
  assert.equal(segs[1].from.order, 2);
  assert.equal(segs[1].to.order, 3);
});

test('getMapBounds computes bounding box across mixed element types', () => {
  const bounds = getMapBounds([
    { type: 'icon', x: -100, y: -50, size: 40 },
    { type: 'shape', shape: 'rect', x: 120, y: 40, w: 80, h: 60 },
  ]);
  assert.ok(bounds.minX <= -120);
  assert.ok(bounds.maxX >= 200);
  assert.ok(bounds.maxY >= 100);
});
