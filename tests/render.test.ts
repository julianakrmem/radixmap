import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ROOT_IDS } from '../src/data/types.ts';
import { localize } from '../src/domain/localizer.ts';
import { createQuestion, mulberry32, EMPTY_SCORE } from '../src/domain/quiz.ts';
import { esc, renderLocalizer, renderQuiz, renderRootDetail, renderRootStrip, renderWelcome } from '../src/ui/panel.ts';
import { renderBodyMap } from '../src/ui/svg-map.ts';

const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

describe('renderização', () => {
  it('SVG do mapa é balanceado e tem todas as raízes clicáveis', () => {
    const svg = renderBodyMap();
    assert.equal(count(svg, /<g[\s>]/g), count(svg, /<\/g>/g));
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'));
    for (const id of ROOT_IDS) assert.ok(svg.includes(`class="region`) && svg.includes(`data-root="${id}"`), id);
    assert.ok(!/NaN|undefined/.test(svg));
  });

  it('ids de clipPath são únicos', () => {
    const ids = [...renderBodyMap().matchAll(/<clipPath id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
  });

  it('ficha de cada raiz', () => {
    for (const id of ROOT_IDS) {
      const html = renderRootDetail(id);
      assert.ok(html.includes(`Raiz ${id}`), id);
      assert.ok(!/undefined|null|\[object/.test(html), id);
    }
  });

  it('primeira e última raiz não têm navegação para fora da lista', () => {
    assert.ok(!renderRootDetail('C2').includes('Raiz anterior'));
    assert.ok(!renderRootDetail('S4-5').includes('Próxima raiz'));
  });

  it('lista de raízes com apenas um item focável (roving tabindex)', () => {
    assert.equal(count(renderRootStrip('L5'), /tabindex="0"/g), 1);
    assert.equal(count(renderRootStrip(null), /tabindex="0"/g), 1);
    assert.equal(count(renderRootStrip('L5'), /aria-pressed="true"/g), 1);
  });

  it('localizador e quiz renderizam sem erros', () => {
    const html = renderLocalizer(['s-sela'], localize(['s-sela']), null);
    assert.ok(html.includes('role="alert"'));
    const q = createQuestion(mulberry32(1));
    const pending = renderQuiz('todas', q, null, EMPTY_SCORE);
    assert.equal(count(pending, /data-action="answer"/g), 4);
    assert.ok(!pending.includes('quiz-feedback'));
    const done = renderQuiz('todas', q, q.answer, EMPTY_SCORE);
    assert.ok(done.includes('is-correct') && done.includes('Acertou'));
    assert.ok(renderWelcome().includes('Escolha uma raiz'));
  });

  it('escapa HTML', () => {
    assert.equal(esc(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
});
