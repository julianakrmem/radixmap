import { ROOTS, SEGMENT_LABEL, getRoot } from '../data/roots.ts';
import { ROOT_IDS, type NerveRoot, type RootId } from '../data/types.ts';
import { FINDINGS, FINDING_GROUP_LABEL, type FindingGroup, type LocalizerResult } from '../domain/localizer.ts';
import type { QuizQuestion, QuizScore } from '../domain/quiz.ts';
import type { SearchHit } from '../domain/search.ts';
import { rootColor, segmentColor } from './palette.ts';

/** Todas as funções deste módulo são puras: recebem dados e devolvem HTML escapado. */

export const esc = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const SEGMENT_SINGULAR: Record<NerveRoot['segment'], string> = {
  cervical: 'Raiz cervical',
  toracica: 'Raiz torácica',
  lombar: 'Raiz lombar',
  sacral: 'Raiz sacral',
};

export function badge(root: RootId, size: 'sm' | 'lg' = 'sm'): string {
  return `<span class="badge badge-${size}" style="--badge:${rootColor(root)}">${esc(root)}</span>`;
}

const list = (items: string[]): string => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

function section(title: string, body: string, cls = ''): string {
  return `<section class="detail-section ${cls}"><h3>${esc(title)}</h3>${body}</section>`;
}

export function neighbors(id: RootId): { prev: RootId | null; next: RootId | null } {
  const i = ROOT_IDS.indexOf(id);
  return { prev: ROOT_IDS[i - 1] ?? null, next: ROOT_IDS[i + 1] ?? null };
}

export function renderRootDetail(id: RootId): string {
  const r = getRoot(id);
  const { prev, next } = neighbors(id);
  const nav = (target: RootId | null, dir: 'prev' | 'next') =>
    target
      ? `<button type="button" class="btn-ghost" data-action="select" data-root="${target}" aria-label="${dir === 'prev' ? 'Raiz anterior' : 'Próxima raiz'}: ${target}">${dir === 'prev' ? '←' : ''} ${esc(target)} ${dir === 'next' ? '→' : ''}</button>`
      : '<span></span>';

  const muscle = r.keyMuscle
    ? `<p class="key-fact"><strong>${esc(r.keyMuscle.movement)}</strong><br><span>${esc(r.keyMuscle.group)}</span></p>`
    : '<p class="muted">Sem músculo-chave no ISNCSCI.</p>';

  const reflexes = r.reflexes.length
    ? `<ul class="reflex-list">${r.reflexes
        .map(
          (x) =>
            `<li><strong>${esc(x.name)}</strong>${x.roots !== '—' ? ` <span class="tag">${esc(x.roots)}</span>` : ''}` +
            `${x.kind === 'superficial' ? ' <span class="tag tag-soft">superficial</span>' : ''}` +
            `${x.note ? `<br><span class="muted">${esc(x.note)}</span>` : ''}</li>`,
        )
        .join('')}</ul>`
    : '<p class="muted">Sem reflexo de rotina para esta raiz.</p>';

  return (
    `<article class="detail" aria-labelledby="detail-title">` +
    `<header class="detail-head">` +
    `${badge(id, 'lg')}` +
    `<div><h2 id="detail-title">Raiz ${esc(id)}</h2>` +
    `<p class="muted">${SEGMENT_SINGULAR[r.segment]} · ${esc(r.exit)}</p></div>` +
    `</header>` +
    `<div class="detail-grid">` +
    section('Dermátomo', `<p>${esc(r.sensoryArea)}</p><p class="key-point-text"><span class="dot" aria-hidden="true"></span><span><strong>Ponto-chave (ISNCSCI):</strong> ${esc(r.keySensoryPoint)}</span></p>`, 'span-2') +
    section('Miótomo', muscle + (r.otherMuscles.length ? `<p class="sub">Também testar</p>${list(r.otherMuscles)}` : '')) +
    section('Reflexos', reflexes) +
    section('Compressão típica', `<p>${esc(r.typicalCompression)}</p>`, 'span-2') +
    (r.provocativeTests.length ? section('Testes provocativos', list(r.provocativeTests), 'span-2') : '') +
    section('Diagnóstico diferencial', list(r.differentials), 'span-2') +
    section('Pérolas clínicas', list(r.pearls), 'span-2 pearls') +
    `</div>` +
    `<nav class="detail-nav" aria-label="Navegar entre raízes">${nav(prev, 'prev')}${nav(next, 'next')}</nav>` +
    `</article>`
  );
}

export function renderWelcome(): string {
  const motor = ['C5', 'C6', 'C7', 'C8', 'T1', 'L2', 'L3', 'L4', 'L5', 'S1'] as const;
  return (
    `<div class="welcome">` +
    `<h2>Escolha uma raiz</h2>` +
    `<p>Clique numa área do corpo, use a lista de raízes ou busque por sintoma, músculo ou reflexo (por exemplo, <em>pé caído</em>, <em>tríceps</em>, <em>aquileu</em>).</p>` +
    `<h3>Raízes do exame motor</h3>` +
    `<p class="muted">As dez raízes com músculo-chave no ISNCSCI, que concentram o exame da radiculopatia.</p>` +
    `<div class="chip-row">${motor.map((id) => `<button type="button" class="chip" data-action="select" data-root="${id}" style="--chip:${rootColor(id)}">${id}</button>`).join('')}</div>` +
    `<h3>Atalhos</h3>` +
    `<ul class="shortcuts"><li><kbd>←</kbd> <kbd>→</kbd> raiz anterior e próxima</li><li><kbd>/</kbd> buscar</li><li><kbd>Esc</kbd> limpar seleção</li></ul>` +
    `</div>`
  );
}

export function renderRootStrip(selected: RootId | null, disabled = false): string {
  const groups = (['cervical', 'toracica', 'lombar', 'sacral'] as const).map((seg) => {
    const roots = ROOTS.filter((r) => r.segment === seg);
    const chips = roots
      .map((r) => {
        const active = r.id === selected;
        const tabIndex = active || (selected === null && r.id === 'C2') ? 0 : -1;
        return `<button type="button" class="chip${active ? ' is-active' : ''}" data-action="select" data-root="${r.id}" aria-pressed="${active}" tabindex="${tabIndex}" style="--chip:${rootColor(r.id)}"${disabled ? ' disabled' : ''}>${r.id}</button>`;
      })
      .join('');
    return `<div class="chip-group" role="group" aria-label="${SEGMENT_LABEL[seg]}"><span class="chip-group-label" style="--seg:${segmentColor(seg)}">${SEGMENT_LABEL[seg]}</span><div class="chip-row">${chips}</div></div>`;
  });
  return groups.join('');
}

export function renderSearchResults(hits: SearchHit[], activeIndex: number): string {
  if (hits.length === 0) return '<li class="search-empty" role="option" aria-disabled="true">Nada encontrado</li>';
  return hits
    .map(
      (h, i) =>
        `<li role="option" id="search-opt-${i}" class="search-option${i === activeIndex ? ' is-active' : ''}" aria-selected="${i === activeIndex}" data-root="${h.root}">${badge(h.root)}<span>${esc(h.match)}</span></li>`,
    )
    .join('');
}

// ---------------------------------------------------------------------------
// Localizador

export function renderLocalizer(selectedFindings: readonly string[], result: LocalizerResult, focusRoot: RootId | null): string {
  const groups: FindingGroup[] = ['sensibilidade', 'forca', 'reflexo'];
  const set = new Set(selectedFindings);
  const fieldsets = groups
    .map((g) => {
      const items = FINDINGS.filter((f) => f.group === g)
        .map(
          (f) =>
            `<label class="check"><input type="checkbox" data-action="finding" value="${f.id}"${set.has(f.id) ? ' checked' : ''}><span>${esc(f.label)}</span></label>`,
        )
        .join('');
      return `<fieldset class="finding-group"><legend>${FINDING_GROUP_LABEL[g]}</legend><div class="check-grid">${items}</div></fieldset>`;
    })
    .join('');

  let results: string;
  if (result.candidates.length === 0) {
    results = '<p class="muted">Marque os achados do exame para ver as raízes mais compatíveis.</p>';
  } else {
    results =
      `<ol class="candidates">` +
      result.candidates
        .map((c) => {
          const pct = Math.round(Math.min(1, c.coverage) * 100);
          return (
            `<li class="candidate${c.root === focusRoot ? ' is-focus' : ''}">` +
            `<button type="button" class="candidate-head" data-action="focus-candidate" data-root="${c.root}" aria-pressed="${c.root === focusRoot}">` +
            `${badge(c.root)}<span class="meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Compatibilidade"><span style="width:${pct}%"></span></span><span class="pct">${pct}%</span></button>` +
            `<p class="explains"><strong>Explica:</strong> ${esc(c.explained.join('; '))}</p>` +
            (c.unexplained.length ? `<p class="muted"><strong>Não explica:</strong> ${esc(c.unexplained.join('; '))}</p>` : '') +
            `<button type="button" class="btn-link" data-action="open-root" data-root="${c.root}">Ver ficha da raiz ${c.root} →</button>` +
            `</li>`
          );
        })
        .join('') +
      `</ol>`;
  }

  const alerts = [
    ...result.redFlags.map((f) => `<div class="alert alert-danger" role="alert"><strong>Sinal de alerta.</strong> ${esc(f)}</div>`),
    result.suggestsMultifocal && result.candidates.length
      ? `<div class="alert alert-warn"><strong>Nenhuma raiz isolada explica bem o quadro.</strong> Considere acometimento de mais de uma raiz, plexo, nervo periférico ou lesão central.</div>`
      : '',
  ].join('');

  return (
    `<div class="localizer">` +
    `<header class="pane-head"><h2>Localizar raiz</h2><button type="button" class="btn-ghost" data-action="clear-findings"${selectedFindings.length ? '' : ' disabled'}>Limpar</button></header>` +
    `<p class="muted">Marque o que você encontrou no exame. O ranking mostra quais raízes explicam melhor o conjunto.</p>` +
    `<div class="results" aria-live="polite">${alerts}${results}</div>` +
    fieldsets +
    `<p class="note">Hiper-reflexia, sinal de Babinski, clônus ou Hoffmann sugerem lesão do neurônio motor superior (mielopatia), e não radiculopatia.</p>` +
    `</div>`
  );
}

// ---------------------------------------------------------------------------
// Quiz

export type QuizPool = 'motor' | 'todas';

export const QUIZ_POOLS: Record<QuizPool, { label: string; roots: readonly RootId[] }> = {
  motor: { label: 'Exame motor (C5–T1, L2–S1)', roots: ['C5', 'C6', 'C7', 'C8', 'T1', 'L2', 'L3', 'L4', 'L5', 'S1'] },
  todas: { label: 'Todas as raízes (C2–S4-5)', roots: ROOT_IDS },
};

export function renderQuiz(pool: QuizPool, q: QuizQuestion, picked: RootId | null, score: QuizScore): string {
  const answered = picked !== null;
  const options = q.options
    .map((opt, i) => {
      let cls = 'quiz-option';
      if (answered && opt === q.answer) cls += ' is-correct';
      else if (answered && opt === picked) cls += ' is-wrong';
      return `<button type="button" class="${cls}" data-action="answer" data-root="${opt}"${answered ? ' disabled' : ''}><kbd>${i + 1}</kbd> ${esc(opt)}</button>`;
    })
    .join('');

  const r = getRoot(q.answer);
  const feedback = answered
    ? `<div class="quiz-feedback ${picked === q.answer ? 'ok' : 'nok'}" role="status">` +
      `<p><strong>${picked === q.answer ? 'Acertou.' : `Era ${esc(q.answer)}.`}</strong> ${esc(r.sensoryArea)}</p>` +
      `<p class="muted">Ponto-chave: ${esc(r.keySensoryPoint)}</p>` +
      `<button type="button" class="btn" data-action="next-question" autofocus>Próxima <kbd>Enter</kbd></button>` +
      `</div>`
    : '';

  const pct = score.answered ? Math.round((score.correct / score.answered) * 100) : 0;
  const pools = (Object.keys(QUIZ_POOLS) as QuizPool[])
    .map(
      (p) =>
        `<label class="radio"><input type="radio" name="quiz-pool" data-action="quiz-pool" value="${p}"${p === pool ? ' checked' : ''}><span>${QUIZ_POOLS[p].label}</span></label>`,
    )
    .join('');

  return (
    `<div class="quiz">` +
    `<header class="pane-head"><h2>Quiz de dermátomos</h2></header>` +
    `<fieldset class="quiz-pools"><legend>Raízes do quiz</legend>${pools}</fieldset>` +
    `<p class="quiz-question">Qual raiz corresponde à área destacada no mapa?</p>` +
    `<div class="quiz-options">${options}</div>` +
    feedback +
    `<dl class="quiz-score"><div><dt>Acertos</dt><dd>${score.correct}/${score.answered}${score.answered ? ` (${pct}%)` : ''}</dd></div>` +
    `<div><dt>Sequência</dt><dd>${score.streak}</dd></div><div><dt>Recorde</dt><dd>${score.bestStreak}</dd></div></dl>` +
    `</div>`
  );
}
