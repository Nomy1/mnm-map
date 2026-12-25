export const GRID_SIZE = 48;

export function screenToWorld(clientX, clientY, rect, viewport) {
  const sx = clientX - rect.left - rect.width / 2;
  const sy = clientY - rect.top - rect.height / 2;
  return {
    x: sx / viewport.zoom + viewport.x,
    y: sy / viewport.zoom + viewport.y,
  };
}

export function worldToScreen(wx, wy, rect, viewport) {
  return {
    x: (wx - viewport.x) * viewport.zoom + rect.width / 2,
    y: (wy - viewport.y) * viewport.zoom + rect.height / 2,
  };
}

export function snapPoint(x, y, gridMode, gridSize = GRID_SIZE) {
  if (gridMode === 'square') {
    return {
      x: Math.round(x / gridSize) * gridSize,
      y: Math.round(y / gridSize) * gridSize,
    };
  }
  if (gridMode === 'hex') {
    // Pointy-top axial rounding
    const rSize = gridSize * 0.65;
    const q = ((Math.sqrt(3) / 3) * x - (1 / 3) * y) / rSize;
    const r = ((2 / 3) * y) / rSize;
    const s = -q - r;

    let rq = Math.round(q);
    let rr = Math.round(r);
    let rs = Math.round(s);

    const dq = Math.abs(rq - q);
    const dr = Math.abs(rr - r);
    const ds = Math.abs(rs - s);

    if (dq > dr && dq > ds) {
      rq = -rr - rs;
    } else if (dr > ds) {
      rr = -rq - rs;
    }

    return {
      x: Math.round(rSize * Math.sqrt(3) * (rq + rr / 2) * 10) / 10,
      y: Math.round(rSize * (3 / 2) * rr * 10) / 10,
    };
  }
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

/**
 * Ramer-Douglas-Peucker polyline simplification for compact smooth freehand paths.
 */
export function simplifyPath(points, tolerance = 3.5) {
  if (!Array.isArray(points) || points.length <= 2) return points || [];

  const sqTol = tolerance * tolerance;
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;

  const stack = [[0, points.length - 1]];
  while (stack.length > 0) {
    const [first, last] = stack.pop();
    let maxDistSq = 0;
    let index = -1;

    for (let i = first + 1; i < last; i++) {
      const distSq = pointSegmentDistSq(points[i], points[first], points[last]);
      if (distSq > maxDistSq) {
        maxDistSq = distSq;
        index = i;
      }
    }

    if (maxDistSq > sqTol && index !== -1) {
      keep[index] = 1;
      stack.push([first, index], [index, last]);
    }
  }

  const out = [];
  for (let i = 0; i < points.length; i++) {
    if (keep[i]) out.push([Math.round(points[i][0] * 10) / 10, Math.round(points[i][1] * 10) / 10]);
  }
  return out;
}

function pointSegmentDistSq(p, a, b) {
  let x = a[0];
  let y = a[1];
  let dx = b[0] - x;
  let dy = b[1] - y;

  if (dx !== 0 || dy !== 0) {
    const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) {
      x = b[0];
      y = b[1];
    } else if (t > 0) {
      x += dx * t;
      y += dy * t;
    }
  }

  dx = p[0] - x;
  dy = p[1] - y;
  return dx * dx + dy * dy;
}

/**
 * Generates a smooth quadratic-midpoint SVG path string from an array of [x, y] points.
 */
export function pointsToSmoothSvgPath(points, closed = false) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0][0]} ${points[0][1]}`;
  if (points.length === 2) {
    return `M ${points[0][0]} ${points[0][1]} L ${points[1][0]} ${points[1][1]}${closed ? ' Z' : ''}`;
  }

  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i][0] + points[i + 1][0]) / 2;
    const midY = (points[i][1] + points[i + 1][1]) / 2;
    d += ` Q ${points[i][0]} ${points[i][1]} ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  if (closed) d += ' Z';
  return d;
}

export function buildShapePath(shape, x, y, w, h) {
  const hw = w / 2;
  const hh = h / 2;
  const cx = x + hw;
  const cy = y + hh;

  switch (shape) {
    case 'diamond':
      return `M ${cx} ${y} L ${x + w} ${cy} L ${cx} ${y + h} L ${x} ${cy} Z`;
    case 'hex': {
      const dx = w * 0.25;
      return [
        `M ${x + dx} ${y}`,
        `L ${x + w - dx} ${y}`,
        `L ${x + w} ${cy}`,
        `L ${x + w - dx} ${y + h}`,
        `L ${x + dx} ${y + h}`,
        `L ${x} ${cy} Z`,
      ].join(' ');
    }
    default:
      return '';
  }
}

/**
 * Builds a gentle sweeping curved journey trail connecting waypoints sorted by order.
 */
export function buildJourneyTrailSegments(waypoints) {
  if (!waypoints || waypoints.length < 2) return [];
  const sorted = waypoints.slice().sort((a, b) => a.order - b.order);
  const segments = [];

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    // Slight organic arc offset perpendicular to segment
    const bend = Math.min(36, len * 0.12) * (i % 2 === 0 ? -1 : 1);
    const nx = -dy / len;
    const ny = dx / len;
    const cx = (a.x + b.x) / 2 + nx * bend;
    const cy = (a.y + b.y) / 2 + ny * bend;

    segments.push({
      from: a,
      to: b,
      cx,
      cy,
      d: `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`,
      midX: 0.25 * a.x + 0.5 * cx + 0.25 * b.x,
      midY: 0.25 * a.y + 0.5 * cy + 0.25 * b.y,
      angleDeg: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
    });
  }

  return segments;
}

export function getElementBounds(el) {
  switch (el.type) {
    case 'icon': {
      const half = (el.size || 40) / 2;
      return {
        minX: el.x - half - 6,
        minY: el.y - half - 6,
        maxX: el.x + half + 6,
        maxY: el.y + half + (el.label ? 24 : 6),
      };
    }
    case 'waypoint':
      return {
        minX: el.x - 20,
        minY: el.y - 20,
        maxX: el.x + 20,
        maxY: el.y + (el.label ? 36 : 20),
      };
    case 'text': {
      const fontSize = el.fontSize || 18;
      const approxW = Math.max(40, (el.text || '').length * fontSize * 0.62);
      const halfW = approxW / 2;
      return {
        minX: el.x - halfW - 6,
        minY: el.y - fontSize * 0.9,
        maxX: el.x + halfW + 6,
        maxY: el.y + fontSize * 0.45,
      };
    }
    case 'line':
      return {
        minX: Math.min(el.x1, el.x2) - 8,
        minY: Math.min(el.y1, el.y2) - 8,
        maxX: Math.max(el.x1, el.x2) + 8,
        maxY: Math.max(el.y1, el.y2) + 8,
      };
    case 'curve':
      return {
        minX: Math.min(el.x1, el.cx, el.x2) - 8,
        minY: Math.min(el.y1, el.cy, el.y2) - 8,
        maxX: Math.max(el.x1, el.cx, el.x2) + 8,
        maxY: Math.max(el.y1, el.cy, el.y2) + 8,
      };
    case 'path': {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const [px, py] of el.points) {
        if (px < minX) minX = px;
        if (py < minY) minY = py;
        if (px > maxX) maxX = px;
        if (py > maxY) maxY = py;
      }
      return { minX: minX - 8, minY: minY - 8, maxX: maxX + 8, maxY: maxY + 8 };
    }
    case 'shape':
      return {
        minX: el.x,
        minY: el.y,
        maxX: el.x + el.w,
        maxY: el.y + el.h,
      };
    default:
      return { minX: -50, minY: -50, maxX: 50, maxY: 50 };
  }
}

export function getElementCenter(el) {
  const b = getElementBounds(el);
  return {
    x: (b.minX + b.maxX) / 2,
    y: (b.minY + b.maxY) / 2,
  };
}

export function getMapBounds(elements) {
  if (!elements || elements.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const el of elements) {
    const b = getElementBounds(el);
    if (b.minX < minX) minX = b.minX;
    if (b.minY < minY) minY = b.minY;
    if (b.maxX > maxX) maxX = b.maxX;
    if (b.maxY > maxY) maxY = b.maxY;
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(100, maxX - minX),
    height: Math.max(100, maxY - minY),
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}
