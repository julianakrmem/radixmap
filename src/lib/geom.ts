export type Point = readonly [x: number, y: number];
export type Polygon = readonly Point[];

/** Transformação rígida de uma parte do corpo: rotação em graus (sentido do SVG) seguida de translação. */
export interface Transform {
  tx: number;
  ty: number;
  rotate: number;
}

export const IDENTITY: Transform = { tx: 0, ty: 0, rotate: 0 };

/** Ray casting. Pontos exatamente sobre a borda podem cair de qualquer lado. */
export function pointInPolygon([x, y]: Point, poly: Polygon): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Aplica a transformação como o SVG faz em `translate(tx,ty) rotate(r)`. */
export function applyTransform([x, y]: Point, t: Transform, mirror = false): Point {
  const rad = (t.rotate * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const rx = x * cos - y * sin + t.tx;
  const ry = x * sin + y * cos + t.ty;
  return [mirror ? -rx : rx, ry];
}

export function transformAttr(t: Transform): string {
  const parts: string[] = [];
  if (t.tx !== 0 || t.ty !== 0) parts.push(`translate(${t.tx} ${t.ty})`);
  if (t.rotate !== 0) parts.push(`rotate(${t.rotate})`);
  return parts.join(' ');
}

const fmt = (n: number): string => (Math.round(n * 100) / 100).toString();

export function polygonToPath(poly: Polygon): string {
  if (poly.length === 0) return '';
  return `M${poly.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join('L')}Z`;
}

/** Espelha um contorno de meia figura (x ≥ 0) para obter o contorno completo e simétrico. */
export function mirrorHalfOutline(half: Polygon): Polygon {
  const left = [...half]
    .reverse()
    .filter(([x]) => x !== 0)
    .map(([x, y]) => [-x, y] as const);
  return [...half, ...left];
}

export function bbox(poly: Polygon): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of poly) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return { minX, minY, maxX, maxY };
}

/** Polígono aproximando uma elipse, útil para testes de pertinência. */
export function ellipsePolygon(cx: number, cy: number, rx: number, ry: number, steps = 48): Polygon {
  return Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * Math.PI * 2;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as const;
  });
}

/** Retângulo de cantos arredondados como polígono (para dedos). */
export function roundedRect(x1: number, y1: number, x2: number, y2: number): Polygon {
  const r = Math.min((x2 - x1) / 2, 2.4);
  const arc = (cx: number, cy: number, from: number): Point[] =>
    Array.from({ length: 5 }, (_, i) => {
      const a = from + (i / 4) * (Math.PI / 2);
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
    });
  return [
    ...arc(x2 - r, y1 + r, -Math.PI / 2),
    ...arc(x2 - r, y2 - r, 0),
    ...arc(x1 + r, y2 - r, Math.PI / 2),
    ...arc(x1 + r, y1 + r, Math.PI),
  ];
}
