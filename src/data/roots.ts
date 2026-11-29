import type { NerveRoot, Reflex, RootId } from './types.ts';

/*
 * Fontes principais (lista completa em docs/referencias.md):
 * - ISNCSCI, revisão 2019 (ASIA/ISCoS): pontos sensitivos-chave e músculos-chave.
 * - Hoppenfeld & deBoer, Orthopaedic Neurology: músculos complementares e reflexos.
 * - Deyo & Mirza, NEJM 2016: hérnia discal lombar.
 */

const ABDOMINAL_SUPERIOR: Reflex = {
  name: 'Cutâneo-abdominal superior',
  roots: 'T8–T9 (aproximado)',
  kind: 'superficial',
  note: 'Pode estar ausente em obesos, multíparas e após cirurgia abdominal.',
};

const ABDOMINAL_INFERIOR: Reflex = {
  name: 'Cutâneo-abdominal inferior',
  roots: 'T10–T12 (aproximado)',
  kind: 'superficial',
  note: 'Pode estar ausente em obesos, multíparas e após cirurgia abdominal.',
};

const CREMASTERICO: Reflex = {
  name: 'Cremastérico',
  roots: 'L1–L2',
  kind: 'superficial',
  note: 'Estímulo na face medial proximal da coxa eleva o testículo homolateral.',
};

const SACRAIS: Reflex[] = [
  { name: 'Bulbocavernoso', roots: 'S2–S4', kind: 'superficial' },
  { name: 'Anocutâneo ("piscadela anal")', roots: 'S2–S4', kind: 'superficial' },
];

const thoracicDifferentials = [
  'Herpes-zóster na fase pré-eruptiva: dor em faixa que antecede as vesículas em dias.',
  'Dor visceral referida (coronariana, pleural, biliar, renal): costuma ter sintomas associados e não segue um único dermátomo.',
  'Radiculopatia toracoabdominal diabética: dor em faixa, às vezes com abaulamento da parede abdominal.',
];

interface ThoracicSpec {
  id: RootId;
  keyPoint: string;
  sensory: string;
  reflexes?: Reflex[];
  pearls?: string[];
  keywords?: string[];
}

function thoracic(spec: ThoracicSpec): NerveRoot {
  const n = Number(spec.id.slice(1));
  return {
    id: spec.id,
    segment: 'toracica',
    exit: `Forame intervertebral entre T${n} e T${n + 1}`,
    typicalCompression: `Hérnia discal T${n}-T${n + 1} (hérnias torácicas são raras)`,
    sensoryArea: spec.sensory,
    keySensoryPoint: spec.keyPoint,
    keyMuscle: null,
    otherMuscles: ['Intercostais e musculatura abdominal do segmento (sem músculo-chave no ISNCSCI)'],
    reflexes: spec.reflexes ?? [],
    provocativeTests: [],
    differentials: thoracicDifferentials,
    pearls: [
      'Os dermátomos torácicos são o território mais comum do herpes-zóster.',
      ...(spec.pearls ?? []),
    ],
    keywords: ['tórax', 'faixa', 'zoster', 'intercostal', ...(spec.keywords ?? [])],
  };
}

export const ROOTS: readonly NerveRoot[] = [
  {
    id: 'C2',
    segment: 'cervical',
    exit: 'Entre o atlas (C1) e o áxis (C2), posteriormente',
    typicalCompression: 'Compressão discal é rara; lesões de C1-C2 (artrose atlantoaxial, trauma) são as causas mais comuns',
    sensoryArea: 'Região occipital e couro cabeludo posterior até o vértice; ângulo da mandíbula.',
    keySensoryPoint: 'Pelo menos 1 cm lateral à protuberância occipital (ou 3 cm atrás da orelha).',
    keyMuscle: null,
    otherMuscles: ['Flexores e extensores profundos do pescoço (sem músculo-chave no ISNCSCI)'],
    reflexes: [],
    provocativeTests: [],
    differentials: [
      'Neuralgia occipital (nervo occipital maior, ramo dorsal de C2): dor em choque, sensibilidade à palpação do nervo.',
      'Cefaleia cervicogênica e cefaleia do tipo tensional.',
    ],
    pearls: [
      'A face é território do nervo trigêmeo (V), não de dermátomos cervicais: a sensibilidade da face é testada no exame dos nervos cranianos.',
    ],
    keywords: ['occipital', 'nuca', 'cabeça', 'couro cabeludo', 'mandíbula', 'cefaleia'],
  },
  {
    id: 'C3',
    segment: 'cervical',
    exit: 'Forame intervertebral entre C2 e C3',
    typicalCompression: 'Hérnia C2-C3 (incomum)',
    sensoryArea: 'Pescoço, nas faces anterior e posterior, até a clavícula.',
    keySensoryPoint: 'Fossa supraclavicular (posterior à clavícula), na linha hemiclavicular.',
    keyMuscle: null,
    otherMuscles: ['Diafragma (C3–C5)', 'Trapézio, junto com o nervo acessório (XI)'],
    reflexes: [],
    provocativeTests: [],
    differentials: ['Dor cervical mecânica (facetária ou muscular), sem déficit neurológico.'],
    pearls: [
      '"C3, 4 e 5 mantêm o diafragma vivo": lesão medular em C3 ou acima tende a exigir suporte ventilatório.',
    ],
    keywords: ['pescoço', 'supraclavicular', 'diafragma'],
  },
  {
    id: 'C4',
    segment: 'cervical',
    exit: 'Forame intervertebral entre C3 e C4',
    typicalCompression: 'Hérnia C3-C4',
    sensoryArea: 'Uma "capa" sobre os ombros, o tórax superior até cerca do 2º arco costal e a parte alta do dorso.',
    keySensoryPoint: 'Articulação acromioclavicular.',
    keyMuscle: null,
    otherMuscles: ['Diafragma (C3–C5)', 'Trapézio e elevador da escápula (elevação dos ombros)'],
    reflexes: [],
    provocativeTests: ['Spurling (compressão foraminal)'],
    differentials: ['Patologia da articulação acromioclavicular ou do ombro: dor à palpação local, sem alteração sensitiva.'],
    pearls: [
      'No tórax anterior, C4 faz divisa direta com T2, perto do ângulo esternal: as raízes C5 a T1 "foram" para o membro superior. Um nível sensitivo nessa altura precisa diferenciar C4 de T2 pelo exame dos braços.',
    ],
    keywords: ['ombro', 'acromioclavicular', 'capa', 'diafragma'],
  },
  {
    id: 'C5',
    segment: 'cervical',
    exit: 'Forame intervertebral entre C4 e C5',
    typicalCompression: 'Hérnia C4-C5 posterolateral',
    sensoryArea: 'Face lateral do braço, sobre o deltoide, até a face lateral do cotovelo.',
    keySensoryPoint: 'Face lateral (radial) da fossa cubital, logo proximal à prega do cotovelo.',
    keyMuscle: { group: 'Flexores do cotovelo (bíceps braquial e braquial)', movement: 'Flexão do cotovelo' },
    otherMuscles: [
      'Deltoide (abdução do ombro)',
      'Supraespinal e infraespinal (abdução e rotação externa)',
      'Romboides',
    ],
    reflexes: [{ name: 'Bicipital', roots: 'C5–C6 (predomínio C5)', kind: 'profundo' }],
    provocativeTests: ['Spurling', 'Alívio com abdução do ombro (sinal de Bakody)'],
    differentials: [
      'Lesão do nervo axilar: déficit restrito ao deltoide e à pele sobre ele; bíceps, rotadores e reflexo bicipital normais.',
      'Lesão do manguito rotador: dor e fraqueza por dor, sem alteração sensitiva e com reflexos normais.',
      'Neuralgia amiotrófica (Parsonage-Turner): dor intensa súbita seguida de fraqueza em território de plexo.',
    ],
    pearls: ['A paralisia de C5 é uma complicação clássica após descompressão cervical, geralmente transitória.'],
    keywords: ['deltoide', 'ombro', 'braço lateral', 'bíceps', 'abdução'],
  },
  {
    id: 'C6',
    segment: 'cervical',
    exit: 'Forame intervertebral entre C5 e C6',
    typicalCompression: 'Hérnia C5-C6 posterolateral (uma das mais frequentes)',
    sensoryArea: 'Face lateral do antebraço, polegar e indicador.',
    keySensoryPoint: 'Face dorsal da falange proximal do polegar.',
    keyMuscle: {
      group: 'Extensores do punho (extensores radiais longo e curto do carpo)',
      movement: 'Extensão do punho',
    },
    otherMuscles: ['Bíceps braquial', 'Braquiorradial', 'Supinador', 'Pronador redondo'],
    reflexes: [
      { name: 'Braquiorradial (estilorradial)', roots: 'C5–C6 (predomínio C6)', kind: 'profundo' },
      { name: 'Bicipital', roots: 'C5–C6', kind: 'profundo' },
    ],
    provocativeTests: ['Spurling', 'Alívio com abdução do ombro (sinal de Bakody)', 'Distração cervical'],
    differentials: [
      'Síndrome do túnel do carpo (nervo mediano): poupa o antebraço e a pele da eminência tenar (ramo cutâneo palmar, que passa fora do túnel), reflexos normais, fraqueza no abdutor curto do polegar em vez dos extensores do punho; Tinel e Phalen positivos.',
      'Tenossinovite de De Quervain: dor no processo estiloide do rádio com Finkelstein positivo, sem déficit sensitivo.',
    ],
    pearls: [
      'Reflexo braquiorradial invertido (flexão dos dedos ao percutir o braquiorradial, com reflexo abolido) sugere lesão em C5-C6 com mielopatia associada.',
    ],
    keywords: ['polegar', 'indicador', 'punho', 'antebraço lateral', 'braquiorradial', 'túnel do carpo'],
  },
  {
    id: 'C7',
    segment: 'cervical',
    exit: 'Forame intervertebral entre C6 e C7',
    typicalCompression: 'Hérnia C6-C7 posterolateral',
    sensoryArea: 'Dedo médio e faixa central do antebraço (principalmente na face posterior).',
    keySensoryPoint: 'Face dorsal da falange proximal do dedo médio.',
    keyMuscle: { group: 'Extensores do cotovelo (tríceps braquial)', movement: 'Extensão do cotovelo' },
    otherMuscles: [
      'Flexor radial do carpo (flexão do punho)',
      'Extensores dos dedos',
      'Pronador redondo',
      'Latíssimo do dorso',
    ],
    reflexes: [{ name: 'Tricipital', roots: 'C6–C8 (predomínio C7)', kind: 'profundo' }],
    provocativeTests: ['Spurling', 'Alívio com abdução do ombro (sinal de Bakody)'],
    differentials: [
      'Neuropatia do nervo radial no sulco espiral: costuma poupar o tríceps e não enfraquece a flexão do punho nem a pronação.',
      'Síndrome do pronador redondo (nervo mediano no antebraço).',
    ],
    pearls: ['C7 é a raiz mais acometida na radiculopatia cervical.'],
    keywords: ['dedo médio', 'tríceps', 'cotovelo', 'extensão'],
  },
  {
    id: 'C8',
    segment: 'cervical',
    exit: 'Forame intervertebral entre C7 e T1 (não existe vértebra C8)',
    typicalCompression: 'Hérnia C7-T1 (incomum)',
    sensoryArea: 'Dedo mínimo, anelar, borda ulnar da mão e face medial distal do antebraço.',
    keySensoryPoint: 'Face dorsal da falange proximal do dedo mínimo.',
    keyMuscle: {
      group: 'Flexores dos dedos (flexor profundo dos dedos do dedo médio)',
      movement: 'Flexão da falange distal do dedo médio',
    },
    otherMuscles: ['Flexor longo do polegar', 'Extensor do indicador e extensores do polegar', 'Intrínsecos da mão'],
    reflexes: [
      {
        name: 'Sem reflexo profundo de rotina',
        roots: '—',
        kind: 'profundo',
        note: 'O reflexo flexor dos dedos tem contribuição de C8, mas é pouco usado na prática.',
      },
    ],
    provocativeTests: ['Spurling'],
    differentials: [
      'Neuropatia ulnar no cotovelo: poupa a face medial do antebraço (nervo cutâneo medial do antebraço) e os músculos do mediano, como o abdutor curto e o flexor longo do polegar.',
      'Síndrome do desfiladeiro torácico neurogênica.',
      'Tumor de Pancoast (ápice pulmonar): dor C8–T1 com síndrome de Horner.',
    ],
    pearls: ['Fraqueza do flexor longo do polegar junto com intrínsecos ulnares aponta para raiz ou tronco inferior, e não para o nervo ulnar.'],
    keywords: ['dedo mínimo', 'anelar', 'ulnar', 'mão', 'preensão', 'pancoast'],
  },
  {
    id: 'T1',
    segment: 'toracica',
    exit: 'Forame intervertebral entre T1 e T2',
    typicalCompression: 'Hérnia T1-T2 (rara)',
    sensoryArea: 'Face medial do antebraço proximal e do cotovelo.',
    keySensoryPoint: 'Face medial (ulnar) da fossa cubital, logo proximal ao epicôndilo medial.',
    keyMuscle: { group: 'Abdutores do dedo mínimo (abdutor do dedo mínimo)', movement: 'Abdução do dedo mínimo' },
    otherMuscles: ['Interósseos dorsais e palmares (abdução e adução dos dedos)', 'Abdutor curto do polegar'],
    reflexes: [],
    provocativeTests: [],
    differentials: [
      'Neuropatia ulnar: não altera a sensibilidade do antebraço medial.',
      'Síndrome do desfiladeiro torácico e tumor de Pancoast.',
    ],
    pearls: ['As fibras simpáticas para o olho saem por T1: lesão de T1 pode vir com síndrome de Horner (ptose, miose, anidrose).'],
    keywords: ['cotovelo medial', 'antebraço medial', 'interósseos', 'horner'],
  },
  {
    id: 'T2',
    segment: 'toracica',
    exit: 'Forame intervertebral entre T2 e T3',
    typicalCompression: 'Hérnia T2-T3 (rara)',
    sensoryArea: 'Axila, face medial do braço e faixa do tórax superior logo abaixo de C4.',
    keySensoryPoint: 'Ápice da axila.',
    keyMuscle: null,
    otherMuscles: ['Intercostais (sem músculo-chave no ISNCSCI)'],
    reflexes: [],
    provocativeTests: [],
    differentials: [
      'Lesão do nervo intercostobraquial (T2) após mastectomia ou esvaziamento axilar: parestesia na axila e no braço medial.',
      ...thoracicDifferentials,
    ],
    pearls: ['No tórax anterior, T2 faz divisa direta com C4, perto do ângulo esternal.'],
    keywords: ['axila', 'braço medial', 'intercostobraquial', 'mastectomia'],
  },
  thoracic({ id: 'T3', keyPoint: '3º espaço intercostal, na linha hemiclavicular.', sensory: 'Faixa no tórax na altura do 3º espaço intercostal.' }),
  thoracic({
    id: 'T4',
    keyPoint: '4º espaço intercostal, na linha dos mamilos.',
    sensory: 'Faixa no tórax na altura dos mamilos.',
    pearls: ['Referência rápida: T4 = mamilo.'],
    keywords: ['mamilo'],
  }),
  thoracic({ id: 'T5', keyPoint: '5º espaço intercostal, a meio caminho entre T4 e T6.', sensory: 'Faixa no tórax entre os mamilos e o processo xifoide.' }),
  thoracic({
    id: 'T6',
    keyPoint: '6º espaço intercostal, na altura do processo xifoide.',
    sensory: 'Faixa na altura do processo xifoide.',
    pearls: ['Referência rápida: T6 = processo xifoide.'],
    keywords: ['xifoide'],
  }),
  thoracic({ id: 'T7', keyPoint: '7º espaço intercostal, a meio caminho entre T6 e T8.', sensory: 'Faixa no epigástrio, logo abaixo do xifoide.' }),
  thoracic({
    id: 'T8',
    keyPoint: '8º espaço intercostal, a meio caminho entre T6 e T10.',
    sensory: 'Faixa no abdome superior.',
    reflexes: [ABDOMINAL_SUPERIOR],
  }),
  thoracic({
    id: 'T9',
    keyPoint: '9º espaço intercostal, a meio caminho entre T8 e T10.',
    sensory: 'Faixa no abdome superior, acima do umbigo.',
    reflexes: [ABDOMINAL_SUPERIOR],
  }),
  thoracic({
    id: 'T10',
    keyPoint: '10º espaço intercostal, na altura do umbigo.',
    sensory: 'Faixa na altura do umbigo.',
    reflexes: [ABDOMINAL_INFERIOR],
    pearls: [
      'Referência rápida: T10 = umbigo.',
      'Sinal de Beevor: ao fletir o tronco, o umbigo sobe quando os abdominais inferiores estão fracos (lesão em torno de T10).',
    ],
    keywords: ['umbigo', 'beevor'],
  }),
  thoracic({
    id: 'T11',
    keyPoint: '11º espaço intercostal, a meio caminho entre T10 e T12.',
    sensory: 'Faixa no abdome inferior, abaixo do umbigo.',
    reflexes: [ABDOMINAL_INFERIOR],
  }),
  thoracic({
    id: 'T12',
    keyPoint: 'Ponto médio do ligamento inguinal.',
    sensory: 'Abdome inferior e região suprapúbica até o ligamento inguinal.',
    reflexes: [ABDOMINAL_INFERIOR],
    keywords: ['suprapúbico', 'inguinal'],
  }),
  {
    id: 'L1',
    segment: 'lombar',
    exit: 'Forame intervertebral entre L1 e L2',
    typicalCompression: 'Hérnia L1-L2 (incomum)',
    sensoryArea: 'Região inguinal e face anterior proximal da coxa, logo abaixo do ligamento inguinal.',
    keySensoryPoint: 'Metade da distância entre os pontos de T12 e L2.',
    keyMuscle: null,
    otherMuscles: ['Iliopsoas (contribuição parcial para a flexão do quadril)'],
    reflexes: [CREMASTERICO],
    provocativeTests: [],
    differentials: [
      'Neuralgia ilioinguinal ou genitofemoral, sobretudo após herniorrafia.',
      'Hérnia inguinal e patologia do quadril.',
    ],
    pearls: ['Dor inguinal isolada raramente é radicular: examine o quadril e procure hérnia inguinal antes.'],
    keywords: ['virilha', 'inguinal', 'cremastérico'],
  },
  {
    id: 'L2',
    segment: 'lombar',
    exit: 'Forame intervertebral entre L2 e L3',
    typicalCompression: 'Hérnia L1-L2 ou L2-L3 (incomum)',
    sensoryArea: 'Face anterior e medial do terço médio e proximal da coxa.',
    keySensoryPoint: 'Face anteromedial da coxa, no ponto médio entre o meio do ligamento inguinal e o côndilo femoral medial.',
    keyMuscle: { group: 'Flexores do quadril (iliopsoas)', movement: 'Flexão do quadril' },
    otherMuscles: ['Adutores do quadril'],
    reflexes: [
      CREMASTERICO,
      { name: 'Patelar', roots: 'L2–L4 (contribuição menor de L2)', kind: 'profundo' },
    ],
    provocativeTests: ['Estiramento do nervo femoral (Lasègue invertido), em decúbito ventral'],
    differentials: [
      'Meralgia parestésica (nervo cutâneo femoral lateral): só a face lateral da coxa, sem fraqueza e com reflexos normais.',
      'Patologia do quadril (artrose, impacto femoroacetabular): dor inguinal à rotação interna, sem déficit sensitivo.',
    ],
    pearls: ['Hérnias lombares altas (L1 a L3) são incomuns e merecem atenção a diferenciais como tumor e infecção.'],
    keywords: ['coxa anterior', 'iliopsoas', 'flexão do quadril', 'femoral'],
  },
  {
    id: 'L3',
    segment: 'lombar',
    exit: 'Forame intervertebral entre L3 e L4',
    typicalCompression: 'Hérnia L2-L3 posterolateral ou L3-L4 foraminal',
    sensoryArea: 'Face anterior distal da coxa e face medial do joelho.',
    keySensoryPoint: 'Côndilo femoral medial, logo acima do joelho.',
    keyMuscle: { group: 'Extensores do joelho (quadríceps femoral)', movement: 'Extensão do joelho' },
    otherMuscles: ['Adutores do quadril', 'Iliopsoas'],
    reflexes: [{ name: 'Patelar', roots: 'L2–L4', kind: 'profundo' }],
    provocativeTests: ['Estiramento do nervo femoral (Lasègue invertido)'],
    differentials: [
      'Neuropatia femoral (amiotrofia diabética, hematoma do iliopsoas): poupa os adutores, que são do nervo obturatório. Adutor fraco junto com quadríceps aponta para raiz ou plexo.',
      'Gonartrose: dor mecânica no joelho, sem déficit sensitivo ou motor.',
    ],
    pearls: ['Compare a adução do quadril: é o teste que separa L3 de neuropatia femoral.'],
    keywords: ['joelho', 'quadríceps', 'coxa distal', 'adutores', 'patelar'],
  },
  {
    id: 'L4',
    segment: 'lombar',
    exit: 'Forame intervertebral entre L4 e L5',
    typicalCompression: 'Hérnia L3-L4 posterolateral ou L4-L5 foraminal/extremolateral',
    sensoryArea: 'Face medial da perna até o maléolo medial e borda medial do pé.',
    keySensoryPoint: 'Maléolo medial.',
    keyMuscle: { group: 'Dorsiflexores do tornozelo (tibial anterior)', movement: 'Dorsiflexão do tornozelo' },
    otherMuscles: ['Quadríceps femoral', 'Tibial posterior (inversão, com L5)', 'Adutores do quadril'],
    reflexes: [{ name: 'Patelar', roots: 'L2–L4 (predomínio L4)', kind: 'profundo' }],
    provocativeTests: ['Estiramento do nervo femoral', 'Lasègue (elevação da perna estendida) pode ser positivo'],
    differentials: [
      'Neuropatia do nervo safeno: alteração só sensitiva na face medial da perna, força e reflexos normais.',
      'Neuropatia femoral: poupa o tibial anterior e os adutores.',
    ],
    pearls: ['Resumo de L4: reflexo patelar, maléolo medial e tibial anterior.'],
    keywords: ['perna medial', 'maléolo medial', 'tibial anterior', 'dorsiflexão', 'patelar'],
  },
  {
    id: 'L5',
    segment: 'lombar',
    exit: 'Forame intervertebral entre L5 e S1',
    typicalCompression: 'Hérnia L4-L5 posterolateral (raiz descendente) ou L5-S1 foraminal/extremolateral',
    sensoryArea: 'Face lateral da perna e dorso do pé, incluindo o hálux.',
    keySensoryPoint: 'Dorso do pé, na 3ª articulação metatarsofalângica.',
    keyMuscle: { group: 'Extensores longos dos dedos (extensor longo do hálux)', movement: 'Extensão do hálux' },
    otherMuscles: [
      'Glúteo médio (abdução do quadril)',
      'Tibial posterior (inversão do pé)',
      'Extensor longo dos dedos',
      'Fibulares (eversão, com S1)',
    ],
    reflexes: [
      {
        name: 'Sem reflexo confiável',
        roots: '—',
        kind: 'profundo',
        note: 'O reflexo dos isquiotibiais mediais (semitendíneo) tem contribuição de L5, mas é pouco sensível.',
      },
    ],
    provocativeTests: [
      'Lasègue (elevação da perna estendida), positivo entre 30° e 70°',
      'Lasègue cruzado: menos sensível, porém mais específico para hérnia',
    ],
    differentials: [
      'Neuropatia do fibular comum na cabeça da fíbula: pé caído com fraqueza de dorsiflexão e eversão, mas inversão (tibial posterior, nervo tibial) e abdução do quadril (glúteo médio) preservadas.',
      'Neuropatia ciática (glútea): fraqueza também no território tibial, com reflexo aquileu alterado.',
    ],
    pearls: ['Pé caído com fraqueza de inversão ou de abdução do quadril aponta para L5, e não para o nervo fibular.'],
    keywords: ['pé caído', 'hálux', 'dorso do pé', 'perna lateral', 'glúteo médio', 'ciática', 'fibular'],
  },
  {
    id: 'S1',
    segment: 'sacral',
    exit: '1º forame sacral',
    typicalCompression: 'Hérnia L5-S1 posterolateral',
    sensoryArea: 'Borda lateral do pé, dedo mínimo, calcanhar, planta lateral e face posterolateral da perna.',
    keySensoryPoint: 'Face lateral do calcanhar.',
    keyMuscle: { group: 'Flexores plantares do tornozelo (gastrocnêmio e sóleo)', movement: 'Flexão plantar do tornozelo' },
    otherMuscles: ['Glúteo máximo (extensão do quadril)', 'Fibulares longo e curto (eversão)', 'Isquiotibiais'],
    reflexes: [{ name: 'Aquileu', roots: 'S1–S2 (predomínio S1)', kind: 'profundo' }],
    provocativeTests: [
      'Lasègue (elevação da perna estendida)',
      'Elevação repetida na ponta do pé, apoio unipodal (cerca de 10 repetições)',
    ],
    differentials: [
      'Síndrome do túnel do tarso (nervo tibial): alteração plantar, reflexo aquileu preservado.',
      'Ruptura ou tendinopatia do tendão calcâneo: teste de Thompson positivo, sem déficit sensitivo.',
    ],
    pearls: ['A fraqueza leve do tríceps sural passa despercebida no teste manual: peça elevações repetidas na ponta do pé.'],
    keywords: ['calcanhar', 'pé lateral', 'dedo mínimo do pé', 'planta', 'aquileu', 'ponta do pé', 'ciática', 'panturrilha'],
  },
  {
    id: 'S2',
    segment: 'sacral',
    exit: '2º forame sacral',
    typicalCompression: 'Grande hérnia central L4-L5 ou L5-S1 (síndrome da cauda equina)',
    sensoryArea: 'Faixa longitudinal na face posterior da coxa até a fossa poplítea e parte alta da panturrilha.',
    keySensoryPoint: 'Linha média da fossa poplítea.',
    keyMuscle: null,
    otherMuscles: ['Flexores dos dedos do pé e intrínsecos do pé', 'Esfíncter anal externo (S2–S4)'],
    reflexes: SACRAIS,
    provocativeTests: [],
    differentials: ['Lesão do nervo cutâneo femoral posterior: só sensitiva, sem alteração esfincteriana.'],
    pearls: [
      'Sinal de alerta: anestesia em sela, retenção urinária ou incontinência sugerem síndrome da cauda equina. É uma emergência: ressonância e descompressão urgentes.',
    ],
    keywords: ['coxa posterior', 'fossa poplítea', 'cauda equina'],
  },
  {
    id: 'S3',
    segment: 'sacral',
    exit: '3º forame sacral',
    typicalCompression: 'Síndrome da cauda equina ou do cone medular',
    sensoryArea: 'Região medial das nádegas e prega infraglútea.',
    keySensoryPoint: 'Tuberosidade isquiática ou prega infraglútea.',
    keyMuscle: null,
    otherMuscles: ['Esfíncter anal externo e assoalho pélvico (S2–S4)', 'Detrusor (inervação parassimpática S2–S4)'],
    reflexes: SACRAIS,
    provocativeTests: [],
    differentials: ['Dor sacroilíaca ou coccigodinia: sem déficit sensitivo ou esfincteriano.'],
    pearls: ['Sempre pergunte sobre função urinária, intestinal e sexual quando houver alteração sensitiva em S2–S5.'],
    keywords: ['nádega', 'glúteo', 'sela', 'períneo', 'cauda equina'],
  },
  {
    id: 'S4-5',
    segment: 'sacral',
    exit: '4º e 5º forames sacrais e hiato sacral',
    typicalCompression: 'Síndrome da cauda equina ou do cone medular',
    sensoryArea: 'Região perianal.',
    keySensoryPoint: 'Região perianal, até 1 cm lateral à junção mucocutânea.',
    keyMuscle: null,
    otherMuscles: ['Contração anal voluntária (CAV), avaliada no toque retal', 'Pressão anal profunda (PAP)'],
    reflexes: [{ name: 'Anocutâneo ("piscadela anal")', roots: 'S2–S4', kind: 'superficial' }],
    provocativeTests: [],
    differentials: ['Patologia anorretal local.'],
    pearls: [
      'Preservação sacral (sensibilidade em S4-5, PAP ou CAV) define lesão medular incompleta no ISNCSCI (AIS B a D).',
    ],
    keywords: ['perianal', 'ânus', 'sela', 'toque retal', 'preservação sacral'],
  },
];

const BY_ID = new Map<RootId, NerveRoot>(ROOTS.map((r) => [r.id, r]));

export function getRoot(id: RootId): NerveRoot {
  const root = BY_ID.get(id);
  if (!root) throw new Error(`Raiz desconhecida: ${id}`);
  return root;
}

export const SEGMENT_LABEL: Record<NerveRoot['segment'], string> = {
  cervical: 'Cervicais',
  toracica: 'Torácicas',
  lombar: 'Lombares',
  sacral: 'Sacrais',
};
