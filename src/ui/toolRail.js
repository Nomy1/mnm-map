import { PALETTE_KEYS, PALETTE_LABELS, resolveColor } from '../state/mapSchema.js';
import { ICON_CATEGORIES, RPG_ICONS, getRpgIcon } from '../icons/rpgIcons.js';

const TOOLS = [
  {
    id: 'select',
    label: 'Select',
    key: 'V',
    title: 'Select, move & edit elements (V)',
    svg: '<path d="M5 3l14 8-6.5 1.8L10.5 19z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  },
  {
    id: 'pan',
    label: 'Pan',
    key: 'H',
    title: 'Pan infinite canvas (H or hold Space)',
    svg: '<path d="M12 3v18M3 12h18M12 3l-3 3m3-3l3 3M12 21l-3-3m3 3l3-3M3 12l3-3m-3 3l3 3M21 12l-3-3m3 3l-3 3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  },
  { divider: true },
  {
    id: 'icon',
    label: 'Icon',
    key: 'I',
    title: 'Place fantasy overworld & dungeon icons (I)',
    svg: '<path d="M4 20V9h3v2.5h3V9h4v2.5h3V9h3v11z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 20v-4a2 2 0 0 1 4 0v4" stroke="currentColor" stroke-width="1.6" fill="none"/>',
  },
  {
    id: 'waypoint',
    label: 'Stop',
    key: 'W',
    title: 'Drop numbered journey waypoint (W)',
    svg: '<circle cx="12" cy="10" r="6.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5v5M10.5 9l1.5-1.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M12 16.5V21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  },
  {
    id: 'text',
    label: 'Text',
    key: 'T',
    title: 'Add map or region label (T)',
    svg: '<path d="M5 6h14M12 6v13M9 19h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  },
  { divider: true },
  {
    id: 'line',
    label: 'Line',
    key: 'L',
    title: 'Draw straight road, wall, or arrow (L)',
    svg: '<line x1="5" y1="19" x2="19" y2="5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="5" cy="19" r="2" fill="currentColor"/><circle cx="19" cy="5" r="2" fill="currentColor"/>',
  },
  {
    id: 'curve',
    label: 'Curve',
    key: 'C',
    title: 'Draw bendable Bézier curve for rivers & routes (C)',
    svg: '<path d="M4 18Q12 2 20 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="8" r="2.2" fill="currentColor"/>',
  },
  {
    id: 'path',
    label: 'Sketch',
    key: 'P',
    title: 'Freehand smooth pen path (P)',
    svg: '<path d="M4 17c3-7 5-9 8-4s5 2 8-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  },
  {
    id: 'rect',
    label: 'Rectangle',
    key: 'R',
    title: 'Draw a rectangle — hold Ctrl for a perfect square (R)',
    svg: '<rect x="4" y="6" width="16" height="12" rx="2" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/>',
  },
  {
    id: 'ellipse',
    label: 'Ellipse',
    key: 'E',
    title: 'Draw an ellipse — hold Ctrl for a perfect circle (E)',
    svg: '<ellipse cx="12" cy="12" rx="9" ry="6.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/>',
  },
];

function renderIconTile(ic, activeIcon, color) {
  return `
    <button type="button" class="icon-tile ${activeIcon === ic.id ? 'is-active' : ''}" data-pick-icon="${ic.id}" style="color: ${color}">
      <svg viewBox="0 0 32 32" aria-hidden="true">${ic.svg}</svg>
      <span>${ic.name}</span>
    </button>
  `;
}

// Groups icons under their sub-category heading (e.g. Harvesting → Mining).
function renderIconGroups(icons, activeIcon, color) {
  const groups = [];
  for (const ic of icons) {
    const key = ic.sub || '';
    let g = groups.find((x) => x.key === key);
    if (!g) {
      g = { key, icons: [] };
      groups.push(g);
    }
    g.icons.push(ic);
  }
  return groups
    .map(
      (g) => `
      ${g.key ? `<h3 class="icon-sub-heading">${g.key}</h3>` : ''}
      <div class="icon-grid">${g.icons.map((ic) => renderIconTile(ic, activeIcon, color)).join('')}</div>
    `
    )
    .join('');
}

export function createToolRail({ railEl, optionsEl, store }) {
  let iconCategory = 'terrain';
  let pickerOpen = false;

  function renderRail() {
    const { ui } = store.getState();
    railEl.innerHTML = TOOLS.map((t) => {
      if (t.divider) return '<div class="rail-divider" role="separator"></div>';
      const active = ui.tool === t.id;
      return `
        <button
          id="tool-${t.id}"
          type="button"
          class="tool-btn ${active ? 'is-active' : ''}"
          data-tool="${t.id}"
          title="${t.title}"
          aria-pressed="${active}"
        >
          <span class="tool-kbd">${t.key}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">${t.svg}</svg>
          <span class="tool-btn-label">${t.label}</span>
        </button>
      `;
    }).join('');

    railEl.querySelectorAll('[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTool = btn.getAttribute('data-tool');
        if (nextTool === 'icon') {
          pickerOpen = ui.tool === 'icon' ? !pickerOpen : true;
        } else {
          pickerOpen = false;
        }
        store.setTool(nextTool);
      });
    });
  }

  function renderSwatches(activeColor, style) {
    return `
      <div class="swatch-row" role="group" aria-label="Ink color">
        ${PALETTE_KEYS.map(
          (key) => `
          <button
            type="button"
            class="swatch-btn ${activeColor === key ? 'is-active' : ''}"
            data-swatch="${key}"
            title="${PALETTE_LABELS[key]}"
            aria-label="${PALETTE_LABELS[key]}"
            style="background: ${resolveColor(key, style)}"
          ></button>
        `
        ).join('')}
      </div>
    `;
  }

  function renderOptions() {
    const { map, ui } = store.getState();
    const existingPopover = optionsEl.parentElement.querySelector('#icon-picker-popover');
    if (existingPopover) existingPopover.remove();

    if (ui.tool === 'select' || ui.tool === 'pan') {
      optionsEl.innerHTML = '';
      return;
    }

    let html = `<div class="opt-group"><span class="opt-label">Ink</span>${renderSwatches(ui.activeColor, map.style)}</div>`;

    if (ui.tool === 'icon') {
      const activeIconDef = getRpgIcon(ui.activeIcon);
      html += `
        <span class="opt-sep"></span>
        <div class="opt-group">
          <button id="btn-open-icon-picker" type="button" class="chip-btn ${pickerOpen ? 'is-active' : ''}">
            Icon: ${activeIconDef.name} ▾
          </button>
        </div>
        <span class="opt-sep"></span>
        <div class="opt-group">
          <span class="opt-label">Size</span>
          ${[
            ['S', 30],
            ['M', 42],
            ['L', 54],
            ['XL', 68],
          ]
            .map(
              ([lbl, sz]) =>
                `<button type="button" class="chip-btn ${ui.activeIconSize === sz ? 'is-active' : ''}" data-icon-size="${sz}">${lbl}</button>`
            )
            .join('')}
        </div>
      `;
    } else if (ui.tool === 'waypoint') {
      html += `
        <span class="opt-sep"></span>
        <div class="opt-group">
          <span class="opt-label">Next Stop</span>
          <span class="chip-btn is-active">#${store.nextWaypointOrder()}</span>
        </div>
      `;
    } else if (ui.tool === 'text') {
      html += `
        <span class="opt-sep"></span>
        <div class="opt-group">
          <span class="opt-label">Style</span>
          ${[
            ['label', 'Label'],
            ['region', 'Region'],
            ['note', 'Italic'],
          ]
            .map(
              ([v, lbl]) =>
                `<button type="button" class="chip-btn ${ui.activeTextVariant === v ? 'is-active' : ''}" data-text-variant="${v}">${lbl}</button>`
            )
            .join('')}
        </div>
        <span class="opt-sep"></span>
        <div class="opt-group">
          <span class="opt-label">Size</span>
          ${[14, 18, 24, 32]
            .map(
              (sz) =>
                `<button type="button" class="chip-btn ${ui.activeFontSize === sz ? 'is-active' : ''}" data-font-size="${sz}">${sz}</button>`
            )
            .join('')}
        </div>
      `;
    } else if (ui.tool === 'line' || ui.tool === 'curve' || ui.tool === 'path') {
      html += `
        <span class="opt-sep"></span>
        <div class="opt-group">
          <span class="opt-label">Stroke</span>
          ${[
            ['solid', 'Solid'],
            ['dashed', 'Dashed'],
            ['dotted', 'Dotted'],
          ]
            .map(
              ([st, lbl]) =>
                `<button type="button" class="chip-btn ${ui.activeStrokeStyle === st ? 'is-active' : ''}" data-stroke-style="${st}">${lbl}</button>`
            )
            .join('')}
        </div>
        <span class="opt-sep"></span>
        <div class="opt-group">
          <span class="opt-label">Width</span>
          ${[2, 3.5, 5.5]
            .map(
              (w, i) =>
                `<button type="button" class="chip-btn ${Math.abs(ui.activeStrokeWidth - w) < 0.6 ? 'is-active' : ''}" data-stroke-width="${w}">${['Fine', 'Med', 'Bold'][i]}</button>`
            )
            .join('')}
        </div>
      `;
      if (ui.tool === 'line' || ui.tool === 'curve') {
        html += `
          <span class="opt-sep"></span>
          <div class="opt-group">
            <span class="opt-label">Arrow</span>
            ${[
              ['none', 'None'],
              ['end', '→'],
              ['both', '↔'],
            ]
              .map(
                ([a, lbl]) =>
                  `<button type="button" class="chip-btn ${ui.activeArrow === a ? 'is-active' : ''}" data-arrow="${a}">${lbl}</button>`
              )
              .join('')}
          </div>
        `;
      }
    } else if (ui.tool === 'rect' || ui.tool === 'ellipse') {
      html += `
        <span class="opt-sep"></span>
        <div class="opt-group">
          <span class="opt-label">Fill</span>
          ${[
            ['none', 'Outline'],
            ['tint', 'Tint'],
            ['solid', 'Filled'],
          ]
            .map(
              ([f, lbl]) =>
                `<button type="button" class="chip-btn ${ui.activeFill === f ? 'is-active' : ''}" data-fill="${f}">${lbl}</button>`
            )
            .join('')}
        </div>
        <span class="opt-sep"></span>
        <span class="opt-hint">Hold <kbd>Ctrl</kbd> for ${ui.tool === 'rect' ? 'a square' : 'a circle'}</span>
      `;
    }

    optionsEl.innerHTML = html;

    // Bind option interactions
    optionsEl.querySelectorAll('[data-swatch]').forEach((btn) => {
      btn.addEventListener('click', () => store.setUI({ activeColor: btn.getAttribute('data-swatch') }));
    });
    optionsEl.querySelectorAll('[data-icon-size]').forEach((btn) => {
      btn.addEventListener('click', () => store.setUI({ activeIconSize: Number(btn.getAttribute('data-icon-size')) }));
    });
    optionsEl.querySelectorAll('[data-text-variant]').forEach((btn) => {
      btn.addEventListener('click', () => store.setUI({ activeTextVariant: btn.getAttribute('data-text-variant') }));
    });
    optionsEl.querySelectorAll('[data-font-size]').forEach((btn) => {
      btn.addEventListener('click', () => store.setUI({ activeFontSize: Number(btn.getAttribute('data-font-size')) }));
    });
    optionsEl.querySelectorAll('[data-stroke-style]').forEach((btn) => {
      btn.addEventListener('click', () => store.setUI({ activeStrokeStyle: btn.getAttribute('data-stroke-style') }));
    });
    optionsEl.querySelectorAll('[data-stroke-width]').forEach((btn) => {
      btn.addEventListener('click', () => store.setUI({ activeStrokeWidth: Number(btn.getAttribute('data-stroke-width')) }));
    });
    optionsEl.querySelectorAll('[data-arrow]').forEach((btn) => {
      btn.addEventListener('click', () => store.setUI({ activeArrow: btn.getAttribute('data-arrow') }));
    });
    optionsEl.querySelectorAll('[data-fill]').forEach((btn) => {
      btn.addEventListener('click', () => store.setUI({ activeFill: btn.getAttribute('data-fill') }));
    });

    optionsEl.querySelector('#btn-open-icon-picker')?.addEventListener('click', () => {
      pickerOpen = !pickerOpen;
      renderOptions();
    });

    if (ui.tool === 'icon' && pickerOpen) {
      const popover = document.createElement('div');
      popover.id = 'icon-picker-popover';
      popover.className = 'icon-picker-panel';
      const filteredIcons = RPG_ICONS.filter((ic) => ic.category === iconCategory);
      const swatchColor = resolveColor(ui.activeColor, map.style);

      popover.innerHTML = `
        <div class="icon-cat-tabs" role="tablist">
          ${ICON_CATEGORIES.map(
            (cat) => `
            <button type="button" class="icon-cat-tab ${cat.id === iconCategory ? 'is-active' : ''}" data-icon-cat="${cat.id}">
              ${cat.label}
            </button>
          `
          ).join('')}
        </div>
        <div class="icon-grid-scroll">
          ${renderIconGroups(filteredIcons, ui.activeIcon, swatchColor)}
        </div>
      `;

      popover.querySelectorAll('[data-icon-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          iconCategory = btn.getAttribute('data-icon-cat');
          renderOptions();
        });
      });

      popover.querySelectorAll('[data-pick-icon]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.setUI({ activeIcon: btn.getAttribute('data-pick-icon') });
          pickerOpen = false;
          renderOptions();
        });
      });

      optionsEl.parentElement.appendChild(popover);
    }
  }

  function render() {
    renderRail();
    renderOptions();
  }

  return { render };
}
