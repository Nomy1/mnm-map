import { createSampleMap } from './state/mapSchema.js';
import { createMapStore } from './state/store.js';
import { decodeMapSeed, extractSeedFromLocation } from './seed/seedCodec.js';
import { createMapCanvas } from './canvas/mapCanvas.js';
import { createTopBar } from './ui/topBar.js';
import { createToolRail } from './ui/toolRail.js';
import { createSidePanel } from './ui/sidePanel.js';
import { createSeedModal } from './ui/seedModal.js';
import { createToaster } from './ui/toast.js';

function bootstrap() {
  const toast = createToaster(document.getElementById('toast-root'));

  let initialMap = createSampleMap();
  let loadedFromUrl = false;
  const urlSeed = extractSeedFromLocation(window.location);
  if (urlSeed) {
    try {
      initialMap = decodeMapSeed(urlSeed);
      loadedFromUrl = true;
    } catch {
      toast.show('URL seed key was invalid — loaded sample map instead.', 4000);
    }
  }

  const store = createMapStore(initialMap);

  let sidePanel;
  const mapCanvas = createMapCanvas({
    viewportEl: document.getElementById('canvas-viewport'),
    hudEl: document.getElementById('canvas-hud-bottom'),
    tooltipEl: document.getElementById('hover-note-tooltip'),
    store,
    onRequestEditText: () => sidePanel?.focusLabelInput(),
  });

  const seedModal = createSeedModal({
    rootEl: document.getElementById('modal-root'),
    store,
    onFitMap: () => mapCanvas.fitToMap(),
    toast,
  });

  const topBar = createTopBar({
    rootEl: document.getElementById('top-bar'),
    store,
    onOpenSeedModal: (tab) => seedModal.open(tab),
    onFitMap: () => mapCanvas.fitToMap(),
    toast,
  });

  const toolRail = createToolRail({
    railEl: document.getElementById('tool-rail'),
    optionsEl: document.getElementById('tool-options-bar'),
    store,
  });

  sidePanel = createSidePanel({
    rootEl: document.getElementById('side-panel'),
    store,
    onFocusElement: (id) => mapCanvas.focusElement(id),
  });

  function syncTheme(style) {
    document.documentElement.dataset.theme = style || 'parchment';
  }

  function renderAll(state, reason) {
    syncTheme(state.map.style);
    mapCanvas.render();
    if (reason !== 'viewport') {
      topBar.render();
      toolRail.render();
      sidePanel.render(reason);
    }
  }

  store.subscribe(renderAll);
  renderAll(store.getState(), 'init');

  // Fit initial map cleanly after first layout frame
  requestAnimationFrame(() => {
    mapCanvas.fitToMap();
    if (loadedFromUrl) {
      toast.show(`Recreated "${initialMap.title}" from seed link`);
    }
  });

  // Global keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
      return;
    }

    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) store.redo();
      else store.undo();
      return;
    }
    if (mod && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      store.redo();
      return;
    }
    if (mod && e.key.toLowerCase() === 'd') {
      const sel = store.getState().ui.selectedId;
      if (sel) {
        e.preventDefault();
        store.duplicateElement(sel);
      }
      return;
    }

    if (e.key === 'Delete' || e.key === 'Backspace') {
      const sel = store.getState().ui.selectedId;
      if (sel) {
        e.preventDefault();
        store.deleteElement(sel);
      }
      return;
    }

    if (e.key === 'Escape') {
      store.setTool('select');
      store.selectElement(null);
      return;
    }

    const shortcuts = {
      v: 'select',
      h: 'pan',
      i: 'icon',
      w: 'waypoint',
      t: 'text',
      l: 'line',
      c: 'curve',
      p: 'path',
      r: 'rect',
      e: 'ellipse',
    };

    const tool = shortcuts[e.key.toLowerCase()];
    if (tool && !mod && !e.altKey) {
      store.setTool(tool);
      return;
    }

    if (e.key === '+' || e.key === '=') {
      mapCanvas.zoomBy(1.18);
    } else if (e.key === '-') {
      mapCanvas.zoomBy(0.84);
    } else if (e.key === '0') {
      mapCanvas.fitToMap();
    }
  });
}

bootstrap();
