import type { RootId } from '../data/types.ts';
import { parseRootId } from './search.ts';

export type Mode = 'explorar' | 'localizar' | 'quiz';

export interface Route {
  mode: Mode;
  root: RootId | null;
}

export const DEFAULT_ROUTE: Route = { mode: 'explorar', root: null };

/** "#/explorar/L5" → { mode: 'explorar', root: 'L5' }. Entradas inválidas caem no padrão. */
export function parseHash(hash: string): Route {
  const [mode, rootPart] = hash.replace(/^#\/?/, '').split('/');
  const decoded = rootPart ? decodeURIComponent(rootPart) : '';
  switch (mode) {
    case 'localizar':
    case 'quiz':
      return { mode, root: null };
    case 'explorar':
    case '':
    case undefined:
      return { mode: 'explorar', root: decoded ? parseRootId(decoded) : null };
    default: {
      // atalho: "#/L5"
      const root = parseRootId(mode);
      return root ? { mode: 'explorar', root } : DEFAULT_ROUTE;
    }
  }
}

export function formatHash(route: Route): string {
  if (route.mode !== 'explorar') return `#/${route.mode}`;
  return route.root ? `#/explorar/${encodeURIComponent(route.root)}` : '#/explorar';
}
