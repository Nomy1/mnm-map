import { resolveColor } from '../state/mapSchema.js';
import { getRpgIcon } from '../icons/rpgIcons.js';
import {
  screenToWorld,
  worldToScreen,
  snapPoint,
  simplifyPath,
  pointsToSmoothSvgPath,
  buildShapePath,
  buildJourneyTrailSegments,
  getElementBounds,
  getElementCenter,
  getMapBounds,
} from './geometry.js';
import { buildSvgDefs, buildCompassRoseSvg } from './svgFilters.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function strokeDashArray(strokeStyle, strokeWidth = 2.5) {
  if (strokeStyle === 'dashed') return `${Math.max(7, strokeWidth * 3)} ${Math.max(5, strokeWidth * 2.2)}`;
  if (strokeStyle === 'dotted') return `${Math.max(1.5, strokeWidth * 0.8)} ${Math.max(5, strokeWidth * 2.3)}`;
  return '';
}

function arrowAttrs(arrow, colorKey) {
  let attrs = '';
  if (arrow === 'end' || arrow === 'both') {
    attrs += ` marker-end="url(#arrow-end-${colorKey})"`;
  }
  if (arrow === 'both') {
    attrs += ` marker-start="url(#arrow-end-${colorKey})"`;
  }
  return attrs;
}

export function createMapCanvas({ viewportEl, hudEl, tooltipEl, store, onRequestEditText }) {
  let spaceDown = false;
  let interaction = null; // { mode, ... }
  let draftElement = null;
  let inlineEditor = null;
  let currentSvg = null;
  let pendingTextPoint = null;
  let iconLabelInput = null;

  viewportEl.innerHTML = `
    <svg id="map-svg" class="map-svg" tabindex="0" aria-label="RPG Map Canvas"></svg>
    <div id="compass-anchor" class="compass-anchor">${buildCompassRoseSvg()}</div>
  `;
  currentSvg = viewportEl.querySelector('#map-svg');

  function getWorldPoint(clientX, clientY, allowSnap = true) {
    const rect = viewportEl.getBoundingClientRect();
    const { map, ui } = store.getState();
    const raw = screenToWorld(clientX, clientY, rect, ui.viewport);
    if (allowSnap && ui.snapToGrid && map.grid !== 'none') {
      return snapPoint(raw.x, raw.y, map.grid, map.gridSize);
    }
    return { x: Math.round(raw.x * 10) / 10, y: Math.round(raw.y * 10) / 10 };
  }

  function renderHud() {
    const { map, ui } = store.getState();
    const pct = Math.round(ui.viewport.zoom * 100);
    hudEl.innerHTML = `
      <div class="hud-group" role="group" aria-label="Zoom and view controls">
        <button id="btn-zoom-out" class="hud-btn" type="button" title="Zoom out (-)" aria-label="Zoom out">−</button>
        <button id="btn-zoom-reset" class="hud-btn hud-zoom-readout" type="button" title="Reset zoom to 100%">${pct}%</button>
        <button id="btn-zoom-in" class="hud-btn" type="button" title="Zoom in (+)" aria-label="Zoom in">+</button>
        <span class="hud-sep"></span>
        <button id="btn-fit-map" class="hud-btn hud-btn-text" type="button" title="Fit entire map in view">Fit Map</button>
      </div>
      <div class="hud-group" role="group" aria-label="Grid and trail overlays">
        <button id="btn-cycle-grid" class="hud-btn hud-btn-text ${map.grid !== 'none' ? 'is-active' : ''}" type="button" title="Toggle square grid overlay">
          Grid: ${map.grid === 'none' ? 'Off' : 'Square'}
        </button>
        ${
          map.grid === 'square'
            ? `<button id="btn-grid-smaller" class="hud-btn" type="button" title="Smaller grid squares" aria-label="Smaller grid squares">−</button>
               <span class="hud-grid-size" title="Grid square size">${map.gridSize}px</span>
               <button id="btn-grid-larger" class="hud-btn" type="button" title="Larger grid squares" aria-label="Larger grid squares">+</button>`
            : ''
        }
        <button id="btn-toggle-snap" class="hud-btn hud-btn-text ${ui.snapToGrid ? 'is-active' : ''}" type="button" title="Snap placements to grid" ${map.grid === 'none' ? 'disabled' : ''}>
          Snap
        </button>
        <button id="btn-toggle-trail" class="hud-btn hud-btn-text ${map.showTrail ? 'is-active' : ''}" type="button" title="Toggle numbered journey trail">
          Trail
        </button>
      </div>
    `;

    hudEl.querySelector('#btn-zoom-out')?.addEventListener('click', () => zoomBy(0.82));
    hudEl.querySelector('#btn-zoom-in')?.addEventListener('click', () => zoomBy(1.22));
    hudEl.querySelector('#btn-zoom-reset')?.addEventListener('click', () => {
      store.setViewport({ zoom: 1 });
    });
    hudEl.querySelector('#btn-fit-map')?.addEventListener('click', () => fitToMap());
    hudEl.querySelector('#btn-cycle-grid')?.addEventListener('click', () => {
      store.setMapMeta({ grid: map.grid === 'none' ? 'square' : 'none' });
    });
    hudEl.querySelector('#btn-grid-smaller')?.addEventListener('click', () => {
      store.setMapMeta({ gridSize: map.gridSize - 8 });
    });
    hudEl.querySelector('#btn-grid-larger')?.addEventListener('click', () => {
      store.setMapMeta({ gridSize: map.gridSize + 8 });
    });
    hudEl.querySelector('#btn-toggle-snap')?.addEventListener('click', () => {
      store.setUI({ snapToGrid: !ui.snapToGrid });
    });
    hudEl.querySelector('#btn-toggle-trail')?.addEventListener('click', () => {
      store.setMapMeta({ showTrail: !map.showTrail });
    });
  }

  function zoomBy(factor, anchorClient = null) {
    const rect = viewportEl.getBoundingClientRect();
    const { viewport } = store.getState().ui;
    const nextZoom = Math.min(4, Math.max(0.2, viewport.zoom * factor));

    if (anchorClient && rect.width > 0) {
      const before = screenToWorld(anchorClient.x, anchorClient.y, rect, viewport);
      const sx = anchorClient.x - rect.left - rect.width / 2;
      const sy = anchorClient.y - rect.top - rect.height / 2;
      const nextX = before.x - sx / nextZoom;
      const nextY = before.y - sy / nextZoom;
      store.setViewport({ x: nextX, y: nextY, zoom: nextZoom });
    } else {
      store.setViewport({ zoom: nextZoom });
    }
  }

  function fitToMap() {
    const { map } = store.getState();
    const rect = viewportEl.getBoundingClientRect();
    const bounds = getMapBounds(map.elements);
    if (!bounds || rect.width < 60 || rect.height < 60) {
      store.setViewport({ x: 0, y: 0, zoom: 1 });
      return;
    }
    const padX = 140;
    const padY = 140;
    const zoomX = (rect.width - padX) / bounds.width;
    const zoomY = (rect.height - padY) / bounds.height;
    const zoom = Math.min(1.5, Math.max(0.25, Math.min(zoomX, zoomY)));
    store.setViewport({ x: bounds.cx, y: bounds.cy, zoom });
  }

  function focusElement(id) {
    const { map, ui } = store.getState();
    const el = map.elements.find((item) => item.id === id);
    if (!el) return;
    const center = getElementCenter(el);
    store.selectElement(id);
    store.setViewport({
      x: center.x,
      y: center.y,
      zoom: Math.max(0.95, Math.min(1.6, ui.viewport.zoom)),
    });
  }

  function renderElementMarkup(el, style, isSelected, isDraft = false) {
    const color = resolveColor(el.color, style);
    const organicFilter = style === 'parchment' ? ' filter="url(#ink-organic)"' : '';
    const hasNote = Boolean(el.note && el.note.trim());
    const dataAttrs = isDraft
      ? 'class="map-el is-draft"'
      : `class="map-el ${isSelected ? 'is-selected' : ''} ${hasNote ? 'has-note' : ''}" data-el-id="${escapeHtml(el.id)}"`;

    switch (el.type) {
      case 'shape': {
        const dash = strokeDashArray(el.strokeStyle, el.strokeWidth);
        const fillOpacity = el.fill === 'none' ? 0 : el.fill === 'solid' ? 0.34 : 0.14;
        const fillAttr = el.fill === 'none' ? 'none' : color;
        let geom = '';
        if (el.shape === 'rect') {
          const rx = style === 'modern' ? 8 : style === 'parchment' ? 3 : 2;
          geom = `<rect x="${el.x}" y="${el.y}" width="${el.w}" height="${el.h}" rx="${rx}" fill="${fillAttr}" fill-opacity="${fillOpacity}" stroke="${color}" stroke-width="${el.strokeWidth}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
        } else if (el.shape === 'ellipse') {
          geom = `<ellipse cx="${el.x + el.w / 2}" cy="${el.y + el.h / 2}" rx="${el.w / 2}" ry="${el.h / 2}" fill="${fillAttr}" fill-opacity="${fillOpacity}" stroke="${color}" stroke-width="${el.strokeWidth}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
        } else {
          const d = buildShapePath(el.shape, el.x, el.y, el.w, el.h);
          geom = `<path d="${d}" fill="${fillAttr}" fill-opacity="${fillOpacity}" stroke="${color}" stroke-width="${el.strokeWidth}" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
        }
        const labelSvg = el.label
          ? `<text x="${el.x + el.w / 2}" y="${el.y + el.h / 2 + 5}" text-anchor="middle" class="map-el-label shape-label" fill="${color}">${escapeHtml(el.label)}</text>`
          : '';
        const noteDot = hasNote
          ? `<circle cx="${el.x + el.w - 8}" cy="${el.y + 8}" r="4.5" class="note-pip" fill="${resolveColor('gold', style)}"/>`
          : '';
        return `<g ${dataAttrs}><g${organicFilter}>${geom}</g>${labelSvg}${noteDot}</g>`;
      }

      case 'line': {
        const dash = strokeDashArray(el.strokeStyle, el.strokeWidth);
        const arrows = arrowAttrs(el.arrow, el.color);
        const midX = (el.x1 + el.x2) / 2;
        const midY = (el.y1 + el.y2) / 2 - 10;
        const labelSvg = el.label
          ? `<text x="${midX}" y="${midY}" text-anchor="middle" class="map-el-label path-label" fill="${color}">${escapeHtml(el.label)}</text>`
          : '';
        return `
          <g ${dataAttrs}>
            <line x1="${el.x1}" y1="${el.y1}" x2="${el.x2}" y2="${el.y2}" stroke="transparent" stroke-width="${Math.max(16, el.strokeWidth + 12)}" stroke-linecap="round"/>
            <line x1="${el.x1}" y1="${el.y1}" x2="${el.x2}" y2="${el.y2}" stroke="${color}" stroke-width="${el.strokeWidth}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}${arrows}${organicFilter}/>
            ${labelSvg}
          </g>
        `;
      }

      case 'curve': {
        const dash = strokeDashArray(el.strokeStyle, el.strokeWidth);
        const arrows = arrowAttrs(el.arrow, el.color);
        const d = `M ${el.x1} ${el.y1} Q ${el.cx} ${el.cy} ${el.x2} ${el.y2}`;
        const midX = 0.25 * el.x1 + 0.5 * el.cx + 0.25 * el.x2;
        const midY = 0.25 * el.y1 + 0.5 * el.cy + 0.25 * el.y2 - 10;
        const labelSvg = el.label
          ? `<text x="${midX}" y="${midY}" text-anchor="middle" class="map-el-label path-label" fill="${color}">${escapeHtml(el.label)}</text>`
          : '';
        return `
          <g ${dataAttrs}>
            <path d="${d}" fill="none" stroke="transparent" stroke-width="${Math.max(16, el.strokeWidth + 12)}" stroke-linecap="round"/>
            <path d="${d}" fill="none" stroke="${color}" stroke-width="${el.strokeWidth}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}${arrows}${organicFilter}/>
            ${labelSvg}
          </g>
        `;
      }

      case 'path': {
        const dash = strokeDashArray(el.strokeStyle, el.strokeWidth);
        const d = pointsToSmoothSvgPath(el.points, el.closed);
        return `
          <g ${dataAttrs}>
            <path d="${d}" fill="none" stroke="transparent" stroke-width="${Math.max(16, el.strokeWidth + 12)}" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="${d}" fill="${el.closed ? color : 'none'}" fill-opacity="${el.closed ? 0.1 : 0}" stroke="${color}" stroke-width="${el.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"` : ''}${organicFilter}/>
          </g>
        `;
      }

      case 'icon': {
        const iconDef = getRpgIcon(el.icon);
        const size = el.size || 40;
        const half = size / 2;
        const badgeBg =
          style === 'parchment'
            ? 'rgba(244, 234, 206, 0.72)'
            : style === 'modern'
              ? 'rgba(255, 255, 255, 0.88)'
              : 'rgba(235, 243, 248, 0.84)';
        const labelSvg = el.label && !isSelected
          ? `<text x="0" y="${half + 15}" text-anchor="middle" class="map-el-label icon-label" fill="${resolveColor('ink', style)}">${escapeHtml(el.label)}</text>`
          : '';
        const noteBadge = hasNote
          ? `<g transform="translate(${half - 4}, ${-half + 4})" class="note-indicator">
               <circle r="6" fill="${resolveColor('gold', style)}" stroke="${badgeBg}" stroke-width="1.6"/>
               <path d="M-2.2 -1.2h4.4M-2.2 1.2h3" stroke="#fffdf7" stroke-width="1.3" stroke-linecap="round"/>
             </g>`
          : '';
        return `
          <g ${dataAttrs} transform="translate(${el.x}, ${el.y})" style="color: ${color}">
            <circle r="${half + 4}" fill="${badgeBg}" opacity="${style === 'modern' ? 0.92 : 0.78}" class="icon-halo"/>
            <svg x="${-half}" y="${-half}" width="${size}" height="${size}" viewBox="0 0 32 32" overflow="visible">
              ${iconDef.svg}
            </svg>
            ${noteBadge}
            ${labelSvg}
          </g>
        `;
      }

      case 'waypoint': {
        const pinFill = color;
        const ringColor =
          style === 'parchment' ? '#f6ecd3' : style === 'modern' ? '#ffffff' : '#ebf3f8';
        const labelSvg = el.label
          ? `<text x="0" y="30" text-anchor="middle" class="map-el-label waypoint-label" fill="${resolveColor('ink', style)}">${escapeHtml(el.label)}</text>`
          : '';
        const sessionSvg = el.session
          ? `<text x="0" y="-21" text-anchor="middle" class="waypoint-session-tag" fill="${color}">${escapeHtml(el.session)}</text>`
          : '';
        const notePip = hasNote
          ? `<circle cx="13" cy="-12" r="4.5" fill="${resolveColor('gold', style)}" stroke="${ringColor}" stroke-width="1.5"/>`
          : '';

        const pinBody =
          style === 'tabletop'
            ? `<rect x="-14" y="-14" width="28" height="28" rx="4" fill="${pinFill}" stroke="${ringColor}" stroke-width="2.2" filter="url(#pin-shadow)"/>`
            : `<circle r="15.5" fill="${pinFill}" stroke="${ringColor}" stroke-width="2.4" filter="url(#pin-shadow)"/>
               ${style === 'parchment' ? `<circle r="12" fill="none" stroke="${ringColor}" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="2 2"/>` : ''}`;

        return `
          <g ${dataAttrs} transform="translate(${el.x}, ${el.y})">
            ${pinBody}
            <text x="0" y="5" text-anchor="middle" class="waypoint-number" fill="#fffdf8">${el.order}</text>
            ${notePip}
            ${sessionSvg}
            ${labelSvg}
          </g>
        `;
      }

      case 'text': {
        const variantClass =
          el.variant === 'region'
            ? 'map-text-region'
            : el.variant === 'note'
              ? 'map-text-note'
              : 'map-text-label';
        const notePip = hasNote
          ? `<circle cx="0" cy="${-(el.fontSize || 18) - 2}" r="3.5" fill="${resolveColor('gold', style)}"/>`
          : '';
        return `
          <g ${dataAttrs} transform="translate(${el.x}, ${el.y})">
            <text x="0" y="0" text-anchor="middle" font-size="${el.fontSize || 18}" fill="${color}" class="${variantClass}">${escapeHtml(el.text)}</text>
            ${notePip}
          </g>
        `;
      }

      default:
        return '';
    }
  }

  function renderJourneyTrail(elements, style) {
    const waypoints = elements.filter((el) => el.type === 'waypoint');
    if (waypoints.length < 2) return '';
    const segments = buildJourneyTrailSegments(waypoints);
    const trailColor = resolveColor('crimson', style);

    return `
      <g class="journey-trail-layer" pointer-events="none">
        ${segments
          .map(
            (seg) => `
          <path d="${seg.d}" fill="none" stroke="${trailColor}" stroke-opacity="0.58" stroke-width="2.6" stroke-dasharray="8 6" stroke-linecap="round"/>
          <g transform="translate(${seg.midX}, ${seg.midY}) rotate(${seg.angleDeg})">
            <path d="M -5 -4 L 4 0 L -5 4" fill="none" stroke="${trailColor}" stroke-opacity="0.72" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        `
          )
          .join('')}
      </g>
    `;
  }

  function renderSelectionOverlay(el, zoom) {
    if (!el) return '';
    const inv = 1 / Math.max(0.35, zoom);
    const r = 6 * inv;
    const strokeW = 1.5 * inv;
    const b = getElementBounds(el);

    let handles = '';
    if (el.type === 'line') {
      handles = `
        <circle class="handle handle-point" data-handle="p1" cx="${el.x1}" cy="${el.y1}" r="${r}" stroke-width="${strokeW}"/>
        <circle class="handle handle-point" data-handle="p2" cx="${el.x2}" cy="${el.y2}" r="${r}" stroke-width="${strokeW}"/>
      `;
    } else if (el.type === 'curve') {
      handles = `
        <line class="handle-guide" x1="${el.x1}" y1="${el.y1}" x2="${el.cx}" y2="${el.cy}" stroke-width="${strokeW}"/>
        <line class="handle-guide" x1="${el.x2}" y1="${el.y2}" x2="${el.cx}" y2="${el.cy}" stroke-width="${strokeW}"/>
        <circle class="handle handle-point" data-handle="p1" cx="${el.x1}" cy="${el.y1}" r="${r}" stroke-width="${strokeW}"/>
        <circle class="handle handle-control" data-handle="ctrl" cx="${el.cx}" cy="${el.cy}" r="${r * 1.15}" stroke-width="${strokeW}"/>
        <circle class="handle handle-point" data-handle="p2" cx="${el.x2}" cy="${el.y2}" r="${r}" stroke-width="${strokeW}"/>
      `;
    } else if (el.type === 'shape') {
      handles = `
        <rect class="selection-box" x="${el.x - 4 * inv}" y="${el.y - 4 * inv}" width="${el.w + 8 * inv}" height="${el.h + 8 * inv}" stroke-width="${strokeW}"/>
        <circle class="handle handle-resize" data-handle="nw" cx="${el.x}" cy="${el.y}" r="${r}" stroke-width="${strokeW}"/>
        <circle class="handle handle-resize" data-handle="ne" cx="${el.x + el.w}" cy="${el.y}" r="${r}" stroke-width="${strokeW}"/>
        <circle class="handle handle-resize" data-handle="sw" cx="${el.x}" cy="${el.y + el.h}" r="${r}" stroke-width="${strokeW}"/>
        <circle class="handle handle-resize" data-handle="se" cx="${el.x + el.w}" cy="${el.y + el.h}" r="${r}" stroke-width="${strokeW}"/>
      `;
    } else if (el.type === 'icon') {
      const half = (el.size || 40) / 2;
      const edge = half + 6;
      handles = `
        <rect class="selection-box" x="${el.x - edge}" y="${el.y - edge}" width="${edge * 2}" height="${edge * 2}" rx="${4 * inv}" stroke-width="${strokeW}"/>
        <g class="handle-corner" data-handle="scale" transform="translate(${el.x + edge}, ${el.y + edge}) scale(${inv})">
          <title>Drag to resize</title>
          <rect x="-9" y="-9" width="18" height="18" rx="4" stroke-width="1.5"/>
          <path d="M-4 4L4 -4M0 -4H4V0M0 4H-4V0" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      `;
    } else {
      handles = `
        <rect class="selection-box" x="${b.minX}" y="${b.minY}" width="${b.maxX - b.minX}" height="${b.maxY - b.minY}" rx="${4 * inv}" stroke-width="${strokeW}"/>
      `;
    }

    return `<g class="selection-overlay">${handles}</g>`;
  }

  // Editable name shown directly under the selected icon on the map.
  function syncIconLabelEditor() {
    const { ui, selectedElement } = store.getState();
    const el = ui.tool === 'select' && selectedElement?.type === 'icon' ? selectedElement : null;

    if (!el) {
      if (iconLabelInput) {
        iconLabelInput.remove();
        iconLabelInput = null;
      }
      return;
    }

    if (!iconLabelInput) {
      const input = document.createElement('input');
      input.type = 'text';
      input.id = 'icon-label-input';
      input.className = 'icon-label-input';
      input.maxLength = 80;
      input.placeholder = 'Name this icon…';
      input.setAttribute('aria-label', 'Icon name');
      let snapshotted = false;
      input.addEventListener('focus', () => {
        snapshotted = false;
      });
      input.addEventListener('input', () => {
        if (!snapshotted) {
          store.snapshotForDrag(); // one undo step per editing session
          snapshotted = true;
        }
        store.updateElement(input.dataset.elId, { label: input.value }, false);
      });
      input.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Enter' || e.key === 'Escape') input.blur();
      });
      viewportEl.appendChild(input);
      iconLabelInput = input;
    }

    const rect = viewportEl.getBoundingClientRect();
    const pos = worldToScreen(el.x, el.y, rect, ui.viewport);
    const half = (el.size || 40) / 2;
    iconLabelInput.style.left = `${pos.x}px`;
    iconLabelInput.style.top = `${pos.y + (half + 6) * ui.viewport.zoom + 6}px`;

    const sameElement = iconLabelInput.dataset.elId === el.id;
    iconLabelInput.dataset.elId = el.id;
    if (!sameElement || document.activeElement !== iconLabelInput) {
      iconLabelInput.value = el.label || '';
    }
  }

  function render() {
    const { map, ui, selectedElement } = store.getState();
    const rect = viewportEl.getBoundingClientRect();
    const width = Math.max(300, rect.width || window.innerWidth);
    const height = Math.max(300, rect.height || window.innerHeight);

    const viewW = width / ui.viewport.zoom;
    const viewH = height / ui.viewport.zoom;
    const minX = ui.viewport.x - viewW / 2;
    const minY = ui.viewport.y - viewH / 2;

    currentSvg.setAttribute('viewBox', `${minX.toFixed(2)} ${minY.toFixed(2)} ${viewW.toFixed(2)} ${viewH.toFixed(2)}`);

    // Cursor state
    viewportEl.dataset.tool = spaceDown ? 'pan' : ui.tool;
    viewportEl.classList.toggle('is-panning', interaction?.mode === 'pan');

    const gridFill =
      map.grid === 'square' ? 'url(#grid-square-major)' : '';

    const pad = Math.max(viewW, viewH) * 0.5;
    const gridRect = gridFill
      ? `<rect class="infinite-grid" x="${(minX - pad).toFixed(1)}" y="${(minY - pad).toFixed(1)}" width="${(viewW + pad * 2).toFixed(1)}" height="${(viewH + pad * 2).toFixed(1)}" fill="${gridFill}" pointer-events="none"/>`
      : '';

    const trailMarkup = map.showTrail ? renderJourneyTrail(map.elements, map.style) : '';
    const elementsMarkup = map.elements
      .map((el) => renderElementMarkup(el, map.style, el.id === ui.selectedId, false))
      .join('');
    const draftMarkup = draftElement ? renderElementMarkup(draftElement, map.style, false, true) : '';
    const selectionMarkup =
      ui.tool === 'select' && selectedElement
        ? renderSelectionOverlay(selectedElement, ui.viewport.zoom)
        : '';

    currentSvg.innerHTML = `
      ${buildSvgDefs(map.style, map.gridSize)}
      ${gridRect}
      ${trailMarkup}
      <g class="elements-layer">${elementsMarkup}</g>
      ${draftMarkup}
      ${selectionMarkup}
    `;

    renderHud();
    syncIconLabelEditor();
  }

  function showInlineTextInput(worldPt, initialValue = '', existingId = null) {
    closeInlineTextInput();
    const rect = viewportEl.getBoundingClientRect();
    const { ui } = store.getState();
    const screenPt = worldToScreen(worldPt.x, worldPt.y, rect, ui.viewport);

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'inline-canvas-input';
    input.id = 'inline-text-input';
    input.value = initialValue;
    input.maxLength = 200;
    input.placeholder = 'Type map label…';
    input.setAttribute('aria-label', 'Map text label');
    input.style.left = `${Math.max(16, Math.min(rect.width - 216, screenPt.x - 100))}px`;
    input.style.top = `${Math.max(16, Math.min(rect.height - 44, screenPt.y - 18))}px`;

    viewportEl.appendChild(input);
    inlineEditor = input;
    input.focus();
    input.select();

    // Commit/cancel exactly once. Removing the input fires "blur", which would
    // otherwise run the commit a second time (duplicating the label or
    // committing text after Escape).
    let finished = false;
    const finish = (shouldCommit) => {
      if (finished) return;
      finished = true;
      const text = input.value.trim();
      closeInlineTextInput();
      if (!shouldCommit || !text) return;
      if (existingId) {
        store.updateElement(existingId, { text });
      } else {
        const s = store.getState().ui;
        store.addElement({
          type: 'text',
          x: worldPt.x,
          y: worldPt.y,
          text,
          fontSize: s.activeFontSize,
          color: s.activeColor,
          variant: s.activeTextVariant,
          note: '',
        });
      }
    };

    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') finish(true);
      if (e.key === 'Escape') finish(false);
    });
    input.addEventListener('blur', () => finish(true));
  }

  function closeInlineTextInput() {
    if (inlineEditor && inlineEditor.parentNode) {
      inlineEditor.parentNode.removeChild(inlineEditor);
    }
    inlineEditor = null;
  }

  function updateHoverTooltip(e) {
    if (interaction) {
      tooltipEl.hidden = true;
      return;
    }
    const targetEl = e.target.closest?.('[data-el-id]');
    if (!targetEl) {
      tooltipEl.hidden = true;
      return;
    }
    const id = targetEl.getAttribute('data-el-id');
    const el = store.getState().map.elements.find((item) => item.id === id);
    if (!el || (!el.note?.trim() && el.type !== 'waypoint')) {
      tooltipEl.hidden = true;
      return;
    }

    const title =
      el.type === 'waypoint'
        ? `#${el.order} ${el.label || 'Journey Stop'}`
        : el.label || el.text || getRpgIcon(el.icon)?.name || 'Location';

    tooltipEl.innerHTML = `
      <div class="tooltip-head">
        <strong>${escapeHtml(title)}</strong>
        ${el.session ? `<span class="tooltip-session">${escapeHtml(el.session)}</span>` : ''}
      </div>
      ${el.note ? `<p class="tooltip-body">${escapeHtml(el.note)}</p>` : '<p class="tooltip-empty">Click to add journey notes…</p>'}
    `;

    const stageRect = viewportEl.getBoundingClientRect();
    const x = Math.min(stageRect.width - 270, Math.max(12, e.clientX - stageRect.left + 16));
    const y = Math.min(stageRect.height - 130, Math.max(12, e.clientY - stageRect.top + 16));
    tooltipEl.style.left = `${x}px`;
    tooltipEl.style.top = `${y}px`;
    tooltipEl.hidden = false;
  }

  // Pointer event handlers
  currentSvg.addEventListener('pointerdown', (e) => {
    if (inlineEditor) return;
    currentSvg.focus({ preventScroll: true });
    tooltipEl.hidden = true;

    const { ui, map } = store.getState();

    // Pan with middle mouse, spacebar, or pan tool
    if (e.button === 1 || spaceDown || ui.tool === 'pan') {
      e.preventDefault();
      currentSvg.setPointerCapture(e.pointerId);
      interaction = {
        mode: 'pan',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startViewX: ui.viewport.x,
        startViewY: ui.viewport.y,
      };
      viewportEl.classList.add('is-panning');
      return;
    }

    if (e.button !== 0) return;

    const handleNode = e.target.closest?.('[data-handle]');
    if (handleNode && ui.tool === 'select' && ui.selectedId) {
      e.preventDefault();
      const el = map.elements.find((item) => item.id === ui.selectedId);
      if (!el) return;
      currentSvg.setPointerCapture(e.pointerId);
      store.snapshotForDrag();
      interaction = {
        mode: 'handle',
        handle: handleNode.getAttribute('data-handle'),
        elId: el.id,
        origin: JSON.parse(JSON.stringify(el)),
      };
      return;
    }

    const pt = getWorldPoint(e.clientX, e.clientY, true);

    if (ui.tool === 'select') {
      const hitNode = e.target.closest?.('[data-el-id]');
      if (hitNode) {
        const elId = hitNode.getAttribute('data-el-id');
        store.selectElement(elId);
        const el = store.getState().map.elements.find((item) => item.id === elId);
        if (el) {
          currentSvg.setPointerCapture(e.pointerId);
          interaction = {
            mode: 'drag-el',
            elId,
            startWorld: getWorldPoint(e.clientX, e.clientY, false),
            origin: JSON.parse(JSON.stringify(el)),
            moved: false,
          };
        }
      } else {
        store.selectElement(null);
      }
      return;
    }

    if (ui.tool === 'icon') {
      const iconDef = getRpgIcon(ui.activeIcon);
      store.addElement({
        type: 'icon',
        icon: iconDef.id,
        x: pt.x,
        y: pt.y,
        size: ui.activeIconSize,
        color: ui.activeColor,
        label: '',
        note: '',
        session: '',
      });
      return;
    }

    if (ui.tool === 'waypoint') {
      const order = store.nextWaypointOrder();
      store.addElement({
        type: 'waypoint',
        x: pt.x,
        y: pt.y,
        order,
        color: ui.activeColor === 'ink' ? 'crimson' : ui.activeColor,
        label: `Stop ${order}`,
        session: '',
        note: '',
      });
      return;
    }

    if (ui.tool === 'text') {
      // Opening the editor right now would lose: the browser moves focus to the
      // SVG after this pointerdown handler, blurring the new input (which then
      // commits an empty label and closes). Open it on pointerup instead.
      e.preventDefault();
      pendingTextPoint = pt;
      return;
    }

    if (ui.tool === 'line' || ui.tool === 'curve' || ui.tool === 'rect' || ui.tool === 'ellipse' || ui.tool === 'path') {
      e.preventDefault();
      currentSvg.setPointerCapture(e.pointerId);
      interaction = {
        mode: 'draw',
        tool: ui.tool,
        start: pt,
        points: [[pt.x, pt.y]],
      };
      if (ui.tool === 'line') {
        draftElement = {
          type: 'line',
          x1: pt.x,
          y1: pt.y,
          x2: pt.x,
          y2: pt.y,
          color: ui.activeColor,
          strokeWidth: ui.activeStrokeWidth,
          strokeStyle: ui.activeStrokeStyle,
          arrow: ui.activeArrow,
          label: '',
          note: '',
        };
      } else if (ui.tool === 'curve') {
        draftElement = {
          type: 'curve',
          x1: pt.x,
          y1: pt.y,
          cx: pt.x,
          cy: pt.y,
          x2: pt.x,
          y2: pt.y,
          color: ui.activeColor,
          strokeWidth: ui.activeStrokeWidth,
          strokeStyle: ui.activeStrokeStyle,
          arrow: ui.activeArrow,
          label: '',
          note: '',
        };
      } else if (ui.tool === 'path') {
        draftElement = {
          type: 'path',
          points: [[pt.x, pt.y]],
          color: ui.activeColor,
          strokeWidth: ui.activeStrokeWidth,
          strokeStyle: ui.activeStrokeStyle,
          closed: false,
          label: '',
          note: '',
        };
      } else if (ui.tool === 'rect' || ui.tool === 'ellipse') {
        draftElement = {
          type: 'shape',
          shape: ui.tool,
          x: pt.x,
          y: pt.y,
          w: 1,
          h: 1,
          color: ui.activeColor,
          fill: ui.activeFill,
          strokeWidth: ui.activeStrokeWidth,
          strokeStyle: ui.activeStrokeStyle === 'dotted' ? 'dashed' : ui.activeStrokeStyle,
          label: '',
          note: '',
        };
      }
      render();
    }
  });

  currentSvg.addEventListener('pointermove', (e) => {
    if (!interaction) {
      updateHoverTooltip(e);
      return;
    }

    const { ui, map } = store.getState();

    if (interaction.mode === 'pan') {
      const dx = (e.clientX - interaction.startClientX) / ui.viewport.zoom;
      const dy = (e.clientY - interaction.startClientY) / ui.viewport.zoom;
      store.setViewport({
        x: interaction.startViewX - dx,
        y: interaction.startViewY - dy,
      });
      return;
    }

    if (interaction.mode === 'drag-el') {
      const cur = getWorldPoint(e.clientX, e.clientY, false);
      const dx = cur.x - interaction.startWorld.x;
      const dy = cur.y - interaction.startWorld.y;
      if (!interaction.moved && Math.hypot(dx, dy) < 2) return;
      if (!interaction.moved) {
        store.snapshotForDrag();
        interaction.moved = true;
      }

      const o = interaction.origin;
      const snap = (x, y) => (ui.snapToGrid && map.grid !== 'none' ? snapPoint(x, y, map.grid, map.gridSize) : { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });

      if ('x' in o && 'y' in o) {
        const s = snap(o.x + dx, o.y + dy);
        store.updateElement(interaction.elId, { x: s.x, y: s.y }, false);
      } else if (o.type === 'line') {
        const p1 = snap(o.x1 + dx, o.y1 + dy);
        const sdx = p1.x - o.x1;
        const sdy = p1.y - o.y1;
        store.updateElement(
          interaction.elId,
          { x1: p1.x, y1: p1.y, x2: Math.round((o.x2 + sdx) * 10) / 10, y2: Math.round((o.y2 + sdy) * 10) / 10 },
          false
        );
      } else if (o.type === 'curve') {
        const p1 = snap(o.x1 + dx, o.y1 + dy);
        const sdx = p1.x - o.x1;
        const sdy = p1.y - o.y1;
        store.updateElement(
          interaction.elId,
          {
            x1: p1.x,
            y1: p1.y,
            cx: Math.round((o.cx + sdx) * 10) / 10,
            cy: Math.round((o.cy + sdy) * 10) / 10,
            x2: Math.round((o.x2 + sdx) * 10) / 10,
            y2: Math.round((o.y2 + sdy) * 10) / 10,
          },
          false
        );
      } else if (o.type === 'path') {
        store.updateElement(
          interaction.elId,
          {
            points: o.points.map(([px, py]) => [
              Math.round((px + dx) * 10) / 10,
              Math.round((py + dy) * 10) / 10,
            ]),
          },
          false
        );
      }
      return;
    }

    if (interaction.mode === 'handle') {
      const pt = getWorldPoint(e.clientX, e.clientY, true);
      const o = interaction.origin;
      const h = interaction.handle;

      if (o.type === 'line' || o.type === 'curve') {
        if (h === 'p1') store.updateElement(interaction.elId, { x1: pt.x, y1: pt.y }, false);
        if (h === 'p2') store.updateElement(interaction.elId, { x2: pt.x, y2: pt.y }, false);
        if (h === 'ctrl') store.updateElement(interaction.elId, { cx: pt.x, cy: pt.y }, false);
      } else if (o.type === 'shape') {
        let x1 = o.x;
        let y1 = o.y;
        let x2 = o.x + o.w;
        let y2 = o.y + o.h;
        if (h.includes('w')) x1 = pt.x;
        if (h.includes('e')) x2 = pt.x;
        if (h.includes('n')) y1 = pt.y;
        if (h.includes('s')) y2 = pt.y;
        const nx = Math.min(x1, x2);
        const ny = Math.min(y1, y2);
        const nw = Math.max(16, Math.abs(x2 - x1));
        const nh = Math.max(16, Math.abs(y2 - y1));
        store.updateElement(interaction.elId, { x: nx, y: ny, w: nw, h: nh }, false);
      } else if (o.type === 'icon' && h === 'scale') {
        // The handle sits on the selection box corner, (half + 6) from the center on both axes.
        const dist = Math.hypot(pt.x - o.x, pt.y - o.y);
        const nextSize = Math.round(Math.min(92, Math.max(22, 2 * (dist / Math.SQRT2 - 6))));
        store.updateElement(interaction.elId, { size: nextSize }, false);
      }
      return;
    }

    if (interaction.mode === 'draw' && draftElement) {
      const pt = getWorldPoint(e.clientX, e.clientY, interaction.tool !== 'path');
      if (interaction.tool === 'line') {
        draftElement.x2 = pt.x;
        draftElement.y2 = pt.y;
      } else if (interaction.tool === 'curve') {
        draftElement.x2 = pt.x;
        draftElement.y2 = pt.y;
        const dx = pt.x - draftElement.x1;
        const dy = pt.y - draftElement.y1;
        const len = Math.hypot(dx, dy) || 1;
        const bend = Math.min(70, len * 0.25);
        draftElement.cx = Math.round(((draftElement.x1 + pt.x) / 2 - (dy / len) * bend) * 10) / 10;
        draftElement.cy = Math.round(((draftElement.y1 + pt.y) / 2 + (dx / len) * bend) * 10) / 10;
      } else if (interaction.tool === 'path') {
        const last = interaction.points[interaction.points.length - 1];
        if (Math.hypot(pt.x - last[0], pt.y - last[1]) >= 4) {
          interaction.points.push([pt.x, pt.y]);
          draftElement.points = interaction.points;
        }
      } else if (interaction.tool === 'rect' || interaction.tool === 'ellipse') {
        const dx = pt.x - interaction.start.x;
        const dy = pt.y - interaction.start.y;
        let w = Math.abs(dx);
        let h = Math.abs(dy);
        if (e.ctrlKey || e.shiftKey) {
          // Holding Ctrl (or Shift) constrains to a square / circle.
          w = h = Math.max(w, h);
        }
        draftElement.x = dx < 0 ? interaction.start.x - w : interaction.start.x;
        draftElement.y = dy < 0 ? interaction.start.y - h : interaction.start.y;
        draftElement.w = Math.max(4, w);
        draftElement.h = Math.max(4, h);
      }
      render();
    }
  });

  function finishInteraction(e) {
    if (pendingTextPoint) {
      const pt = pendingTextPoint;
      pendingTextPoint = null;
      if (e && e.type === 'pointerup') {
        setTimeout(() => showInlineTextInput(pt, '', null), 0);
      }
      return;
    }
    if (!interaction) return;
    if (e && currentSvg.hasPointerCapture?.(e.pointerId)) {
      currentSvg.releasePointerCapture(e.pointerId);
    }

    const done = interaction;
    interaction = null;
    viewportEl.classList.remove('is-panning');

    if (done.mode === 'draw' && draftElement) {
      const toCommit = draftElement;
      draftElement = null;

      if (toCommit.type === 'line' || toCommit.type === 'curve') {
        if (Math.hypot(toCommit.x2 - toCommit.x1, toCommit.y2 - toCommit.y1) >= 10) {
          store.addElement(toCommit, true);
          if (toCommit.type === 'curve') {
            // Switch to select so the user can immediately sculpt the Bézier control handle!
            store.setUI({ tool: 'select' });
          }
        } else {
          render();
        }
      } else if (toCommit.type === 'shape') {
        if (toCommit.w >= 12 || toCommit.h >= 12) {
          toCommit.w = Math.max(18, toCommit.w);
          toCommit.h = Math.max(18, toCommit.h);
          store.addElement(toCommit, true);
        } else {
          render();
        }
      } else if (toCommit.type === 'path') {
        if (toCommit.points.length >= 2) {
          toCommit.points = simplifyPath(toCommit.points, 3.2);
          if (toCommit.points.length >= 2) {
            store.addElement(toCommit, true);
          } else {
            render();
          }
        } else {
          render();
        }
      }
    }
  }

  currentSvg.addEventListener('pointerup', finishInteraction);
  currentSvg.addEventListener('pointercancel', finishInteraction);
  currentSvg.addEventListener('pointerleave', () => {
    tooltipEl.hidden = true;
  });

  // Double-click to edit text inline or jump to label field
  currentSvg.addEventListener('dblclick', (e) => {
    const hitNode = e.target.closest?.('[data-el-id]');
    if (!hitNode) return;
    const id = hitNode.getAttribute('data-el-id');
    const el = store.getState().map.elements.find((item) => item.id === id);
    if (!el) return;
    if (el.type === 'text') {
      showInlineTextInput({ x: el.x, y: el.y }, el.text, el.id);
    } else if (onRequestEditText) {
      onRequestEditText(el);
    }
  });

  // Wheel zoom around cursor
  viewportEl.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      zoomBy(factor, { x: e.clientX, y: e.clientY });
    },
    { passive: false }
  );

  // Spacebar temporary pan
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !isTypingTarget(e.target)) {
      e.preventDefault();
      if (!spaceDown) {
        spaceDown = true;
        viewportEl.dataset.tool = 'pan';
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && spaceDown) {
      spaceDown = false;
      viewportEl.dataset.tool = store.getState().ui.tool;
    }
  });

  const resizeObserver = new ResizeObserver(() => render());
  resizeObserver.observe(viewportEl);

  return {
    render,
    fitToMap,
    focusElement,
    zoomBy,
  };
}

function isTypingTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}
