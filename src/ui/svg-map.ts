import { BODY, type BodyPart, type BodyView } from '../anatomy/body.ts';
import { applyTransform, polygonToPath, transformAttr } from '../lib/geom.ts';
import { rootColor } from './palette.ts';

export const MAP_WIDTH = 600;
export const MAP_HEIGHT = 740;
const VIEW_CENTER: Record<BodyView['id'], number> = { anterior: 150, posterior: 450 };
const VIEW_TOP = 24;

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function renderPart(part: BodyPart, viewId: string, mirror: boolean): string {
  const clipId = `clip-${viewId}-${part.id}`;
  const transform = [mirror ? 'scale(-1 1)' : '', transformAttr(part.transform)].filter(Boolean).join(' ');
  const silhouette = polygonToPath(part.silhouette);
  const regionPath = (root: string, d: string, overlay: boolean): string => {
    const interactive = root !== 'V';
    const cls = ['region', overlay ? 'is-overlay' : '', interactive ? '' : 'is-static'].filter(Boolean).join(' ');
    return `<path class="${cls}" d="${d}" fill="${rootColor(root as never)}"${interactive ? ` data-root="${root}"` : ''}/>`;
  };

  const base = part.regions
    .filter((r) => !r.overlay)
    .map((r) => regionPath(r.root, polygonToPath(r.poly), false))
    .join('');
  const overlays = part.regions
    .filter((r) => r.overlay)
    .map((r) => regionPath(r.root, polygonToPath(r.poly), true))
    .join('');
  const decorations = part.decorations
    .map((d) =>
      d.kind === 'circle'
        ? `<circle class="deco" cx="${d.cx}" cy="${d.cy}" r="${d.r}"/>`
        : `<path class="deco" d="${d.d}"/>`,
    )
    .join('');

  return (
    `<g class="part" data-part="${part.id}" transform="${transform}">` +
    `<path class="silhouette-fill" d="${silhouette}"/>` +
    `<g clip-path="url(#${clipId})">${base}</g>` +
    `<path class="silhouette-outline" d="${silhouette}"/>` +
    overlays +
    `<g class="decorations" aria-hidden="true">${decorations}</g>` +
    `</g>`
  );
}

function renderKeyPoints(view: BodyView): string {
  let out = '';
  for (const part of view.parts) {
    for (const kp of part.keyPoints) {
      const sides = part.bilateral ? [false, true] : [false];
      for (const mirror of sides) {
        const [x, y] = applyTransform(kp.at, part.transform, mirror);
        out += `<circle class="key-point" data-root="${kp.root}" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="3.2"/>`;
        if (!mirror) {
          // rótulo sempre à direita do ponto, fora de qualquer transformação (texto nunca espelhado)
          const pos = kp.label ?? 'right';
          const lx = pos === 'right' ? x + 6 : pos === 'left' ? x - 6 : x;
          const ly = pos === 'below' ? y + 13 : y + 3.5;
          const anchor = pos === 'right' ? 'start' : pos === 'left' ? 'end' : 'middle';
          out += `<text class="key-label" data-root="${kp.root}" x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" text-anchor="${anchor}">${esc(kp.root)}</text>`;
        }
      }
    }
  }
  return out;
}

function renderView(view: BodyView): string {
  const defs = view.parts
    .map((p) => `<clipPath id="clip-${view.id}-${p.id}"><path d="${polygonToPath(p.silhouette)}"/></clipPath>`)
    .join('');
  const parts = view.parts
    .map((p) => (p.bilateral ? renderPart(p, view.id, false) + renderPart(p, view.id, true) : renderPart(p, view.id, false)))
    .join('');
  const [left, right] = view.sides;
  return (
    `<g class="view" data-view="${view.id}" transform="translate(${VIEW_CENTER[view.id]} ${VIEW_TOP})">` +
    `<defs>${defs}</defs>` +
    `<text class="view-title" x="0" y="-8" text-anchor="middle">${esc(view.label)}</text>` +
    parts +
    `<g class="key-points">${renderKeyPoints(view)}</g>` +
    `<text class="side-label" x="-118" y="700" text-anchor="middle">${left}</text>` +
    `<text class="side-label" x="118" y="700" text-anchor="middle">${right}</text>` +
    `</g>`
  );
}

/** Gera o SVG completo (string pura, sem DOM: testável em Node). */
export function renderBodyMap(title = 'Mapa de dermátomos, vistas anterior e posterior'): string {
  return (
    `<svg class="body-map" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" role="img" aria-labelledby="map-title" xmlns="http://www.w3.org/2000/svg">` +
    `<title id="map-title">${esc(title)}</title>` +
    BODY.map(renderView).join('') +
    `</svg>`
  );
}
