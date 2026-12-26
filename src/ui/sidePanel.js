import {
  MAP_STYLES,
  PALETTE_KEYS,
  PALETTE_LABELS,
  MIN_GRID_SIZE,
  MAX_GRID_SIZE,
  resolveColor,
} from '../state/mapSchema.js';
import { ICON_CATEGORIES, RPG_ICONS, getRpgIcon } from '../icons/rpgIcons.js';

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createSidePanel({ rootEl, store, onFocusElement }) {
  function renderSwatches(currentColor, style) {
    return `
      <div class="swatch-row">
        ${PALETTE_KEYS.map(
          (key) => `
          <button
            type="button"
            class="swatch-btn ${currentColor === key ? 'is-active' : ''}"
            data-el-color="${key}"
            title="${PALETTE_LABELS[key]}"
            style="background: ${resolveColor(key, style)}"
          ></button>
        `
        ).join('')}
      </div>
    `;
  }

  function renderInspector(map, selected) {
    if (!selected) {
      return `
        <div class="panel-section">
          <h2 class="panel-heading">Map Details</h2>
          <div class="field">
            <label for="insp-map-title">Title</label>
            <input id="insp-map-title" type="text" maxlength="80" value="${esc(map.title)}" />
          </div>
          <div class="field">
            <label for="insp-map-subtitle">Campaign Subtitle</label>
            <input id="insp-map-subtitle" type="text" maxlength="120" value="${esc(map.subtitle)}" placeholder="e.g. Sessions 1–6" />
          </div>
        </div>

        <div class="panel-section">
          <h2 class="panel-heading">Render Style</h2>
          <div class="action-row">
            ${Object.values(MAP_STYLES)
              .map(
                (st) => `
              <button type="button" class="panel-btn ${map.style === st.id ? 'is-active' : ''}" data-panel-style="${st.id}" style="${map.style === st.id ? 'border-color: var(--accent-primary); background: var(--surface-active);' : ''}">
                ${st.shortName}
              </button>
            `
              )
              .join('')}
          </div>
          <p class="empty-hint">${esc(MAP_STYLES[map.style]?.description || '')}</p>
        </div>

        <div class="panel-section">
          <h2 class="panel-heading">Canvas Overlays</h2>
          <div class="field">
            <label for="insp-grid-mode">Grid Overlay</label>
            <select id="insp-grid-mode">
              <option value="none" ${map.grid === 'none' ? 'selected' : ''}>None</option>
              <option value="square" ${map.grid === 'square' ? 'selected' : ''}>Square Grid</option>
            </select>
          </div>
          ${
            map.grid === 'square'
              ? `<div class="field">
                  <label for="insp-grid-size">Grid Square Size (px)</label>
                  <input id="insp-grid-size" type="number" min="${MIN_GRID_SIZE}" max="${MAX_GRID_SIZE}" step="4" value="${map.gridSize}" />
                </div>`
              : ''
          }
          <div class="action-row">
            <button id="insp-toggle-trail" type="button" class="panel-btn">
              Journey Trail: ${map.showTrail ? 'On' : 'Off'}
            </button>
          </div>
        </div>

        <div class="panel-section">
          <h2 class="panel-heading">Quick Tips</h2>
          <p class="empty-hint">
            Click any pin, icon, curve, or shape to edit its properties and attach RPG journey notes.
            Hold <strong>Space</strong> to pan, scroll to zoom, and click <strong>Seed Key</strong> anytime to copy your portable map code.
          </p>
        </div>
      `;
    }

    const typeName = {
      icon: 'RPG Icon',
      waypoint: 'Journey Waypoint',
      text: 'Text Label',
      line: 'Line / Path',
      curve: 'Bézier Curve',
      path: 'Freehand Sketch',
      shape: 'Region Shape',
    }[selected.type] || 'Element';

    let specificFields = '';

    if (selected.type === 'icon') {
      const groups = ICON_CATEGORIES.map((cat) => {
        const opts = RPG_ICONS.filter((ic) => ic.category === cat.id)
          .map(
            (ic) =>
              `<option value="${ic.id}" ${ic.id === selected.icon ? 'selected' : ''}>${esc(ic.sub ? `${ic.sub} · ${ic.name}` : ic.name)}</option>`
          )
          .join('');
        return `<optgroup label="${esc(cat.label)}">${opts}</optgroup>`;
      }).join('');
      specificFields = `
        <div class="field">
          <label for="el-icon-select">Icon Symbol</label>
          <select id="el-icon-select">${groups}</select>
        </div>
        <p class="empty-hint">Type the icon's name in the box under it on the map. Drag the corner handle to resize it.</p>
      `;
    } else if (selected.type === 'waypoint') {
      specificFields = `
        <div class="field-row">
          <div class="field">
            <label for="el-order">Stop #</label>
            <input id="el-order" type="number" min="1" max="999" value="${selected.order}" />
          </div>
          <div class="field">
            <label for="el-session">Session Tag</label>
            <input id="el-session" type="text" maxlength="40" value="${esc(selected.session)}" placeholder="Session 2" />
          </div>
        </div>
        <div class="field">
          <label for="el-label">Stop Title</label>
          <input id="el-label" type="text" maxlength="80" value="${esc(selected.label)}" placeholder="What happened here?" />
        </div>
      `;
    } else if (selected.type === 'text') {
      specificFields = `
        <div class="field">
          <label for="el-text">Label Text</label>
          <input id="el-text" type="text" maxlength="200" value="${esc(selected.text)}" />
        </div>
        <div class="field-row">
          <div class="field">
            <label for="el-text-variant">Typography</label>
            <select id="el-text-variant">
              <option value="label" ${selected.variant === 'label' ? 'selected' : ''}>Standard Label</option>
              <option value="region" ${selected.variant === 'region' ? 'selected' : ''}>Region Banner</option>
              <option value="note" ${selected.variant === 'note' ? 'selected' : ''}>Italic Callout</option>
            </select>
          </div>
          <div class="field">
            <label for="el-font-size">Size (${Math.round(selected.fontSize)}px)</label>
            <input id="el-font-size" type="range" min="12" max="44" step="1" value="${selected.fontSize}" />
          </div>
        </div>
      `;
    } else if (selected.type === 'line' || selected.type === 'curve' || selected.type === 'path') {
      specificFields = `
        <div class="field">
          <label for="el-label">Route / Feature Name</label>
          <input id="el-label" type="text" maxlength="80" value="${esc(selected.label)}" placeholder="e.g. Silverrun River" />
        </div>
        <div class="field-row">
          <div class="field">
            <label for="el-stroke-style">Line Style</label>
            <select id="el-stroke-style">
              <option value="solid" ${selected.strokeStyle === 'solid' ? 'selected' : ''}>Solid</option>
              <option value="dashed" ${selected.strokeStyle === 'dashed' ? 'selected' : ''}>Dashed</option>
              <option value="dotted" ${selected.strokeStyle === 'dotted' ? 'selected' : ''}>Dotted</option>
            </select>
          </div>
          <div class="field">
            <label for="el-stroke-width">Width (${selected.strokeWidth})</label>
            <input id="el-stroke-width" type="range" min="1.5" max="10" step="0.5" value="${selected.strokeWidth}" />
          </div>
        </div>
        ${
          selected.type !== 'path'
            ? `<div class="field">
                <label for="el-arrow">Arrowheads</label>
                <select id="el-arrow">
                  <option value="none" ${selected.arrow === 'none' ? 'selected' : ''}>None</option>
                  <option value="end" ${selected.arrow === 'end' ? 'selected' : ''}>End Arrow (→)</option>
                  <option value="both" ${selected.arrow === 'both' ? 'selected' : ''}>Both Ends (↔)</option>
                </select>
              </div>`
            : ''
        }
      `;
    } else if (selected.type === 'shape') {
      specificFields = `
        <div class="field">
          <label for="el-label">Area / Room Label</label>
          <input id="el-label" type="text" maxlength="80" value="${esc(selected.label)}" placeholder="e.g. Mirror Mere" />
        </div>
        <div class="field-row">
          <div class="field">
            <label for="el-shape-kind">Shape</label>
            <select id="el-shape-kind">
              <option value="rect" ${selected.shape === 'rect' ? 'selected' : ''}>Rectangle</option>
              <option value="ellipse" ${selected.shape === 'ellipse' ? 'selected' : ''}>Ellipse</option>
              ${selected.shape === 'diamond' ? '<option value="diamond" selected>Diamond</option>' : ''}
              ${selected.shape === 'hex' ? '<option value="hex" selected>Hexagon</option>' : ''}
            </select>
          </div>
          <div class="field">
            <label for="el-shape-fill">Fill</label>
            <select id="el-shape-fill">
              <option value="none" ${selected.fill === 'none' ? 'selected' : ''}>Outline</option>
              <option value="tint" ${selected.fill === 'tint' ? 'selected' : ''}>Soft Tint</option>
              <option value="solid" ${selected.fill === 'solid' ? 'selected' : ''}>Rich Fill</option>
            </select>
          </div>
        </div>
      `;
    }

    return `
      <div class="panel-section">
        <h2 class="panel-heading">${typeName}</h2>
        <div class="field">
          <label>Ink Color</label>
          ${renderSwatches(selected.color, map.style)}
        </div>
        ${specificFields}
      </div>

      <div class="panel-section">
        <h2 class="panel-heading">Journey Memory & Notes</h2>
        <div class="field">
          <label for="el-note">What happened here? (Shown on hover & in Journey Log)</label>
          <textarea id="el-note" maxlength="2000" placeholder="NPC names, clues, loot found, unfinished quests…">${esc(selected.note)}</textarea>
        </div>
      </div>

      <div class="panel-section">
        <div class="action-row">
          <button id="btn-el-front" type="button" class="panel-btn">Bring Front</button>
          <button id="btn-el-back" type="button" class="panel-btn">Send Back</button>
        </div>
        <div class="action-row">
          <button id="btn-el-duplicate" type="button" class="panel-btn">Duplicate</button>
          <button id="btn-el-delete" type="button" class="panel-btn is-danger">Delete</button>
        </div>
      </div>
    `;
  }

  function renderJourneyLog(map, ui) {
    const query = (ui.journeyFilter || '').trim().toLowerCase();
    const waypoints = map.elements
      .filter((el) => el.type === 'waypoint')
      .sort((a, b) => a.order - b.order);

    const notedLocations = map.elements.filter(
      (el) => el.type !== 'waypoint' && ((el.note && el.note.trim()) || (el.type === 'icon' && el.label))
    );

    const matches = (el) => {
      if (!query) return true;
      const hay = `${el.label || ''} ${el.text || ''} ${el.session || ''} ${el.note || ''}`.toLowerCase();
      return hay.includes(query);
    };

    const filteredWaypoints = waypoints.filter(matches);
    const filteredLocations = notedLocations.filter(matches);

    const activeWpIdx = waypoints.findIndex((wp) => wp.id === ui.selectedId);

    return `
      <div class="panel-section">
        <input
          id="input-journey-search"
          class="journey-search"
          type="search"
          value="${esc(ui.journeyFilter)}"
          placeholder="Search memories, NPCs, sessions…"
          aria-label="Search journey log"
        />
        ${
          waypoints.length > 0
            ? `
          <div class="journey-controls">
            <button id="btn-wp-prev" type="button" class="panel-btn">◀ Prev Stop</button>
            <button id="btn-wp-next" type="button" class="panel-btn">Next Stop ▶</button>
          </div>
        `
            : ''
        }
      </div>

      <div class="panel-section">
        <h2 class="panel-heading">
          <span>Journey Route</span>
          <span class="tab-count">${waypoints.length}</span>
        </h2>
        ${
          filteredWaypoints.length === 0
            ? `<p class="empty-hint">${waypoints.length === 0 ? 'Use the Stop (W) tool to drop numbered journey waypoints along your adventure.' : 'No waypoints match your search.'}</p>`
            : `<div class="journey-list">
                ${filteredWaypoints
                  .map(
                    (wp) => `
                  <button type="button" class="journey-card ${wp.id === ui.selectedId ? 'is-selected' : ''}" data-focus-id="${esc(wp.id)}">
                    <div class="journey-card-head">
                      <span class="journey-badge">${wp.order}</span>
                      <span class="journey-card-title">${esc(wp.label || `Stop ${wp.order}`)}</span>
                      ${wp.session ? `<span class="journey-card-session">${esc(wp.session)}</span>` : ''}
                    </div>
                    ${wp.note ? `<p class="journey-card-note">${esc(wp.note)}</p>` : ''}
                  </button>
                `
                  )
                  .join('')}
              </div>`
        }
      </div>

      <div class="panel-section">
        <h2 class="panel-heading">
          <span>Places & Notes</span>
          <span class="tab-count">${notedLocations.length}</span>
        </h2>
        ${
          filteredLocations.length === 0
            ? `<p class="empty-hint">${notedLocations.length === 0 ? 'Attach notes to any icon, region, or river to build your atlas glossary.' : 'No places match your search.'}</p>`
            : `<div class="journey-list">
                ${filteredLocations
                  .map((el) => {
                    const title = el.label || el.text || getRpgIcon(el.icon)?.name || 'Location';
                    const hasNote = Boolean(el.note && el.note.trim());
                    return `
                      <button type="button" class="journey-card ${el.id === ui.selectedId ? 'is-selected' : ''}" data-focus-id="${esc(el.id)}">
                        <div class="journey-card-head">
                          <span class="journey-badge is-note">${hasNote ? '✦' : '•'}</span>
                          <span class="journey-card-title">${esc(title)}</span>
                          ${el.session ? `<span class="journey-card-session">${esc(el.session)}</span>` : ''}
                        </div>
                        ${el.note ? `<p class="journey-card-note">${esc(el.note)}</p>` : ''}
                      </button>
                    `;
                  })
                  .join('')}
              </div>`
        }
      </div>
    `;
  }

  function render(reason = 'change') {
    // Avoid blowing away textarea cursor while user is typing in Inspector or Search
    const activeEl = document.activeElement;
    if (
      reason === 'map' &&
      activeEl &&
      rootEl.contains(activeEl) &&
      (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA') &&
      activeEl.type !== 'range'
    ) {
      return;
    }

    const { map, ui, selectedElement } = store.getState();
    rootEl.classList.toggle('is-collapsed', !ui.sideOpen);

    const logCount = map.elements.filter(
      (el) => el.type === 'waypoint' || (el.note && el.note.trim())
    ).length;

    const searchFocused = activeEl?.id === 'input-journey-search';
    const searchPos = searchFocused ? activeEl.selectionStart : null;

    rootEl.innerHTML = `
      <div class="side-tabs" role="tablist">
        <button id="tab-inspector" type="button" role="tab" aria-selected="${ui.sideTab === 'inspector'}" class="side-tab ${ui.sideTab === 'inspector' ? 'is-active' : ''}">
          Inspector
        </button>
        <button id="tab-journey" type="button" role="tab" aria-selected="${ui.sideTab === 'journey'}" class="side-tab ${ui.sideTab === 'journey' ? 'is-active' : ''}">
          Journey Log <span class="tab-count">${logCount}</span>
        </button>
      </div>
      <div class="side-body">
        ${ui.sideTab === 'journey' ? renderJourneyLog(map, ui) : renderInspector(map, selectedElement)}
      </div>
    `;

    rootEl.querySelector('#tab-inspector')?.addEventListener('click', () => store.setUI({ sideTab: 'inspector' }));
    rootEl.querySelector('#tab-journey')?.addEventListener('click', () => store.setUI({ sideTab: 'journey' }));

    if (ui.sideTab === 'journey') {
      const searchInput = rootEl.querySelector('#input-journey-search');
      if (searchFocused && searchInput) {
        searchInput.focus();
        if (searchPos !== null) searchInput.setSelectionRange(searchPos, searchPos);
      }
      searchInput?.addEventListener('input', (e) => {
        store.setUI({ journeyFilter: e.target.value });
      });

      const waypoints = map.elements
        .filter((el) => el.type === 'waypoint')
        .sort((a, b) => a.order - b.order);

      const stepWaypoint = (delta) => {
        if (waypoints.length === 0) return;
        const curIdx = waypoints.findIndex((wp) => wp.id === ui.selectedId);
        const nextIdx =
          curIdx === -1
            ? delta > 0
              ? 0
              : waypoints.length - 1
            : (curIdx + delta + waypoints.length) % waypoints.length;
        onFocusElement(waypoints[nextIdx].id);
      };

      rootEl.querySelector('#btn-wp-prev')?.addEventListener('click', () => stepWaypoint(-1));
      rootEl.querySelector('#btn-wp-next')?.addEventListener('click', () => stepWaypoint(1));

      rootEl.querySelectorAll('[data-focus-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onFocusElement(btn.getAttribute('data-focus-id'));
        });
      });
      return;
    }

    // Inspector bindings
    if (!selectedElement) {
      rootEl.querySelector('#insp-map-title')?.addEventListener('input', (e) => {
        store.setMapMeta({ title: e.target.value || 'Untitled Realm' }, false);
      });
      rootEl.querySelector('#insp-map-subtitle')?.addEventListener('input', (e) => {
        store.setMapMeta({ subtitle: e.target.value }, false);
      });
      rootEl.querySelectorAll('[data-panel-style]').forEach((btn) => {
        btn.addEventListener('click', () => store.setStyle(btn.getAttribute('data-panel-style')));
      });
      rootEl.querySelector('#insp-grid-mode')?.addEventListener('change', (e) => {
        store.setMapMeta({ grid: e.target.value });
      });
      rootEl.querySelector('#insp-grid-size')?.addEventListener('change', (e) => {
        store.setMapMeta({ gridSize: e.target.value });
      });
      rootEl.querySelector('#insp-toggle-trail')?.addEventListener('click', () => {
        store.setMapMeta({ showTrail: !map.showTrail });
      });
      return;
    }

    const id = selectedElement.id;

    rootEl.querySelectorAll('[data-el-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.updateElement(id, { color: btn.getAttribute('data-el-color') });
      });
    });

    rootEl.querySelector('#el-icon-select')?.addEventListener('change', (e) => {
      store.updateElement(id, { icon: e.target.value });
    });
    rootEl.querySelector('#el-label')?.addEventListener('input', (e) => {
      store.updateElement(id, { label: e.target.value }, false);
    });
    rootEl.querySelector('#el-session')?.addEventListener('input', (e) => {
      store.updateElement(id, { session: e.target.value }, false);
    });
    rootEl.querySelector('#el-order')?.addEventListener('change', (e) => {
      const val = Math.max(1, parseInt(e.target.value, 10) || 1);
      store.updateElement(id, { order: val });
    });
    rootEl.querySelector('#el-size')?.addEventListener('input', (e) => {
      store.updateElement(id, { size: Number(e.target.value) }, false);
    });
    rootEl.querySelector('#el-text')?.addEventListener('input', (e) => {
      store.updateElement(id, { text: e.target.value || 'Label' }, false);
    });
    rootEl.querySelector('#el-text-variant')?.addEventListener('change', (e) => {
      store.updateElement(id, { variant: e.target.value });
    });
    rootEl.querySelector('#el-font-size')?.addEventListener('input', (e) => {
      store.updateElement(id, { fontSize: Number(e.target.value) }, false);
    });
    rootEl.querySelector('#el-stroke-style')?.addEventListener('change', (e) => {
      store.updateElement(id, { strokeStyle: e.target.value });
    });
    rootEl.querySelector('#el-stroke-width')?.addEventListener('input', (e) => {
      store.updateElement(id, { strokeWidth: Number(e.target.value) }, false);
    });
    rootEl.querySelector('#el-arrow')?.addEventListener('change', (e) => {
      store.updateElement(id, { arrow: e.target.value });
    });
    rootEl.querySelector('#el-shape-kind')?.addEventListener('change', (e) => {
      store.updateElement(id, { shape: e.target.value });
    });
    rootEl.querySelector('#el-shape-fill')?.addEventListener('change', (e) => {
      store.updateElement(id, { fill: e.target.value });
    });
    rootEl.querySelector('#el-note')?.addEventListener('input', (e) => {
      store.updateElement(id, { note: e.target.value }, false);
    });

    rootEl.querySelector('#btn-el-front')?.addEventListener('click', () => store.reorderElement(id, 'front'));
    rootEl.querySelector('#btn-el-back')?.addEventListener('click', () => store.reorderElement(id, 'back'));
    rootEl.querySelector('#btn-el-duplicate')?.addEventListener('click', () => store.duplicateElement(id));
    rootEl.querySelector('#btn-el-delete')?.addEventListener('click', () => store.deleteElement(id));
  }

  function focusLabelInput() {
    store.setUI({ sideOpen: true, sideTab: 'inspector' });
    setTimeout(() => {
      const field = rootEl.querySelector('#el-label') || rootEl.querySelector('#el-note');
      field?.focus();
    }, 20);
  }

  return { render, focusLabelInput };
}
