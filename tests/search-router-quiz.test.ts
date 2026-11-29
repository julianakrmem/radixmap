import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ROOT_IDS } from '../src/data/types.ts';
import { EMPTY_SCORE, createQuestion, mulberry32, scoreAnswer } from '../src/domain/quiz.ts';
import { DEFAULT_ROUTE, formatHash, parseHash } from '../src/domain/router.ts';
import { parseRootId, searchRoots } from '../src/domain/search.ts';
import { normalize } from '../src/lib/text.ts';

describe('busca', () => {
  it('reconhece identificadores de raiz em vários formatos', () => {
    assert.equal(parseRootId('l5'), 'L5');
    assert.equal(parseRootId(' L 5 '), 'L5');
    assert.equal(parseRootId('s4'), 'S4-5');
    assert.equal(parseRootId('S4-5'), 'S4-5');
    assert.equal(parseRootId('t13'), null);
  });

  it('encontra por sintoma, músculo e reflexo, com ou sem acento', () => {
    assert.equal(searchRoots('pé caído')[0]?.root, 'L5');
    assert.equal(searchRoots('pe caido')[0]?.root, 'L5');
    assert.equal(searchRoots('triceps')[0]?.root, 'C7');
    assert.equal(searchRoots('aquileu')[0]?.root, 'S1');
    assert.equal(searchRoots('umbigo')[0]?.root, 'T10');
    assert.equal(searchRoots('polegar')[0]?.root, 'C6');
    assert.equal(searchRoots('maléolo medial')[0]?.root, 'L4');
  });

  it('consultas vazias ou sem resultado', () => {
    assert.deepEqual(searchRoots(''), []);
    assert.deepEqual(searchRoots('   '), []);
    assert.deepEqual(searchRoots('xyzxyz'), []);
    assert.doesNotThrow(() => searchRoots('(['));
  });

  it('normalize remove acentos e caixa', () => {
    assert.equal(normalize('  Pé   CAÍDO '), 'pe caido');
  });
});

describe('rotas', () => {
  it('ida e volta para todas as raízes', () => {
    for (const root of ROOT_IDS) assert.deepEqual(parseHash(formatHash({ mode: 'explorar', root })), { mode: 'explorar', root });
  });

  it('modos e entradas inválidas', () => {
    assert.deepEqual(parseHash('#/quiz'), { mode: 'quiz', root: null });
    assert.deepEqual(parseHash('#/localizar'), { mode: 'localizar', root: null });
    assert.deepEqual(parseHash(''), DEFAULT_ROUTE);
    assert.deepEqual(parseHash('#/qualquer-coisa'), DEFAULT_ROUTE);
    assert.deepEqual(parseHash('#/explorar/Z9'), DEFAULT_ROUTE);
    assert.deepEqual(parseHash('#/L5'), { mode: 'explorar', root: 'L5' });
  });
});

describe('quiz', () => {
  it('é determinístico para a mesma semente', () => {
    const a = createQuestion(mulberry32(42));
    const b = createQuestion(mulberry32(42));
    assert.deepEqual(a, b);
  });

  it('gera 4 alternativas únicas, incluindo a resposta', () => {
    const rng = mulberry32(7);
    for (let i = 0; i < 300; i++) {
      const q = createQuestion(rng);
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.options.includes(q.answer));
    }
  });

  it('distratores são raízes próximas da resposta', () => {
    const rng = mulberry32(3);
    for (let i = 0; i < 200; i++) {
      const q = createQuestion(rng);
      const ai = ROOT_IDS.indexOf(q.answer);
      for (const o of q.options) assert.ok(Math.abs(ROOT_IDS.indexOf(o) - ai) <= 3, `${q.answer} vs ${o}`);
    }
  });

  it('respeita o conjunto de raízes e evita repetir a última resposta', () => {
    const pool = ['C5', 'C6', 'C7', 'C8', 'T1'] as const;
    const rng = mulberry32(11);
    for (let i = 0; i < 100; i++) {
      const q = createQuestion(rng, pool, 4, 'C6');
      assert.notEqual(q.answer, 'C6');
      for (const o of q.options) assert.ok((pool as readonly string[]).includes(o));
    }
    assert.throws(() => createQuestion(rng, ['C5', 'C6'], 4));
  });

  it('pontuação e sequência', () => {
    let s = EMPTY_SCORE;
    s = scoreAnswer(s, true);
    s = scoreAnswer(s, true);
    s = scoreAnswer(s, false);
    s = scoreAnswer(s, true);
    assert.deepEqual(s, { answered: 4, correct: 3, streak: 1, bestStreak: 2 });
  });
});
