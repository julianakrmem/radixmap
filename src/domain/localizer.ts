import { ROOT_IDS, type RootId } from '../data/types.ts';

/**
 * Localizador de raiz: a partir de achados do exame (déficit sensitivo, fraqueza, reflexo
 * diminuído), ordena as raízes que melhor explicam o conjunto.
 *
 * Peso 1 = contribuição principal; pesos menores = contribuição parcial. O objetivo é
 * didático (treinar o raciocínio topográfico), não substituir o exame nem a imagem.
 */

export type FindingGroup = 'sensibilidade' | 'forca' | 'reflexo';

export interface Finding {
  id: string;
  group: FindingGroup;
  label: string;
  weights: Partial<Record<RootId, number>>;
}

export const FINDINGS: readonly Finding[] = [
  // Sensibilidade
  { id: 's-braco-lateral', group: 'sensibilidade', label: 'Face lateral do braço / ombro', weights: { C5: 1, C4: 0.3 } },
  { id: 's-polegar', group: 'sensibilidade', label: 'Polegar, indicador ou antebraço lateral', weights: { C6: 1 } },
  { id: 's-dedo-medio', group: 'sensibilidade', label: 'Dedo médio', weights: { C7: 1 } },
  { id: 's-borda-ulnar', group: 'sensibilidade', label: 'Dedo mínimo, anelar ou borda ulnar da mão', weights: { C8: 1 } },
  { id: 's-antebraco-medial', group: 'sensibilidade', label: 'Face medial do antebraço ou do cotovelo', weights: { T1: 1, C8: 0.5 } },
  { id: 's-axila', group: 'sensibilidade', label: 'Axila ou face medial do braço', weights: { T2: 1 } },
  { id: 's-virilha', group: 'sensibilidade', label: 'Região inguinal', weights: { L1: 1, T12: 0.5 } },
  { id: 's-coxa-anterior', group: 'sensibilidade', label: 'Face anterior da coxa', weights: { L2: 1, L3: 0.5 } },
  { id: 's-joelho-medial', group: 'sensibilidade', label: 'Face medial do joelho', weights: { L3: 1, L4: 0.3 } },
  { id: 's-perna-medial', group: 'sensibilidade', label: 'Face medial da perna ou maléolo medial', weights: { L4: 1 } },
  { id: 's-dorso-pe', group: 'sensibilidade', label: 'Dorso do pé, hálux ou face lateral da perna', weights: { L5: 1 } },
  { id: 's-pe-lateral', group: 'sensibilidade', label: 'Borda lateral do pé, calcanhar ou planta', weights: { S1: 1 } },
  { id: 's-coxa-posterior', group: 'sensibilidade', label: 'Face posterior da coxa', weights: { S2: 1 } },
  { id: 's-sela', group: 'sensibilidade', label: 'Região em sela ou perianal', weights: { S3: 1, 'S4-5': 1, S2: 0.5 } },

  // Força
  { id: 'm-abd-ombro', group: 'forca', label: 'Abdução do ombro', weights: { C5: 1, C6: 0.5 } },
  { id: 'm-flex-cotovelo', group: 'forca', label: 'Flexão do cotovelo', weights: { C5: 1, C6: 1 } },
  { id: 'm-ext-punho', group: 'forca', label: 'Extensão do punho', weights: { C6: 1, C7: 0.5 } },
  { id: 'm-ext-cotovelo', group: 'forca', label: 'Extensão do cotovelo', weights: { C7: 1, C6: 0.3, C8: 0.3 } },
  { id: 'm-flex-punho', group: 'forca', label: 'Flexão do punho', weights: { C7: 1, C8: 0.3 } },
  { id: 'm-flex-dedos', group: 'forca', label: 'Flexão dos dedos', weights: { C8: 1, C7: 0.3 } },
  { id: 'm-abd-dedos', group: 'forca', label: 'Abdução dos dedos (interósseos)', weights: { T1: 1, C8: 0.5 } },
  { id: 'm-flex-quadril', group: 'forca', label: 'Flexão do quadril', weights: { L2: 1, L1: 0.5, L3: 0.5 } },
  { id: 'm-aducao-quadril', group: 'forca', label: 'Adução do quadril', weights: { L3: 1, L2: 0.5, L4: 0.5 } },
  { id: 'm-ext-joelho', group: 'forca', label: 'Extensão do joelho', weights: { L3: 1, L4: 1, L2: 0.5 } },
  { id: 'm-dorsiflexao', group: 'forca', label: 'Dorsiflexão do tornozelo', weights: { L4: 1, L5: 1 } },
  { id: 'm-ext-halux', group: 'forca', label: 'Extensão do hálux', weights: { L5: 1 } },
  { id: 'm-abd-quadril', group: 'forca', label: 'Abdução do quadril', weights: { L5: 1, S1: 0.5 } },
  { id: 'm-inversao', group: 'forca', label: 'Inversão do pé', weights: { L5: 1, L4: 0.5 } },
  { id: 'm-eversao', group: 'forca', label: 'Eversão do pé', weights: { S1: 1, L5: 0.5 } },
  { id: 'm-flex-plantar', group: 'forca', label: 'Flexão plantar do tornozelo', weights: { S1: 1, S2: 0.5 } },
  { id: 'm-ext-quadril', group: 'forca', label: 'Extensão do quadril', weights: { S1: 1, L5: 0.5 } },

  // Reflexos (diminuídos ou abolidos)
  { id: 'r-bicipital', group: 'reflexo', label: 'Bicipital', weights: { C5: 1, C6: 0.5 } },
  { id: 'r-braquiorradial', group: 'reflexo', label: 'Braquiorradial', weights: { C6: 1, C5: 0.5 } },
  { id: 'r-tricipital', group: 'reflexo', label: 'Tricipital', weights: { C7: 1, C6: 0.3, C8: 0.3 } },
  { id: 'r-patelar', group: 'reflexo', label: 'Patelar', weights: { L4: 1, L3: 0.7, L2: 0.3 } },
  { id: 'r-aquileu', group: 'reflexo', label: 'Aquileu', weights: { S1: 1, S2: 0.3 } },
  { id: 'r-cremasterico', group: 'reflexo', label: 'Cremastérico', weights: { L1: 1, L2: 1 } },
  { id: 'r-sacral', group: 'reflexo', label: 'Anocutâneo ou bulbocavernoso', weights: { 'S4-5': 1, S3: 1, S2: 0.7 } },
];

export const FINDING_GROUP_LABEL: Record<FindingGroup, string> = {
  sensibilidade: 'Alteração sensitiva',
  forca: 'Fraqueza',
  reflexo: 'Reflexo diminuído ou abolido',
};

const FINDINGS_BY_ID = new Map(FINDINGS.map((f) => [f.id, f]));

export interface Candidate {
  root: RootId;
  /** Soma dos pesos dos achados explicados. */
  score: number;
  /** Fração dos achados selecionados que esta raiz explica (0–1), ponderada pelos pesos. */
  coverage: number;
  explained: string[];
  unexplained: string[];
}

export interface LocalizerResult {
  candidates: Candidate[];
  /** Nenhuma raiz isolada explica bem o quadro. */
  suggestsMultifocal: boolean;
  /** Achados que exigem alerta (síndrome da cauda equina). */
  redFlags: string[];
  unknown: string[];
}

export const MULTIFOCAL_THRESHOLD = 0.7;

export function localize(findingIds: readonly string[], limit = 3): LocalizerResult {
  const unique = [...new Set(findingIds)];
  const selected = unique.map((id) => FINDINGS_BY_ID.get(id)).filter((f): f is Finding => f !== undefined);
  const unknown = unique.filter((id) => !FINDINGS_BY_ID.has(id));

  const redFlags: string[] = [];
  if (selected.some((f) => f.id === 's-sela' || f.id === 'r-sacral')) {
    redFlags.push(
      'Alteração em sela ou de reflexos sacrais: investigar síndrome da cauda equina (retenção urinária, incontinência, disfunção sexual). Emergência cirúrgica.',
    );
  }
  if (selected.length === 0) return { candidates: [], suggestsMultifocal: false, redFlags, unknown };

  const candidates: Candidate[] = [];
  for (const root of ROOT_IDS) {
    let score = 0;
    const explained: string[] = [];
    const unexplained: string[] = [];
    for (const f of selected) {
      const w = f.weights[root] ?? 0;
      if (w > 0) {
        score += w;
        explained.push(f.label);
      } else {
        unexplained.push(f.label);
      }
    }
    if (score > 0) {
      candidates.push({ root, score, coverage: score / selected.length, explained, unexplained });
    }
  }

  const order = new Map(ROOT_IDS.map((id, i) => [id, i]));
  candidates.sort((a, b) => b.score - a.score || order.get(a.root)! - order.get(b.root)!);
  const top = candidates.slice(0, limit);
  const best = top[0]?.coverage ?? 0;
  return { candidates: top, suggestsMultifocal: best < MULTIFOCAL_THRESHOLD, redFlags, unknown };
}
