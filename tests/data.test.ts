import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ROOTS, getRoot } from '../src/data/roots.ts';
import { ROOT_IDS } from '../src/data/types.ts';
import { rootColor } from '../src/ui/palette.ts';

const MOTOR = ['C5', 'C6', 'C7', 'C8', 'T1', 'L2', 'L3', 'L4', 'L5', 'S1'];

describe('dados clínicos', () => {
  it('lista as raízes na ordem craniocaudal, sem repetição', () => {
    assert.deepEqual(ROOTS.map((r) => r.id), [...ROOT_IDS]);
  });

  it('músculo-chave existe exatamente para C5–T1 e L2–S1 (ISNCSCI)', () => {
    for (const r of ROOTS) assert.equal(r.keyMuscle !== null, MOTOR.includes(r.id), r.id);
  });

  it('músculos-chave do ISNCSCI', () => {
    const expected: Record<string, RegExp> = {
      C5: /flexores do cotovelo/i,
      C6: /extensores do punho/i,
      C7: /extensores do cotovelo/i,
      C8: /flexor profundo/i,
      T1: /abdutor do dedo mínimo/i,
      L2: /flexores do quadril/i,
      L3: /extensores do joelho/i,
      L4: /dorsiflexores/i,
      L5: /extensor longo do hálux/i,
      S1: /flexores plantares/i,
    };
    for (const [id, re] of Object.entries(expected)) assert.match(getRoot(id as never).keyMuscle!.group, re, id);
  });

  it('reflexos profundos clássicos', () => {
    const has = (id: string, re: RegExp) => assert.ok(getRoot(id as never).reflexes.some((x) => re.test(x.name)), `${id} ${re}`);
    has('C5', /bicipital/i);
    has('C6', /braquiorradial/i);
    has('C7', /tricipital/i);
    has('L4', /patelar/i);
    has('S1', /aquileu/i);
  });

  it('todos os campos textuais estão preenchidos', () => {
    for (const r of ROOTS) {
      for (const field of ['exit', 'typicalCompression', 'sensoryArea', 'keySensoryPoint'] as const) {
        assert.ok(r[field].trim().length > 5, `${r.id}.${field}`);
      }
      assert.ok(r.differentials.length > 0, `${r.id} sem diferenciais`);
      assert.ok(r.pearls.length > 0, `${r.id} sem pérolas`);
      assert.ok(r.keywords.length > 0, `${r.id} sem palavras-chave`);
    }
  });

  it('raízes vizinhas têm cores diferentes no mapa', () => {
    for (let i = 1; i < ROOT_IDS.length; i++) {
      assert.notEqual(rootColor(ROOT_IDS[i]!), rootColor(ROOT_IDS[i - 1]!), `${ROOT_IDS[i - 1]} / ${ROOT_IDS[i]}`);
    }
  });

  it('getRoot rejeita raiz inexistente', () => {
    assert.throws(() => getRoot('X9' as never));
  });
});
