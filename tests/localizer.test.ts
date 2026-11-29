import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FINDINGS, localize } from '../src/domain/localizer.ts';
import { ROOT_IDS } from '../src/data/types.ts';

const top = (ids: string[]) => localize(ids).candidates[0]?.root;

describe('localizador de raiz', () => {
  it('casos clássicos de radiculopatia', () => {
    assert.equal(top(['s-polegar', 'm-ext-punho', 'r-braquiorradial']), 'C6');
    assert.equal(top(['s-dedo-medio', 'm-ext-cotovelo', 'r-tricipital']), 'C7');
    assert.equal(top(['s-borda-ulnar', 'm-flex-dedos']), 'C8');
    assert.equal(top(['s-braco-lateral', 'm-abd-ombro', 'r-bicipital']), 'C5');
    assert.equal(top(['s-perna-medial', 'm-dorsiflexao', 'r-patelar']), 'L4');
    assert.equal(top(['s-dorso-pe', 'm-ext-halux', 'm-abd-quadril']), 'L5');
    assert.equal(top(['s-pe-lateral', 'm-flex-plantar', 'r-aquileu']), 'S1');
    assert.equal(top(['s-joelho-medial', 'm-ext-joelho', 'm-aducao-quadril']), 'L3');
  });

  it('quadro típico tem cobertura alta e não sugere multifocal', () => {
    const r = localize(['s-dorso-pe', 'm-ext-halux', 'm-inversao']);
    assert.equal(r.candidates[0]!.coverage, 1);
    assert.equal(r.suggestsMultifocal, false);
  });

  it('achados de raízes distantes sugerem processo multifocal', () => {
    const r = localize(['s-polegar', 's-pe-lateral']);
    assert.equal(r.suggestsMultifocal, true);
  });

  it('alerta de cauda equina para anestesia em sela', () => {
    assert.equal(localize(['s-sela']).redFlags.length, 1);
    assert.equal(localize(['s-polegar']).redFlags.length, 0);
  });

  it('lista explicados e não explicados', () => {
    const c = localize(['s-polegar', 'm-flex-plantar']).candidates.find((x) => x.root === 'C6')!;
    assert.ok(c.explained.length === 1 && c.unexplained.length === 1);
  });

  it('ignora ids desconhecidos e repetidos', () => {
    const r = localize(['m-ext-halux', 'm-ext-halux', 'nao-existe']);
    assert.deepEqual(r.unknown, ['nao-existe']);
    assert.equal(r.candidates[0]!.score, 1);
  });

  it('sem achados, sem candidatos', () => {
    assert.deepEqual(localize([]).candidates, []);
  });

  it('pesos só usam raízes válidas, entre 0 e 1', () => {
    for (const f of FINDINGS) {
      for (const [root, w] of Object.entries(f.weights)) {
        assert.ok((ROOT_IDS as readonly string[]).includes(root), `${f.id}: ${root}`);
        assert.ok(w! > 0 && w! <= 1, `${f.id}: ${w}`);
      }
    }
    assert.equal(new Set(FINDINGS.map((f) => f.id)).size, FINDINGS.length);
  });
});
