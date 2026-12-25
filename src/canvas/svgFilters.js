import { PALETTE_KEYS, resolveColor } from '../state/mapSchema.js';
import { GRID_SIZE } from './geometry.js';

export function buildSvgDefs(style = 'parchment') {
  const gridStroke =
    style === 'tabletop'
      ? 'rgba(54, 108, 156, 0.28)'
      : style === 'parchment'
        ? 'rgba(110, 78, 42, 0.16)'
        : 'rgba(100, 116, 139, 0.18)';

  const gridMajorStroke =
    style === 'tabletop'
      ? 'rgba(37, 84, 128, 0.42)'
      : style === 'parchment'
        ? 'rgba(92, 62, 32, 0.24)'
        : 'rgba(71, 85, 105, 0.24)';

  const hexR = GRID_SIZE * 0.65;
  const hexW = Math.sqrt(3) * hexR;
  const hexH = hexR * 3;
  const hw = hexW / 2;

  // Pointy-top hex tessellation tile
  const hexPath = [
    `M ${hw} 0 L ${hexW} ${hexR * 0.5} L ${hexW} ${hexR * 1.5} L ${hw} ${hexR * 2} L 0 ${hexR * 1.5} L 0 ${hexR * 0.5} Z`,
    `M ${hw} ${hexR * 2} L ${hw} ${hexH}`,
    `M 0 ${hexR * 1.5} L 0 ${hexH}`,
    `M ${hexW} ${hexR * 1.5} L ${hexW} ${hexH}`,
  ].join(' ');

  const arrowMarkers = PALETTE_KEYS.map((key) => {
    const color = resolveColor(key, style);
    return `
      <marker id="arrow-end-${key}" viewBox="0 0 12 12" refX="9.5" refY="6" markerWidth="7.5" markerHeight="7.5" orient="auto-start-reverse">
        <path d="M 1.5 2 L 10.5 6 L 1.5 10 L 3.8 6 Z" fill="${color}"/>
      </marker>
    `;
  }).join('');

  return `
    <defs>
      <filter id="ink-organic" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="noise"/>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.4" xChannelSelector="R" yChannelSelector="G"/>
      </filter>

      <filter id="pin-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="rgba(20, 14, 8, 0.26)"/>
      </filter>

      <pattern id="grid-square" width="${GRID_SIZE}" height="${GRID_SIZE}" patternUnits="userSpaceOnUse">
        <path d="M ${GRID_SIZE} 0 L 0 0 0 ${GRID_SIZE}" fill="none" stroke="${gridStroke}" stroke-width="1"/>
      </pattern>

      <pattern id="grid-square-major" width="${GRID_SIZE * 4}" height="${GRID_SIZE * 4}" patternUnits="userSpaceOnUse">
        <rect width="${GRID_SIZE * 4}" height="${GRID_SIZE * 4}" fill="url(#grid-square)"/>
        <path d="M ${GRID_SIZE * 4} 0 L 0 0 0 ${GRID_SIZE * 4}" fill="none" stroke="${gridMajorStroke}" stroke-width="1.2"/>
      </pattern>

      <pattern id="grid-hex" width="${hexW.toFixed(2)}" height="${hexH.toFixed(2)}" patternUnits="userSpaceOnUse">
        <path d="${hexPath}" fill="none" stroke="${gridStroke}" stroke-width="1.05"/>
      </pattern>

      ${arrowMarkers}
    </defs>
  `;
}

export function buildCompassRoseSvg() {
  return `
    <svg class="compass-rose" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" stroke-width="1.1" stroke-dasharray="2 3" opacity="0.5"/>
      <circle cx="60" cy="60" r="36" fill="none" stroke="currentColor" stroke-width="1" opacity="0.45"/>
      <path d="M60 12 L67 53 L60 60 Z" fill="currentColor" opacity="0.8"/>
      <path d="M60 12 L53 53 L60 60 Z" fill="currentColor" opacity="0.28"/>
      <path d="M60 108 L53 67 L60 60 Z" fill="currentColor" opacity="0.72"/>
      <path d="M60 108 L67 67 L60 60 Z" fill="currentColor" opacity="0.25"/>
      <path d="M108 60 L67 67 L60 60 Z" fill="currentColor" opacity="0.72"/>
      <path d="M108 60 L67 53 L60 60 Z" fill="currentColor" opacity="0.25"/>
      <path d="M12 60 L53 53 L60 60 Z" fill="currentColor" opacity="0.72"/>
      <path d="M12 60 L53 67 L60 60 Z" fill="currentColor" opacity="0.25"/>
      <path d="M28 28 L55 55 M92 28 L65 55 M92 92 L65 65 M28 92 L55 65" stroke="currentColor" stroke-width="1.1" opacity="0.45"/>
      <circle cx="60" cy="60" r="3.5" fill="currentColor"/>
      <text x="60" y="9" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor" letter-spacing="0.08em">N</text>
      <text x="60" y="118" text-anchor="middle" font-size="8" fill="currentColor" opacity="0.7">S</text>
      <text x="114" y="63" text-anchor="middle" font-size="8" fill="currentColor" opacity="0.7">E</text>
      <text x="6" y="63" text-anchor="middle" font-size="8" fill="currentColor" opacity="0.7">W</text>
    </svg>
  `;
}
