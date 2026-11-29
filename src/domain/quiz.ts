import { ROOT_IDS, type RootId } from '../data/types.ts';

/** Gerador pseudoaleatório determinístico (mulberry32): o quiz é reprodutível nos testes. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface QuizQuestion {
  answer: RootId;
  options: RootId[];
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Cria uma pergunta "qual raiz é esta área?". As alternativas erradas são raízes vizinhas
 * (até 3 níveis de distância), que é onde o aluno realmente erra.
 */
export function createQuestion(
  rng: () => number,
  pool: readonly RootId[] = ROOT_IDS,
  optionCount = 4,
  avoid?: RootId,
): QuizQuestion {
  if (pool.length < optionCount) throw new Error('Pool menor que o número de alternativas');
  const candidates = pool.length > 1 && avoid ? pool.filter((r) => r !== avoid) : [...pool];
  const answer = candidates[Math.floor(rng() * candidates.length)]!;

  const idx = (r: RootId) => ROOT_IDS.indexOf(r);
  const distance = (r: RootId) => Math.abs(idx(r) - idx(answer));
  const others = pool.filter((r) => r !== answer);
  const near = shuffle(others.filter((r) => distance(r) <= 3), rng);
  const far = shuffle(others.filter((r) => distance(r) > 3), rng);
  const distractors = [...near, ...far].slice(0, optionCount - 1);

  return { answer, options: shuffle([answer, ...distractors], rng) };
}

export interface QuizScore {
  answered: number;
  correct: number;
  streak: number;
  bestStreak: number;
}

export const EMPTY_SCORE: QuizScore = { answered: 0, correct: 0, streak: 0, bestStreak: 0 };

export function scoreAnswer(score: QuizScore, isCorrect: boolean): QuizScore {
  const streak = isCorrect ? score.streak + 1 : 0;
  return {
    answered: score.answered + 1,
    correct: score.correct + (isCorrect ? 1 : 0),
    streak,
    bestStreak: Math.max(score.bestStreak, streak),
  };
}
