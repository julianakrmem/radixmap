import { getRoot } from '../data/roots.ts';
import { ROOT_IDS, type RootId } from '../data/types.ts';
import { localize } from '../domain/localizer.ts';
import { EMPTY_SCORE, createQuestion, mulberry32, scoreAnswer, type QuizQuestion, type QuizScore } from '../domain/quiz.ts';
import { formatHash, parseHash, type Mode } from '../domain/router.ts';
import { searchRoots, type SearchHit } from '../domain/search.ts';
import {
  QUIZ_POOLS,
  neighbors,
  renderLocalizer,
  renderQuiz,
  renderRootDetail,
  renderRootStrip,
  renderSearchResults,
  renderWelcome,
  type QuizPool,
} from './panel.ts';
import { load, save } from './storage.ts';
import { createStore } from './store.ts';
import { MAP_HEIGHT, MAP_WIDTH, renderBodyMap } from './svg-map.ts';

interface AppState {
  mode: Mode;
  selected: RootId | null;
  hovered: RootId | null;
  showAll: boolean;
  showKeyPoints: boolean;
  findings: string[];
  focusCandidate: RootId | null;
  quizPool: QuizPool;
  question: QuizQuestion | null;
  picked: RootId | null;
  score: QuizScore;
  zoom: number;
  centerX: number;
  centerY: number;
}

const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
const isPool = (v: unknown): v is QuizPool => v === 'motor' || v === 'todas';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isRoot = (v: unknown): v is RootId => typeof v === 'string' && (ROOT_IDS as readonly string[]).includes(v);

const MAX_ZOOM = 4;

function $(sel: string, root: ParentNode = document): HTMLElement {
  const el = root.querySelector<HTMLElement>(sel);
  if (!el) throw new Error(`Elemento não encontrado: ${sel}`);
  return el;
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.matches('input, textarea, select') || target.isContentEditable);
}

export function mountApp(): void {
  const route = parseHash(location.hash);
  const store = createStore<AppState>({
    mode: route.mode,
    selected: route.root,
    hovered: null,
    showAll: load('showAll', true, isBool),
    showKeyPoints: load('showKeyPoints', false, isBool),
    findings: [],
    focusCandidate: null,
    quizPool: load('quizPool', 'motor', isPool),
    question: null,
    picked: null,
    score: { ...EMPTY_SCORE, bestStreak: load('bestStreak', 0, isNum) },
    zoom: 1,
    centerX: MAP_WIDTH / 2,
    centerY: MAP_HEIGHT / 2,
  });
  const rng = mulberry32(Date.now() & 0xffffffff);

  const stage = $('#map');
  stage.innerHTML = renderBodyMap();
  const svg = $('svg', stage) as unknown as SVGSVGElement;
  const panel = $('#panel');
  const strip = $('#roots');
  const tooltip = $('#tooltip');
  const status = $('#sr-status');
  const search = $('#search') as HTMLInputElement;
  const searchList = $('#search-list');
  const toggleAll = $('#toggle-all') as HTMLInputElement;
  const toggleKp = $('#toggle-kp') as HTMLInputElement;
  const rootElements = [...svg.querySelectorAll<SVGElement>('[data-root]')];

  // ------------------------------------------------------------------ derivados
  const localizerResult = (s: AppState) => localize(s.findings);

  function highlighted(s: AppState): RootId | null {
    if (s.mode === 'quiz') return s.question?.answer ?? null;
    if (s.mode === 'localizar') return s.focusCandidate ?? localizerResult(s).candidates[0]?.root ?? null;
    return s.selected;
  }

  function newQuestion(s: AppState): Pick<AppState, 'question' | 'picked'> {
    const avoid = s.question?.answer;
    return { question: createQuestion(rng, QUIZ_POOLS[s.quizPool].roots, 4, avoid), picked: null };
  }

  // ------------------------------------------------------------------ ações
  function select(root: RootId | null): void {
    store.set({ selected: root, mode: 'explorar' });
    if (root) status.textContent = `Raiz ${root} selecionada. ${getRoot(root).sensoryArea}`;
  }

  function goMode(mode: Mode): void {
    const s = store.get();
    const patch: Partial<AppState> = { mode, hovered: null };
    if (mode === 'quiz' && !s.question) Object.assign(patch, newQuestion(s));
    store.set(patch);
  }

  function answer(root: RootId): void {
    const s = store.get();
    if (!s.question || s.picked) return;
    const ok = root === s.question.answer;
    const score = scoreAnswer(s.score, ok);
    save('bestStreak', score.bestStreak);
    store.set({ picked: root, score });
    status.textContent = ok ? 'Resposta correta.' : `Resposta incorreta. A raiz era ${s.question.answer}.`;
  }

  // ------------------------------------------------------------------ render
  function captureFocus(container: HTMLElement): string | null {
    const el = document.activeElement;
    if (!(el instanceof HTMLElement) || !container.contains(el)) return null;
    const action = el.dataset['action'];
    if (!action) return null;
    const key = el.dataset['root'] ?? (el as HTMLInputElement).value ?? '';
    return `[data-action="${action}"]${key ? `[data-root="${key}"],[data-action="${action}"][value="${key}"]` : ''}`;
  }

  function restoreFocus(container: HTMLElement, selector: string | null): void {
    if (!selector) return;
    const el = container.querySelector<HTMLElement>(selector);
    el?.focus({ preventScroll: true });
  }

  function renderPanel(s: AppState): void {
    const focus = captureFocus(panel);
    if (s.mode === 'explorar') panel.innerHTML = s.selected ? renderRootDetail(s.selected) : renderWelcome();
    else if (s.mode === 'localizar') panel.innerHTML = renderLocalizer(s.findings, localizerResult(s), highlighted(s));
    else if (s.question) panel.innerHTML = renderQuiz(s.quizPool, s.question, s.picked, s.score);
    restoreFocus(panel, focus);
    if (s.mode === 'quiz' && s.picked && !panel.contains(document.activeElement)) {
      panel.querySelector<HTMLElement>('[data-action="next-question"]')?.focus({ preventScroll: true });
    }
  }

  function renderStrip(s: AppState): void {
    const hadFocus = strip.contains(document.activeElement);
    strip.innerHTML = renderRootStrip(s.mode === 'explorar' ? s.selected : null, s.mode === 'quiz');
    if (hadFocus) strip.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true });
  }

  function renderMap(s: AppState): void {
    const active = highlighted(s);
    const quizPending = s.mode === 'quiz' && !s.picked;
    svg.classList.toggle('mode-focus', !s.showAll || s.mode === 'quiz');
    svg.classList.toggle('show-kp', s.showKeyPoints && s.mode !== 'quiz');
    svg.classList.toggle('has-active', active !== null);
    svg.classList.toggle('quiz-pending', quizPending);
    svg.classList.toggle('is-zoomed', s.zoom > 1);
    for (const el of rootElements) {
      const root = el.dataset['root'];
      el.classList.toggle('is-active', root === active);
      el.classList.toggle('is-hover', s.mode !== 'quiz' && root === s.hovered && root !== active);
    }
    const w = MAP_WIDTH / s.zoom;
    const h = MAP_HEIGHT / s.zoom;
    svg.setAttribute('viewBox', `${s.centerX - w / 2} ${s.centerY - h / 2} ${w} ${h}`);
  }

  function renderChrome(s: AppState, prev: AppState | null): void {
    document.body.dataset['mode'] = s.mode;
    for (const tab of document.querySelectorAll<HTMLAnchorElement>('[data-tab]')) {
      if (tab.dataset['tab'] === s.mode) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    toggleAll.checked = s.showAll;
    toggleKp.checked = s.showKeyPoints;
    toggleAll.disabled = toggleKp.disabled = s.mode === 'quiz';
    const hash = formatHash({ mode: s.mode, root: s.mode === 'explorar' ? s.selected : null });
    if (location.hash !== hash) {
      if (!prev || prev.mode !== s.mode) history.pushState(null, '', hash);
      else history.replaceState(null, '', hash);
    }
    const root = s.mode === 'explorar' ? s.selected : null;
    document.title = root ? `Raiz ${root} · RadixMap` : 'RadixMap · Dermátomos, miótomos e reflexos';
  }

  store.subscribe((s, prev) => {
    const panelDirty =
      s.mode !== prev.mode ||
      s.selected !== prev.selected ||
      s.findings !== prev.findings ||
      s.focusCandidate !== prev.focusCandidate ||
      s.question !== prev.question ||
      s.picked !== prev.picked ||
      s.quizPool !== prev.quizPool;
    if (panelDirty) renderPanel(s);
    if (s.selected !== prev.selected || s.mode !== prev.mode) renderStrip(s);
    renderMap(s);
    renderChrome(s, prev);
    if (s.showAll !== prev.showAll) save('showAll', s.showAll);
    if (s.showKeyPoints !== prev.showKeyPoints) save('showKeyPoints', s.showKeyPoints);
    if (s.quizPool !== prev.quizPool) save('quizPool', s.quizPool);
  });

  // render inicial
  if (store.get().mode === 'quiz') store.set(newQuestion(store.get()));
  const initial = store.get();
  renderPanel(initial);
  renderStrip(initial);
  renderMap(initial);
  renderChrome(initial, null);

  // ------------------------------------------------------------------ eventos: painel e lista de raízes
  document.addEventListener('click', (e) => {
    const target = (e.target as Element).closest<HTMLElement>('[data-action]');
    if (!target || target.closest('svg')) return;
    const root = target.dataset['root'];
    switch (target.dataset['action']) {
      case 'select':
      case 'open-root':
        if (isRoot(root)) select(root);
        break;
      case 'focus-candidate':
        if (isRoot(root)) store.set({ focusCandidate: root });
        break;
      case 'clear-findings':
        store.set({ findings: [], focusCandidate: null });
        break;
      case 'answer':
        if (isRoot(root)) answer(root);
        break;
      case 'next-question':
        store.set(newQuestion(store.get()));
        break;
    }
  });

  document.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.dataset['action'] === 'finding') {
      const s = store.get();
      const findings = input.checked ? [...s.findings, input.value] : s.findings.filter((f) => f !== input.value);
      store.set({ findings, focusCandidate: null });
    } else if (input.dataset['action'] === 'quiz-pool' && isPool(input.value)) {
      const s = { ...store.get(), quizPool: input.value };
      store.set({ quizPool: input.value, ...newQuestion(s) });
    }
  });

  toggleAll.addEventListener('change', () => store.set({ showAll: toggleAll.checked }));
  toggleKp.addEventListener('change', () => store.set({ showKeyPoints: toggleKp.checked }));

  // navegação por setas na lista de raízes (roving tabindex)
  strip.addEventListener('keydown', (e) => {
    const chips = [...strip.querySelectorAll<HTMLButtonElement>('.chip')];
    const i = chips.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const nextIndex = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: chips.length - 1 }[e.key];
    if (nextIndex === undefined) return;
    e.preventDefault();
    const next = chips[Math.max(0, Math.min(chips.length - 1, nextIndex))]!;
    for (const c of chips) c.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  });

  // ------------------------------------------------------------------ eventos: mapa (hover, clique, arrastar)
  function rootAt(e: Event): RootId | null {
    const el = (e.target as Element).closest<SVGElement>('[data-root]');
    const root = el?.dataset['root'];
    return isRoot(root) ? root : null;
  }

  function moveTooltip(e: PointerEvent, root: RootId | null): void {
    if (!root || store.get().mode === 'quiz' || drag?.moved) {
      tooltip.hidden = true;
      return;
    }
    const box = stage.getBoundingClientRect();
    tooltip.hidden = false;
    tooltip.innerHTML = `<strong>${root}</strong> ${getRoot(root).sensoryArea}`;
    const x = e.clientX - box.left + 14;
    const y = e.clientY - box.top + 14;
    const maxX = box.width - tooltip.offsetWidth - 8;
    tooltip.style.transform = `translate(${Math.max(8, Math.min(x, maxX))}px, ${Math.min(y, box.height - tooltip.offsetHeight - 8)}px)`;
  }

  let drag: { x: number; y: number; cx: number; cy: number; moved: boolean; id: number } | null = null;

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const s = store.get();
    drag = { x: e.clientX, y: e.clientY, cx: s.centerX, cy: s.centerY, moved: false, id: e.pointerId };
  });

  stage.addEventListener('pointermove', (e) => {
    const s = store.get();
    if (drag && drag.id === e.pointerId) {
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 5 && s.zoom > 1) {
        drag.moved = true;
        stage.setPointerCapture(e.pointerId);
        stage.classList.add('is-dragging');
      }
      if (drag.moved) {
        const k = MAP_WIDTH / s.zoom / svg.getBoundingClientRect().width;
        store.set(clampCenter(drag.cx - dx * k, drag.cy - dy * k, s.zoom));
        return;
      }
    }
    const root = rootAt(e);
    if (root !== s.hovered) store.set({ hovered: root });
    moveTooltip(e, root);
  });

  const endDrag = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    const wasDrag = drag.moved;
    drag = null;
    stage.classList.remove('is-dragging');
    if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    if (wasDrag || e.type === 'pointercancel') return;
    const root = rootAt(e);
    const mode = store.get().mode;
    if (root && mode !== 'quiz') select(root);
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('pointerleave', () => {
    tooltip.hidden = true;
    if (!drag?.moved) store.set({ hovered: null });
  });

  // ------------------------------------------------------------------ zoom
  function clampCenter(cx: number, cy: number, zoom: number): Pick<AppState, 'centerX' | 'centerY' | 'zoom'> {
    const hw = MAP_WIDTH / zoom / 2;
    const hh = MAP_HEIGHT / zoom / 2;
    return {
      zoom,
      centerX: Math.min(MAP_WIDTH - hw, Math.max(hw, cx)),
      centerY: Math.min(MAP_HEIGHT - hh, Math.max(hh, cy)),
    };
  }

  function zoomBy(factor: number): void {
    const s = store.get();
    const zoom = Math.min(MAX_ZOOM, Math.max(1, s.zoom * factor));
    store.set(clampCenter(s.centerX, s.centerY, zoom));
  }

  $('#zoom-in').addEventListener('click', () => zoomBy(1.5));
  $('#zoom-out').addEventListener('click', () => zoomBy(1 / 1.5));
  $('#zoom-reset').addEventListener('click', () => store.set({ zoom: 1, centerX: MAP_WIDTH / 2, centerY: MAP_HEIGHT / 2 }));

  // ------------------------------------------------------------------ busca (combobox)
  let hits: SearchHit[] = [];
  let activeHit = 0;

  function closeSearch(): void {
    searchList.hidden = true;
    search.setAttribute('aria-expanded', 'false');
    search.removeAttribute('aria-activedescendant');
  }

  function renderHits(): void {
    if (search.value.trim() === '') return closeSearch();
    searchList.innerHTML = renderSearchResults(hits, activeHit);
    searchList.hidden = false;
    search.setAttribute('aria-expanded', 'true');
    if (hits.length) search.setAttribute('aria-activedescendant', `search-opt-${activeHit}`);
    else search.removeAttribute('aria-activedescendant');
  }

  function pickHit(root: RootId): void {
    search.value = '';
    closeSearch();
    select(root);
  }

  search.addEventListener('input', () => {
    hits = searchRoots(search.value);
    activeHit = 0;
    renderHits();
  });

  search.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!hits.length) return;
      e.preventDefault();
      activeHit = (activeHit + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
      renderHits();
    } else if (e.key === 'Enter') {
      const hit = hits[activeHit];
      if (hit) {
        e.preventDefault();
        pickHit(hit.root);
      }
    } else if (e.key === 'Escape') {
      search.value = '';
      closeSearch();
    }
  });

  searchList.addEventListener('mousedown', (e) => {
    e.preventDefault(); // mantém o foco no input até concluir a escolha
    const root = (e.target as Element).closest<HTMLElement>('[data-root]')?.dataset['root'];
    if (isRoot(root)) pickHit(root);
  });
  search.addEventListener('blur', closeSearch);

  // ------------------------------------------------------------------ teclado global
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return;
    const s = store.get();
    if (e.key === '/' && s.mode === 'explorar') {
      e.preventDefault();
      search.focus();
      return;
    }
    if (s.mode === 'explorar') {
      if (strip.contains(e.target as Node)) return;
      if (e.key === 'Escape' && s.selected) select(null);
      if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && s.selected) {
        const n = neighbors(s.selected);
        const target = e.key === 'ArrowRight' ? n.next : n.prev;
        if (target) {
          e.preventDefault();
          select(target);
        }
      }
    } else if (s.mode === 'quiz' && s.question) {
      const idx = Number(e.key) - 1;
      const opt = s.question.options[idx];
      if (!s.picked && opt) {
        e.preventDefault();
        answer(opt);
      } else if (s.picked && e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        store.set(newQuestion(s));
      }
    }
  });

  window.addEventListener('hashchange', () => {
    const r = parseHash(location.hash);
    const s = store.get();
    if (r.mode !== s.mode) goMode(r.mode);
    if (r.mode === 'explorar' && r.root !== store.get().selected) store.set({ selected: r.root });
  });
}
