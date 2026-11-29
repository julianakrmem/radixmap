import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BODY, rootsInMap, type BodyPart, type RegionRoot } from '../src/anatomy/body.ts';
import { ROOT_IDS } from '../src/data/types.ts';
import { applyTransform, bbox, pointInPolygon, type Point } from '../src/lib/geom.ts';

/** Raiz visível num ponto local da parte: overlays por cima, depois regiões recortadas pela silhueta. */
function rootAtLocal(part: BodyPart, p: Point): RegionRoot | null {
  const overlays = part.regions.filter((r) => r.overlay);
  for (let i = overlays.length - 1; i >= 0; i--) if (pointInPolygon(p, overlays[i]!.poly)) return overlays[i]!.root;
  if (!pointInPolygon(p, part.silhouette)) return null;
  const hits = part.regions.filter((r) => !r.overlay && pointInPolygon(p, r.poly));
  return hits.length === 1 ? hits[0]!.root : null;
}

/** Converte um ponto absoluto (da vista) para o sistema local da parte, testando os dois lados. */
function toLocal(part: BodyPart, [x, y]: Point, mirror: boolean): Point {
  const px = mirror ? -x : x;
  const rad = (-part.transform.rotate * Math.PI) / 180;
  const dx = px - part.transform.tx;
  const dy = y - part.transform.ty;
  return [dx * Math.cos(rad) - dy * Math.sin(rad), dx * Math.sin(rad) + dy * Math.cos(rad)];
}

function covers(part: BodyPart, abs: Point): boolean {
  const sides = part.bilateral ? [false, true] : [false];
  return sides.some((m) => {
    const p = toLocal(part, abs, m);
    return pointInPolygon(p, part.silhouette) || part.regions.some((r) => r.overlay && pointInPolygon(p, r.poly));
  });
}

describe('modelo do corpo', () => {
  it('toda raiz tem ao menos uma região no mapa', () => {
    const inMap = rootsInMap();
    for (const id of ROOT_IDS) assert.ok(inMap.has(id), `${id} sem região`);
  });

  it('cada raiz tem exatamente um ponto-chave', () => {
    const counts = new Map<string, number>();
    for (const v of BODY) for (const p of v.parts) for (const k of p.keyPoints) counts.set(k.root, (counts.get(k.root) ?? 0) + 1);
    for (const id of ROOT_IDS) assert.equal(counts.get(id), 1, `${id}: ${counts.get(id) ?? 0} pontos-chave`);
  });

  for (const view of BODY) {
    for (const [partIndex, part] of view.parts.entries()) {
      for (const kp of part.keyPoints) {
        it(`${view.id}: ponto-chave ${kp.root} cai no próprio dermátomo`, () => {
          assert.equal(rootAtLocal(part, kp.at), kp.root);
        });

        it(`${view.id}: ponto-chave ${kp.root} não fica escondido por outra parte`, () => {
          const sides = part.bilateral ? [false, true] : [false];
          for (const mirror of sides) {
            const abs = applyTransform(kp.at, part.transform, mirror);
            for (const later of view.parts.slice(partIndex + 1)) {
              assert.ok(!covers(later, abs), `${kp.root} coberto por ${later.id}`);
            }
          }
        });
      }

      it(`${view.id}/${part.id}: regiões cobrem a silhueta sem sobreposição`, () => {
        const box = bbox(part.silhouette);
        const step = 0.73; // passo irracional em relação às coordenadas evita cair exatamente nas bordas
        let samples = 0;
        for (let x = box.minX + 0.11; x < box.maxX; x += step) {
          for (let y = box.minY + 0.07; y < box.maxY; y += step) {
            const p: Point = [x, y];
            if (!pointInPolygon(p, part.silhouette)) continue;
            if (part.regions.some((r) => r.overlay && pointInPolygon(p, r.poly))) continue;
            const hits = part.regions.filter((r) => !r.overlay && pointInPolygon(p, r.poly));
            assert.equal(hits.length, 1, `(${x.toFixed(2)}, ${y.toFixed(2)}) em ${hits.length} regiões: ${hits.map((h) => h.root).join(',')}`);
            samples++;
          }
        }
        assert.ok(samples > 20, 'amostragem insuficiente');
      });
    }
  }

  it('as vistas usam a convenção de lateralidade correta', () => {
    assert.deepEqual(BODY.find((v) => v.id === 'anterior')!.sides, ['D', 'E']);
    assert.deepEqual(BODY.find((v) => v.id === 'posterior')!.sides, ['E', 'D']);
  });
});

describe('geometria', () => {
  it('pointInPolygon', () => {
    const sq: Point[] = [[0, 0], [10, 0], [10, 10], [0, 10]];
    assert.ok(pointInPolygon([5, 5], sq));
    assert.ok(!pointInPolygon([15, 5], sq));
  });

  it('applyTransform espelha depois de girar e transladar', () => {
    const [x, y] = applyTransform([0, 10], { tx: 5, ty: 0, rotate: 90 }, true);
    assert.ok(Math.abs(x - 5) < 1e-9 && Math.abs(y - 0) < 1e-9, `${x},${y}`);
  });
});
