/** Identificadores das raízes representadas no mapa (S4 e S5 são avaliadas juntas, como no ISNCSCI). */
export const ROOT_IDS = [
  'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8',
  'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12',
  'L1', 'L2', 'L3', 'L4', 'L5',
  'S1', 'S2', 'S3', 'S4-5',
] as const;

export type RootId = (typeof ROOT_IDS)[number];

export type Segment = 'cervical' | 'toracica' | 'lombar' | 'sacral';

export interface KeyMuscle {
  /** Grupo muscular-chave conforme o ISNCSCI. */
  group: string;
  /** Movimento testado no exame. */
  movement: string;
}

export interface Reflex {
  name: string;
  /** Raízes que participam do arco reflexo. */
  roots: string;
  kind: 'profundo' | 'superficial';
  note?: string;
}

export interface NerveRoot {
  id: RootId;
  segment: Segment;
  /** Por onde a raiz emerge do canal vertebral. */
  exit: string;
  /** Hérnia discal que tipicamente comprime essa raiz. */
  typicalCompression: string;
  /** Distribuição sensitiva (dermátomo) em linguagem clínica. */
  sensoryArea: string;
  /** Ponto sensitivo-chave do ISNCSCI. */
  keySensoryPoint: string;
  /** Músculo-chave do ISNCSCI (só existe para C5–T1 e L2–S1). */
  keyMuscle: KeyMuscle | null;
  /** Outros músculos úteis no exame da radiculopatia. */
  otherMuscles: string[];
  reflexes: Reflex[];
  provocativeTests: string[];
  /** Diagnósticos diferenciais, com a pista que separa cada um da radiculopatia. */
  differentials: string[];
  pearls: string[];
  /** Termos extras para a busca (sintomas, nervos, regiões). */
  keywords: string[];
}
