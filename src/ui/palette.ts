import { ROOTS } from '../data/roots.ts';
import type { RegionRoot } from '../anatomy/body.ts';
import type { Segment } from '../data/types.ts';

/**
 * Paleta clínica clara. Cada segmento tem um matiz; raízes vizinhas alternam luminosidade
 * para que faixas adjacentes sejam distinguíveis (inclusive em escala de cinza).
 */
const HUE: Record<Segment, number> = { cervical: 212, toracica: 176, lombar: 32, sacral: 328 };
const SAT: Record<Segment, number> = { cervical: 58, toracica: 38, lombar: 70, sacral: 42 };
const LIGHTNESS = [62, 76, 69] as const;

export const TRIGEMINAL_FILL = '#e4e2de';

const cache = new Map<RegionRoot, string>();

export function rootColor(root: RegionRoot): string {
  const hit = cache.get(root);
  if (hit) return hit;
  let color = TRIGEMINAL_FILL;
  if (root !== 'V') {
    const idx = ROOTS.findIndex((r) => r.id === root);
    const r = ROOTS[idx]!;
    const segIdx = ROOTS.filter((x) => x.segment === r.segment).findIndex((x) => x.id === root);
    color = `hsl(${HUE[r.segment] + (segIdx % 2) * 6} ${SAT[r.segment]}% ${LIGHTNESS[segIdx % 3]}%)`;
  }
  cache.set(root, color);
  return color;
}

export function segmentColor(segment: Segment): string {
  return `hsl(${HUE[segment]} ${SAT[segment]}% 45%)`;
}
