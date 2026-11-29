import { ROOTS } from '../data/roots.ts';
import { ROOT_IDS, type NerveRoot, type RootId } from '../data/types.ts';
import { normalize } from '../lib/text.ts';

export interface SearchHit {
  root: RootId;
  score: number;
  /** Trecho que casou, para mostrar ao usuário. */
  match: string;
}

/** Interpreta entradas como "l5", "L 5", "s4", "s5", "s45" como identificador de raiz. */
export function parseRootId(input: string): RootId | null {
  const q = normalize(input).replace(/[\s-]/g, '').toUpperCase();
  if (q === 'S4' || q === 'S5' || q === 'S45') return 'S4-5';
  return (ROOT_IDS as readonly string[]).includes(q) ? (q as RootId) : null;
}

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function fields(root: NerveRoot): [string, number][] {
  return [
    ...root.keywords.map((k) => [k, 6] as [string, number]),
    [root.sensoryArea, 4],
    [root.keySensoryPoint, 3],
    [root.keyMuscle?.group ?? '', 5],
    [root.keyMuscle?.movement ?? '', 5],
    ...root.otherMuscles.map((m) => [m, 2] as [string, number]),
    ...root.reflexes.map((r) => [r.name, 4] as [string, number]),
    ...root.differentials.map((d) => [d, 1] as [string, number]),
  ];
}

/**
 * Busca por raiz ("L5"), sintoma ("pé caído"), músculo ("tríceps") ou reflexo ("aquileu").
 * Todos os termos da consulta precisam aparecer no mesmo campo.
 */
export function searchRoots(query: string, limit = 6): SearchHit[] {
  const q = normalize(query);
  if (q.length === 0) return [];
  const exact = parseRootId(q);
  if (exact) return [{ root: exact, score: 100, match: exact }];

  const terms = q.split(' ').filter((t) => t.length >= 2);
  if (terms.length === 0) return [];

  const hits: SearchHit[] = [];
  for (const root of ROOTS) {
    let best = 0;
    let match = '';
    for (const [text, weight] of fields(root)) {
      const norm = normalize(text);
      if (!terms.every((t) => norm.includes(t))) continue;
      const wordStart = terms.every((t) => new RegExp(`(^|[^a-z0-9])${escapeRegExp(t)}`).test(norm));
      const score = weight * (wordStart ? 2 : 1);
      if (score > best) {
        best = score;
        match = text;
      }
    }
    if (best > 0) hits.push({ root: root.id, score: best, match });
  }
  const order = new Map(ROOT_IDS.map((id, i) => [id, i]));
  return hits
    .sort((a, b) => b.score - a.score || order.get(a.root)! - order.get(b.root)!)
    .slice(0, limit);
}
