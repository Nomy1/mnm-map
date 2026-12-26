import { createBlankMap, createId, MAP_STYLES, GRID_MODES, clampGridSize } from './mapSchema.js';

const MAX_HISTORY = 80;

function cloneMap(map) {
  return JSON.parse(JSON.stringify(map));
}

export function createMapStore(initialMap) {
  let map = cloneMap(initialMap || createBlankMap());
  let undoStack = [];
  let redoStack = [];

  const ui = {
    tool: 'select', // select | pan | icon | waypoint | text | line | curve | path | rect | ellipse
    selectedId: null,
    activeIcon: 'tavern',
    activeShape: 'rect',
    activeColor: 'ink',
    activeStrokeWidth: 2.5,
    activeStrokeStyle: 'solid',
    activeArrow: 'none',
    activeFill: 'tint',
    activeIconSize: 42,
    activeFontSize: 18,
    activeTextVariant: 'label',
    snapToGrid: false,
    sideTab: 'inspector', // inspector | journey
    sideOpen: true,
    journeyFilter: '',
    viewport: { x: 0, y: 0, zoom: 1 },
  };

  const listeners = new Set();

  function notify(reason = 'change') {
    const snapshot = getState();
    for (const fn of listeners) {
      fn(snapshot, reason);
    }
  }

  function pushUndo() {
    undoStack.push(cloneMap(map));
    if (undoStack.length > MAX_HISTORY) {
      undoStack.shift();
    }
    redoStack = [];
  }

  function getState() {
    return {
      map,
      ui,
      canUndo: undoStack.length > 0,
      canRedo: redoStack.length > 0,
      selectedElement: map.elements.find((el) => el.id === ui.selectedId) || null,
    };
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function setTool(tool) {
    ui.tool = tool;
    if (tool !== 'select') {
      ui.selectedId = null;
    }
    if (tool === 'waypoint' && ui.activeColor === 'ink') {
      ui.activeColor = 'crimson';
    }
    notify('ui');
  }

  function setUI(patch, reason = 'ui') {
    Object.assign(ui, patch);
    notify(reason);
  }

  function setViewport(patch) {
    ui.viewport = { ...ui.viewport, ...patch };
    notify('viewport');
  }

  function selectElement(id) {
    ui.selectedId = id || null;
    notify('selection');
  }

  let autoGridFromTabletop = false;

  function setMapMeta(patch, recordUndo = true) {
    if (patch.style && !MAP_STYLES[patch.style]) return;
    if (patch.grid && !GRID_MODES.includes(patch.grid)) return;
    if (patch.grid) autoGridFromTabletop = false;
    if ('gridSize' in patch) patch = { ...patch, gridSize: clampGridSize(patch.gridSize) };
    if (recordUndo) pushUndo();
    map = { ...map, ...patch };
    notify('map');
  }

  function setStyle(style) {
    if (!MAP_STYLES[style] || map.style === style) return;
    pushUndo();
    let nextGrid = map.grid;
    if (style === 'tabletop' && map.grid === 'none') {
      nextGrid = 'square';
      autoGridFromTabletop = true;
    } else if (style !== 'tabletop' && autoGridFromTabletop && map.grid === 'square') {
      nextGrid = 'none';
      autoGridFromTabletop = false;
    }
    map = { ...map, style, grid: nextGrid };
    notify('style');
  }

  function nextWaypointOrder() {
    let maxOrder = 0;
    for (const el of map.elements) {
      if (el.type === 'waypoint' && el.order > maxOrder) {
        maxOrder = el.order;
      }
    }
    return maxOrder + 1;
  }

  function addElement(element, selectAfter = true) {
    pushUndo();
    const created = { ...element, id: element.id || createId(element.type) };
    map = { ...map, elements: [...map.elements, created] };
    if (selectAfter) {
      ui.selectedId = created.id;
    }
    notify('map');
    return created;
  }

  function updateElement(id, patch, recordUndo = true) {
    const idx = map.elements.findIndex((el) => el.id === id);
    if (idx === -1) return null;
    if (recordUndo) pushUndo();
    const updated = { ...map.elements[idx], ...patch };
    const nextElements = map.elements.slice();
    nextElements[idx] = updated;
    map = { ...map, elements: nextElements };
    notify('map');
    return updated;
  }

  function snapshotForDrag() {
    pushUndo();
  }

  function deleteElement(id) {
    const idx = map.elements.findIndex((el) => el.id === id);
    if (idx === -1) return false;
    pushUndo();
    map = {
      ...map,
      elements: map.elements.filter((el) => el.id !== id),
    };
    if (ui.selectedId === id) {
      ui.selectedId = null;
    }
    notify('map');
    return true;
  }

  function duplicateElement(id) {
    const src = map.elements.find((el) => el.id === id);
    if (!src) return null;
    const copy = JSON.parse(JSON.stringify(src));
    copy.id = createId(copy.type);
    const offset = 28;
    if ('x' in copy) copy.x += offset;
    if ('y' in copy) copy.y += offset;
    if ('x1' in copy) {
      copy.x1 += offset;
      copy.y1 += offset;
      copy.x2 += offset;
      copy.y2 += offset;
      if ('cx' in copy) {
        copy.cx += offset;
        copy.cy += offset;
      }
    }
    if (Array.isArray(copy.points)) {
      copy.points = copy.points.map(([px, py]) => [px + offset, py + offset]);
    }
    if (copy.type === 'waypoint') {
      copy.order = nextWaypointOrder();
    }
    return addElement(copy, true);
  }

  function reorderElement(id, direction) {
    const idx = map.elements.findIndex((el) => el.id === id);
    if (idx === -1) return;
    const next = map.elements.slice();
    const [item] = next.splice(idx, 1);
    if (direction === 'front') {
      next.push(item);
    } else if (direction === 'back') {
      next.unshift(item);
    } else if (direction === 'up' && idx < map.elements.length - 1) {
      next.splice(idx + 1, 0, item);
    } else if (direction === 'down' && idx > 0) {
      next.splice(idx - 1, 0, item);
    } else {
      return;
    }
    pushUndo();
    map = { ...map, elements: next };
    notify('map');
  }

  function loadMap(newMap, clearHistory = false) {
    if (clearHistory) {
      undoStack = [];
      redoStack = [];
    } else {
      pushUndo();
    }
    map = cloneMap(newMap);
    ui.selectedId = null;
    notify('load');
  }

  function undo() {
    if (undoStack.length === 0) return false;
    redoStack.push(cloneMap(map));
    map = undoStack.pop();
    if (ui.selectedId && !map.elements.some((el) => el.id === ui.selectedId)) {
      ui.selectedId = null;
    }
    notify('history');
    return true;
  }

  function redo() {
    if (redoStack.length === 0) return false;
    undoStack.push(cloneMap(map));
    map = redoStack.pop();
    if (ui.selectedId && !map.elements.some((el) => el.id === ui.selectedId)) {
      ui.selectedId = null;
    }
    notify('history');
    return true;
  }

  return {
    getState,
    subscribe,
    setTool,
    setUI,
    setViewport,
    selectElement,
    setMapMeta,
    setStyle,
    nextWaypointOrder,
    addElement,
    updateElement,
    snapshotForDrag,
    deleteElement,
    duplicateElement,
    reorderElement,
    loadMap,
    undo,
    redo,
  };
}
