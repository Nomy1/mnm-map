import { MAP_STYLES, createBlankMap, createSampleMap } from '../state/mapSchema.js';

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function createTopBar({ rootEl, store, onOpenSeedModal, onFitMap, toast }) {
  function render() {
    const { map, ui, canUndo, canRedo } = store.getState();

    // Preserve focus if user is currently editing the map title
    const activeId = document.activeElement?.id;
    const selStart = activeId === 'input-map-title' ? document.activeElement.selectionStart : null;
    const selEnd = activeId === 'input-map-title' ? document.activeElement.selectionEnd : null;

    rootEl.innerHTML = `
      <div class="topbar-left">
        <div class="brand-mark">
          <div class="brand-emblem" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" fill="currentColor"/>
              <circle cx="12" cy="12" r="2.2" fill="#c53030"/>
            </svg>
          </div>
          <div>
            <h1 class="brand-title">MNM Map</h1>
            <span class="brand-tagline">RPG Atlas</span>
          </div>
        </div>
        <input
          id="input-map-title"
          class="map-title-input"
          type="text"
          maxlength="80"
          value="${escapeAttr(map.title)}"
          aria-label="Map title"
          placeholder="Name your realm…"
        />
      </div>

      <div class="topbar-center">
        <div class="style-switcher" role="radiogroup" aria-label="Map visual style">
          ${Object.values(MAP_STYLES)
            .map(
              (st) => `
            <button
              id="btn-style-${st.id}"
              type="button"
              role="radio"
              aria-checked="${map.style === st.id}"
              class="style-pill ${map.style === st.id ? 'is-active' : ''}"
              data-style="${st.id}"
              title="${escapeAttr(st.description)}"
            >${st.shortName}</button>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="topbar-right">
        <button id="btn-undo" class="topbar-btn icon-only" type="button" title="Undo (Ctrl+Z)" aria-label="Undo" ${canUndo ? '' : 'disabled'}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>
          </svg>
        </button>
        <button id="btn-redo" class="topbar-btn icon-only" type="button" title="Redo (Ctrl+Shift+Z)" aria-label="Redo" ${canRedo ? '' : 'disabled'}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13"/>
          </svg>
        </button>

        <button id="btn-new-map" class="topbar-btn" type="button" title="Start a fresh blank map">
          <span class="btn-hide-sm">Blank</span>
        </button>
        <button id="btn-sample-map" class="topbar-btn" type="button" title="Load sample RPG campaign map">
          <span class="btn-hide-sm">Sample</span>
        </button>

        <button id="btn-seed-load" class="topbar-btn" type="button" title="Paste a seed key to recreate a map">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          <span>Load Seed</span>
        </button>

        <button id="btn-seed-save" class="topbar-btn is-primary" type="button" title="Generate portable seed key for this map">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
          </svg>
          <span>Seed Key</span>
        </button>

        <button id="btn-toggle-panel" class="topbar-btn icon-only" type="button" title="${ui.sideOpen ? 'Hide Inspector & Journey Log' : 'Show Inspector & Journey Log'}" aria-label="Toggle side panel" aria-pressed="${ui.sideOpen}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="15" y1="3" x2="15" y2="21"/>
          </svg>
        </button>
      </div>
    `;

    const titleInput = rootEl.querySelector('#input-map-title');
    if (activeId === 'input-map-title' && titleInput) {
      titleInput.focus();
      if (selStart !== null && selEnd !== null) {
        titleInput.setSelectionRange(selStart, selEnd);
      }
    }

    titleInput?.addEventListener('change', (e) => {
      store.setMapMeta({ title: e.target.value.trim() || 'Untitled Realm' });
    });

    rootEl.querySelectorAll('[data-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextStyle = btn.getAttribute('data-style');
        store.setStyle(nextStyle);
        toast.show(`Switched style to ${MAP_STYLES[nextStyle].name}`);
      });
    });

    rootEl.querySelector('#btn-undo')?.addEventListener('click', () => store.undo());
    rootEl.querySelector('#btn-redo')?.addEventListener('click', () => store.redo());

    rootEl.querySelector('#btn-new-map')?.addEventListener('click', () => {
      const currentStyle = store.getState().map.style;
      store.loadMap(createBlankMap(currentStyle), false);
      onFitMap();
      toast.show('Started a blank map (Undo to restore previous map)');
    });

    rootEl.querySelector('#btn-sample-map')?.addEventListener('click', () => {
      const sample = createSampleMap();
      sample.style = store.getState().map.style;
      store.loadMap(sample, false);
      onFitMap();
      toast.show('Loaded sample campaign map');
    });

    rootEl.querySelector('#btn-seed-save')?.addEventListener('click', () => onOpenSeedModal('save'));
    rootEl.querySelector('#btn-seed-load')?.addEventListener('click', () => onOpenSeedModal('load'));
    rootEl.querySelector('#btn-toggle-panel')?.addEventListener('click', () => {
      store.setUI({ sideOpen: !ui.sideOpen });
    });
  }

  return { render };
}
